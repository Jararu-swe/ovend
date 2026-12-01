import { sql } from "@/app/lib/db";
import crypto from "crypto";
import {
  sendEmail,
  sendSMS,
  fetchVendorContact,
} from "@/app/lib/notifications";
import { logFraudEvent } from "@/app/lib/kyc";
import { getAdminEmails } from "@/app/lib/kyc-admin";
import {
  getSubscriptionPlan,
  recordSubscriptionPayment,
} from "@/app/lib/subscriptions";
import { SubscriptionTier } from "@/app/lib/definitions";

function verifyPaystackSignature(body: string, signature: string | null): boolean {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret || !signature) return false;

  const expectedHash = crypto
    .createHmac("sha512", secret)
    .update(body)
    .digest("hex");

  const expectedBuf = Buffer.from(expectedHash, "utf8");
  const signatureBuf = Buffer.from(signature, "utf8");
  if (expectedBuf.length !== signatureBuf.length) return false;

  return crypto.timingSafeEqual(expectedBuf, signatureBuf);
}

async function notifyAdmins(subject: string, message: string) {
  const admins = getAdminEmails();
  if (!admins.length) return;
  await Promise.allSettled(
    admins.map((email) => sendEmail(email, subject, message)),
  );
}

export async function POST(request: Request) {
  try {
    const signature = request.headers.get("x-paystack-signature");
    const body = await request.text();

    if (!verifyPaystackSignature(body, signature)) {
      return new Response(JSON.stringify({ error: "Invalid signature" }), {
        status: 403,
        headers: { "Content-Type": "application/json" },
      });
    }

    const event = JSON.parse(body);

    const notifyVendor = async (
      payoutId: string | number,
      vendorId: string | number,
      status: string,
      meta?: { reason?: string },
    ) => {
      try {
        const contact = await fetchVendorContact(vendorId);
        if (!contact) return;

        const subject = `Payout ${status.toUpperCase()}`;
        let text = `Your payout (ID: ${payoutId}) status is now: ${status}.`;
        if (meta?.reason) text += ` Reason: ${meta.reason}`;

        if (contact.email) {
          await sendEmail(contact.email, subject, text);
        }

        const phone = contact.phone_number || contact.whatsapp_number;
        if (phone) {
          await sendSMS(phone, text);
        }
      } catch (err) {
        console.error("notifyVendor error:", err);
      }
    };

    // ─── Transfer (Payout) Events ─────────────────────────────────────────
    if (event.event === "transfer.success") {
      const { transfer_code } = event.data || {};
      if (transfer_code) {
        const payout = await sql`
          SELECT id, vendor_id FROM payouts
          WHERE paystack_transfer_code = ${transfer_code}
          LIMIT 1
        `;

        if (payout.length) {
          await sql`
            UPDATE payouts
            SET status = 'completed', processed_at = CURRENT_TIMESTAMP
            WHERE id = ${payout[0].id} AND status != 'completed'
          `;
          await notifyVendor(payout[0].id, payout[0].vendor_id, "completed");
        }
      }
    }

    if (event.event === "transfer.failed") {
      const { transfer_code, reason } = event.data || {};
      if (transfer_code) {
        const payout = await sql`
          SELECT id, vendor_id, requested_amount FROM payouts
          WHERE paystack_transfer_code = ${transfer_code}
          LIMIT 1
        `;

        if (payout.length) {
          await sql`
            UPDATE payouts
            SET status = 'failed', failed_reason = ${reason || "Transfer failed"}
            WHERE id = ${payout[0].id}
          `;
          await notifyVendor(payout[0].id, payout[0].vendor_id, "failed", {
            reason,
          });
          await notifyAdmins(
            `[Vendle Alert] Payout Failed (${payout[0].id})`,
            `Payout ${payout[0].id} for vendor ${payout[0].vendor_id} (₦${Number(payout[0].requested_amount || 0).toLocaleString()}) failed.\nReason: ${reason || "Unknown"}`,
          );
        }
      }
    }

    if (event.event === "transfer.reversed") {
      const { transfer_code } = event.data || {};
      if (transfer_code) {
        const payout = await sql`
          SELECT id, vendor_id, requested_amount FROM payouts
          WHERE paystack_transfer_code = ${transfer_code}
          LIMIT 1
        `;

        if (payout.length) {
          const reason = "Transfer reversed by bank";
          await sql`
            UPDATE payouts
            SET status = 'failed', failed_reason = ${reason}
            WHERE id = ${payout[0].id}
          `;
          await notifyVendor(payout[0].id, payout[0].vendor_id, "failed", {
            reason,
          });
          await notifyAdmins(
            `[Vendle Alert] Payout Reversed (${payout[0].id})`,
            `Payout ${payout[0].id} for vendor ${payout[0].vendor_id} (₦${Number(payout[0].requested_amount || 0).toLocaleString()}) was reversed by the receiving bank.`,
          );
        }
      }
    }

    // ─── Charge Success (Orders & Subscriptions) ──────────────────────────
    if (event.event === "charge.success") {
      const data = event.data || {};
      const reference = String(data.reference || "");
      const amount = Number(data.amount || 0);
      const currency = String(data.currency || "NGN");
      const metadata = data.metadata || {};

      if (reference && currency === "NGN") {
        // 1. Subscription charge confirmation (handles dropped redirect callbacks)
        if (
          metadata.type === "subscription" &&
          metadata.vendorId &&
          metadata.tier &&
          ["pro", "business"].includes(String(metadata.tier))
        ) {
          const existingPayment = await sql`
            SELECT id FROM vendor_subscription_payments
            WHERE reference = ${reference}
            LIMIT 1
          `;

          if (!existingPayment.length) {
            const tier = String(metadata.tier) as SubscriptionTier;
            const plan = await getSubscriptionPlan(tier);
            if (plan && amount >= plan.price_kobo) {
              await recordSubscriptionPayment(
                String(metadata.vendorId),
                tier,
                plan.price_kobo,
                reference,
                {
                  authorizationCode: data.authorization?.reusable
                    ? data.authorization.authorization_code
                    : undefined,
                  authorizationEmail: data.customer?.email || undefined,
                },
              );
            }
          }
        } else {
          // 2. Order charge confirmation (reconciles pending order if present)
          await sql`
            UPDATE orders
            SET payment_status = 'paid'
            WHERE payment_reference = ${reference} AND payment_status != 'paid'
          `;
        }
      }
    }

    // ─── Chargeback / Dispute Events ──────────────────────────────────────
    if (event.event === "charge.dispute.create") {
      const data = event.data || {};
      const txRef = data?.transaction?.reference;
      const disputeAmount = Number(data?.amount || 0);
      let vendorId: string | null = null;
      let orderId: string | null = null;

      if (txRef) {
        const [order] = await sql<{ id: string; vendor_id: string }[]>`
          SELECT id, vendor_id FROM orders WHERE payment_reference = ${txRef} LIMIT 1
        `;
        if (order) {
          vendorId = order.vendor_id;
          orderId = order.id;
        }
      }

      await logFraudEvent(vendorId, "chargeback_dispute_opened", "critical", {
        reference: txRef || "unknown",
        orderId,
        amountKobo: disputeAmount,
        category: data?.category || "dispute",
        status: data?.status || "pending",
      });

      await notifyAdmins(
        `[Vendle CRITICAL] Chargeback Dispute Opened`,
        `A Paystack dispute was opened for reference ${txRef || "unknown"} (Order: ${orderId || "N/A"}, Vendor: ${vendorId || "N/A"}, Amount: ₦${(disputeAmount / 100).toLocaleString()}).`,
      );
    }

    if (event.event === "charge.dispute.resolve") {
      const data = event.data || {};
      const txRef = data?.transaction?.reference;
      let vendorId: string | null = null;
      if (txRef) {
        const [order] = await sql<{ vendor_id: string }[]>`
          SELECT vendor_id FROM orders WHERE payment_reference = ${txRef} LIMIT 1
        `;
        vendorId = order?.vendor_id || null;
      }

      await logFraudEvent(vendorId, "chargeback_dispute_resolved", "low", {
        reference: txRef || "unknown",
        resolution: data?.resolution || data?.status || "resolved",
      });
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Webhook error:", error);
    return new Response(
      JSON.stringify({ error: "Webhook processing failed" }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
}
