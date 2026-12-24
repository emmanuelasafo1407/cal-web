import { NextResponse } from "next/server";

export async function GET(req: Request) {
  try {
    const secretKey = process.env.PAYSTACK_SECRET_KEY;
    if (!secretKey) {
      return NextResponse.json(
        { error: "Verification key missing." },
        { status: 503 }
      );
    }

    const { searchParams } = new URL(req.url);
    const reference = searchParams.get("reference");

    if (!reference) {
      return NextResponse.json(
        { error: "Transaction reference is required." },
        { status: 400 }
      );
    }

    const res = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        headers: {
          Authorization: `Bearer ${secretKey}`,
        },
        cache: "no-store",
      }
    );

    const data = await res.json();
    if (!res.ok || !data.status) {
      return NextResponse.json(
        { status: "pending", message: data.message || "Checking..." },
        { status: 200 }
      );
    }

    return NextResponse.json({
      status: data.data?.status, // "success" | "failed" | "ongoing" | "pending" | "abandoned"
      gatewayResponse: data.data?.gateway_response || "",
      reference: data.data?.reference || reference,
    });
  } catch (err: unknown) {
    const error = err as { message?: string };
    console.error("PAYSTACK_VERIFY_ERROR:", error);
    return NextResponse.json({ status: "pending" }, { status: 200 });
  }
}
