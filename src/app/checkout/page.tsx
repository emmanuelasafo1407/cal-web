"use client";

import dynamic from "next/dynamic";

const CheckoutForm = dynamic(() => import("./CheckoutForm"), {
  ssr: false,
});

export default function CheckoutPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 py-6 sm:py-10">
      <CheckoutForm />
    </div>
  );
}
