import { auth } from "@/auth";
import { sql } from "@/app/lib/db";
import {
  createPaystackRecipient,
  getBankCodeFromName,
  initiatePaystackTransfer,
} from "@/app/lib/paystack";
import { fetchVendorAvailableBalance } from "@/app/lib/payouts";
import { getTransactionFeePercentage } from "@/app/lib/subscriptions";
import { canRequestPayout } from "@/app/lib/kyc";
import { checkRateLimit, rateLimitResponse } from "@/app/lib/rate-limit";

const MIN_PAYOUT_NAIRA = Number(process.env.MIN_PAYOUT_NAIRA || 5000);

export async function POST(request: Request) {
  try {
    const session = await auth();
    const vendorId = session?.user?.id;

    if (!vendorId) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    const rl = checkRateLimit(`payout-request:${vendorId}`, 10, 10 * 60 * 1000);
    if (!rl.allowed) {
      return rateLimitResponse(rl.resetInSeconds);
    }

    const { amount, idempotencyKey } = await request.json();

    if (
      typeof amount !== "number" ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      return new Response(JSON.stringify({ error: "Invalid amount" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Check minimum payout amount
    if (amount < MIN_PAYOUT_NAIRA) {
      return new Response(
        JSON.stringify({
          error: `Minimum payout is ₦${MIN_PAYOUT_NAIRA.toLocaleString()}`,
        }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }

    // Enforce Nigerian KYC compliance, suspension status, tier limits, and bank cooldown
    const kycCheck = await canRequestPayout(vendorId, amount);
    if (!kycCheck.allowed) {
      return new Response(JSON.stringify({ error: kycCheck.reason }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Calculate service fee based on vendor's subscription tier
    const feePercentage = await getTransactionFeePercentage(vendorId);
    const serviceFee = Math.round(amount * (feePercentage / 100) * 100) / 100;
    const netAmount = Math.round((amount - serviceFee) * 100) / 100;

    // Atomically lock vendor row, check idempotency & balance, and reserve a 'pending' payout record
    // before making any external Paystack transfer call (prevents double-spend race conditions).
    const reservation = await sql.begin(async (tx) => {
      const [vendor] = await tx<
        {
          bank_name: string | null;
          bank_code: string | null;
          account_number: string | null;
          account_name: string | null;
          bank_verified: boolean | null;
          account_status: string | null;
        }[]
      >`
        SELECT bank_name, bank_code, account_number, account_name, bank_verified,
               COALESCE(account_status, 'active') AS account_status
        FROM users
        WHERE id = ${vendorId}
        FOR UPDATE
      `;

      if (!vendor) {
        return { error: "Vendor not found", status: 404 as const };
      }

      if (
        vendor.account_status === "suspended" ||
        vendor.account_status === "deleted"
      ) {
        return {
          error: "Account is suspended. Payouts are blocked.",
          status: 403 as const,
        };
      }

      if (idempotencyKey) {
        const existing = await tx`
          SELECT id, requested_amount, net_amount, status, paystack_transfer_code
          FROM payouts
          WHERE vendor_id = ${vendorId} AND idempotency_key = ${idempotencyKey}
          LIMIT 1
        `;
        if (existing.length) {
          return { idempotent: true as const, payout: existing[0] };
        }
      }

      if (!vendor.bank_name || !vendor.account_number || !vendor.account_name) {
        return {
          error:
            "Please complete your bank account details in Settings or Verification",
          status: 400 as const,
        };
      }

      const balance = await fetchVendorAvailableBalance(vendorId);
      if (amount > balance) {
        return { error: "Insufficient balance", status: 400 as const };
      }

      const [created] = await tx`
        INSERT INTO payouts (
          vendor_id,
          requested_amount,
          net_amount,
          service_fee,
          status,
          bank_name,
          account_number,
          account_name,
          idempotency_key,
          requested_at
        )
        VALUES (
          ${vendorId},
          ${amount},
          ${netAmount},
          ${serviceFee},
          'pending',
          ${vendor.bank_name},
          ${vendor.account_number},
          ${vendor.account_name},
          ${idempotencyKey ?? null},
          CURRENT_TIMESTAMP
        )
        RETURNING id, requested_amount, net_amount, status
      `;

      return { idempotent: false as const, payout: created, vendor };
    });

    if ("error" in reservation) {
      return new Response(JSON.stringify({ error: reservation.error }), {
        status: reservation.status,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (reservation.idempotent) {
      return new Response(
        JSON.stringify({
          success: true,
          payout: reservation.payout,
          idempotent: true,
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }

    const payoutRecord = reservation.payout;
    const vendor = reservation.vendor;

    const failReservedPayout = async (reason: string) => {
      await sql`
        UPDATE payouts
        SET status = 'failed', failed_reason = ${reason}
        WHERE id = ${payoutRecord.id}
      `;
    };

    const bankCode =
      vendor.bank_code || (await getBankCodeFromName(vendor.bank_name!));

    if (!bankCode) {
      const msg =
        "Unsupported bank name. Please update your bank details with a Paystack-supported bank.";
      await failReservedPayout(msg);
      return new Response(JSON.stringify({ error: msg }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const recipientResult = await createPaystackRecipient(
      vendor.account_number!,
      bankCode,
      vendor.account_name!,
    );

    if (!recipientResult.ok || !recipientResult.recipientCode) {
      const msg =
        recipientResult.error || "Failed to create transfer recipient";
      await failReservedPayout(msg);
      return new Response(JSON.stringify({ error: msg }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const reference = `PAYOUT-${payoutRecord.id}-${Date.now()}`;
    const transferResult = await initiatePaystackTransfer(
      netAmount,
      recipientResult.recipientCode,
      `Vendor payout ${payoutRecord.id}`,
      reference,
    );

    if (!transferResult.ok || !transferResult.transferCode) {
      const msg = transferResult.error || "Failed to initiate payout transfer";
      await failReservedPayout(msg);
      return new Response(JSON.stringify({ error: msg }), {
        status: 502,
        headers: { "Content-Type": "application/json" },
      });
    }

    const [updatedPayout] = await sql`
      UPDATE payouts
      SET
        status = 'processing',
        paystack_recipient_code = ${recipientResult.recipientCode},
        paystack_transfer_code = ${transferResult.transferCode}
      WHERE id = ${payoutRecord.id}
      RETURNING id, requested_amount, net_amount, status, paystack_transfer_code
    `;

    // Notify vendor that payout request has been received / initiated (non-blocking)
    try {
      const { fetchVendorContact, sendEmail, sendSMS } = await import(
        "@/app/lib/notifications"
      );
      const contact = await fetchVendorContact(vendorId);
      if (contact) {
        const text = `Your payout request (ID: ${updatedPayout.id}) for ₦${amount.toLocaleString()} has been received and is being processed.`;
        if (contact.email) {
          await sendEmail(contact.email, "Payout Requested", text);
        }
        const phone = contact.phone_number || contact.whatsapp_number;
        if (phone) {
          await sendSMS(phone, text);
        }
      }
    } catch (err) {
      console.error("Payout request notification error:", err);
    }

    return new Response(
      JSON.stringify({
        success: true,
        message:
          "Payout transfer initiated. Status will update automatically via Paystack webhook.",
        payout: updatedPayout,
        transfer: {
          reference: transferResult.reference,
          transfer_code: transferResult.transferCode,
        },
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  } catch (error) {
    console.error(
      "Payout request error:",
      (error as Error)?.message || String(error),
    );

    return new Response(
      JSON.stringify({
        error: "Failed to process payout request",
        details:
          process.env.NODE_ENV === "development" ? String(error) : undefined,
      }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
}
