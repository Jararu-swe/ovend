import { auth } from "@/auth";
import { sql } from "@/app/lib/db";
import { canRequestPayout } from "@/app/lib/kyc";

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

    const { payoutId } = await request.json();

    if (!payoutId) {
      return new Response(JSON.stringify({ error: "Payout ID required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Atomically claim the pending payout so concurrent calls cannot double-pay
    const claimed = await sql`
      UPDATE payouts
      SET status = 'processing'
      WHERE id = ${payoutId} AND vendor_id = ${vendorId} AND status = 'pending'
      RETURNING *
    `;

    if (!claimed.length) {
      return new Response(
        JSON.stringify({ error: "Payout not found or already processed" }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }

    const payout = claimed[0];

    // Enforce KYC, suspension status, cooldown, and tier limits before initiating transfer
    const kycCheck = await canRequestPayout(
      vendorId,
      Number(payout.requested_amount || payout.net_amount || 0),
    );
    if (!kycCheck.allowed) {
      await sql`
        UPDATE payouts
        SET status = 'failed', failed_reason = ${kycCheck.reason || "Compliance check failed"}
        WHERE id = ${payoutId}
      `;
      return new Response(JSON.stringify({ error: kycCheck.reason }), {
        status: 403,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Initiate Paystack transfer
    const transferResponse = await fetch("https://api.paystack.co/transfer", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        source: "balance",
        type: "nuban",
        amount: Math.floor(Number(payout.net_amount) * 100),
        recipient: payout.paystack_recipient_code,
        reason: `Payout - Payout ID: ${payout.id}`,
        reference: `PAYOUT-${payout.id}-${Date.now()}`,
      }),
    });

    const transferData = await transferResponse.json();

    if (!transferResponse.ok) {
      await sql`
        UPDATE payouts
        SET status = 'failed', failed_reason = ${transferData.message || "Transfer initiation failed"}
        WHERE id = ${payoutId}
      `;

      return new Response(
        JSON.stringify({
          error: transferData.message || "Transfer initiation failed",
        }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }

    // Store Paystack transfer code
    await sql`
      UPDATE payouts
      SET paystack_transfer_code = ${transferData.data.transfer_code}
      WHERE id = ${payoutId}
    `;

    return new Response(
      JSON.stringify({
        success: true,
        message: "Transfer initiated",
        transfer_code: transferData.data.transfer_code,
        reference: transferData.data.reference,
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  } catch (error) {
    console.error("Payout processing error:", error);
    return new Response(JSON.stringify({ error: "Failed to process payout" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
