import { auth } from "@/auth";
import { checkRateLimit, rateLimitResponse } from "@/app/lib/rate-limit";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    const rl = checkRateLimit(`validate-bank:${session.user.id}`, 15, 10 * 60 * 1000);
    if (!rl.allowed) {
      return rateLimitResponse(rl.resetInSeconds);
    }

    const { account_number, bank_code } = await request.json();

    if (!account_number || !bank_code) {
      return new Response(
        JSON.stringify({ error: "Account number and bank code required" }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }

    const cleanAccount = String(account_number).trim();
    const cleanBankCode = String(bank_code).trim();
    if (!/^\d{10}$/.test(cleanAccount) || !/^[a-zA-Z0-9_-]{2,20}$/.test(cleanBankCode)) {
      return new Response(
        JSON.stringify({ error: "Invalid account number or bank code format" }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }

    const response = await fetch(
      `https://api.paystack.co/bank/resolve?account_number=${encodeURIComponent(cleanAccount)}&bank_code=${encodeURIComponent(cleanBankCode)}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        },
      },
    );

    const data = await response.json();

    if (!response.ok) {
      return new Response(
        JSON.stringify({
          error: data.message || "Bank account validation failed",
        }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        account_name: data.data.account_name,
        account_number: data.data.account_number,
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  } catch (error) {
    console.error("Bank validation error:", error);
    return new Response(
      JSON.stringify({ error: "Failed to validate bank account" }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
}
