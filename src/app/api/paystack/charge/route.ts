import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const secretKey = process.env.PAYSTACK_SECRET_KEY;
    if (!secretKey) {
      return NextResponse.json(
        { error: "Direct MoMo charge is not configured.", fallback: true },
        { status: 503 }
      );
    }

    const body = await req.json();
    const { action, reference, otp, email, amountPesewas, phone, provider, developerFeePesewas } =
      body;

    // 1. Handle OTP Verification step
    if (action === "submit_otp") {
      if (!otp || !reference) {
        return NextResponse.json(
          { error: "OTP code and reference are required." },
          { status: 400 }
        );
      }

      const otpRes = await fetch("https://api.paystack.co/charge/submit_otp", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${secretKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          otp: String(otp).trim(),
          reference: String(reference).trim(),
        }),
      });

      const otpData = await otpRes.json();
      if (!otpRes.ok || !otpData.status) {
        return NextResponse.json(
          { error: otpData.message || "Invalid OTP code. Please try again." },
          { status: 400 }
        );
      }

      return NextResponse.json({
        success: true,
        status: otpData.data?.status,
        displayText: otpData.data?.display_text || otpData.message,
        reference: otpData.data?.reference || reference,
      });
    }

    // 2. Initiate Mobile Money Direct Charge
    if (!email || !amountPesewas || !phone || !provider) {
      return NextResponse.json(
        { error: "Missing email, amount, MoMo number, or network." },
        { status: 400 }
      );
    }

    const cleanPhone = String(phone).replace(/\s+/g, "");
    const payload: Record<string, unknown> = {
      email: String(email).trim(),
      amount: Math.round(Number(amountPesewas)),
      currency: "GHS",
      reference: reference || undefined,
      mobile_money: {
        phone: cleanPhone,
        provider: String(provider).toLowerCase(), // "mtn" | "vod" | "atl"
      },
    };

    const subaccount = process.env.NEXT_PUBLIC_PAYSTACK_SUBACCOUNT_CODE;
    if (subaccount && subaccount.trim().length > 0) {
      payload.subaccount = subaccount.trim();
      payload.transaction_charge = Math.round(Number(developerFeePesewas || 0));
      payload.bearer = "subaccount";
    }

    const chargeRes = await fetch("https://api.paystack.co/charge", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const chargeData = await chargeRes.json();

    if (!chargeRes.ok || !chargeData.status) {
      return NextResponse.json(
        {
          error: chargeData.message || "Could not start Mobile Money prompt.",
          fallback: chargeRes.status >= 500,
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      status: chargeData.data?.status, // "send_otp" | "pay_offline" | "success" | "open_url"
      displayText: chargeData.data?.display_text || chargeData.message,
      reference: chargeData.data?.reference || reference,
      authorizationUrl: chargeData.data?.url || null,
    });
  } catch (err: unknown) {
    const error = err as { message?: string };
    console.error("PAYSTACK_CHARGE_ERROR:", error);
    return NextResponse.json(
      { error: "Unable to process Mobile Money request right now.", fallback: true },
      { status: 500 }
    );
  }
}
