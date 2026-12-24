"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useCart } from "@/store/useCart";
import { usePaystackPayment } from "react-paystack";
import {
  CheckCircle2,
  ShoppingBag,
  ArrowLeft,
  MessageCircle,
  CreditCard,
  Truck,
  Smartphone,
  AlertCircle,
  Loader2,
  X,
  RefreshCw,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

function createOrderReference() {
  return `CAL-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
}

interface PaystackSuccessResponse {
  reference: string;
  trans: string;
  status: string;
  message: string;
}

type PaymentOption = "momo" | "card" | "delivery";
type MomoProvider = "mtn" | "vod" | "atl";
type MomoModalStage = "sending" | "otp" | "waiting_pin" | "verifying" | "error";

const MOMO_NETWORKS: { id: MomoProvider; name: string; short: string; dot: string }[] = [
  { id: "mtn", name: "MTN MoMo", short: "MTN", dot: "bg-amber-400" },
  { id: "vod", name: "Telecel Cash", short: "Telecel", dot: "bg-red-500" },
  { id: "atl", name: "AT Money", short: "AT", dot: "bg-sky-600" },
];

export default function CheckoutForm() {
  const items = useCart((state) => state.items);
  const removeItem = useCart((state) => state.removeItem);
  const updateQuantity = useCart((state) => state.updateQuantity);
  const syncStock = useCart((state) => state.syncStock);
  const clearCart = useCart((state) => state.clearCart);

  // Customer info
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [deliveryLocation, setDeliveryLocation] = useState("");

  // Payment choices
  const [paymentOption, setPaymentOption] = useState<PaymentOption>("momo");
  const [momoNetwork, setMomoNetwork] = useState<MomoProvider>("mtn");
  const [momoPhone, setMomoPhone] = useState("");

  // Order / UI states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [stockNotice, setStockNotice] = useState("");
  const [liveStockMap, setLiveStockMap] = useState<Record<string, number>>({});
  const [completedOrder, setCompletedOrder] = useState<{
    orderId: string;
    paymentReference?: string;
    totalAmount: number;
    paymentMethod: string;
  } | null>(null);

  // Custom MoMo Payment Modal states
  const [momoModalOpen, setMomoModalOpen] = useState(false);
  const [momoStage, setMomoStage] = useState<MomoModalStage>("sending");
  const [momoStatusText, setMomoStatusText] = useState("");
  const [momoErrorText, setMomoErrorText] = useState("");
  const [momoRef, setMomoRef] = useState("");
  const [otpInput, setOtpInput] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);

  const pollTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopPolling = useCallback(() => {
    if (pollTimerRef.current) {
      clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => stopPolling();
  }, [stopPolling]);

  const getCleanProductId = (item: { id: string; productId?: string }) => {
    if (item.productId) return item.productId;
    const parts = item.id.split("-");
    if (parts.length > 1 && !isNaN(Number(parts[parts.length - 1]))) {
      return parts.slice(0, -1).join("-");
    }
    return item.id;
  };

  useEffect(() => {
    let isMounted = true;
    async function fetchLiveStock() {
      try {
        const res = await fetch("/api/products");
        if (!res.ok) return;
        const data = await res.json();
        if (data.products && Array.isArray(data.products) && isMounted) {
          const idMap: Record<string, number> = {};
          const titleMap: Record<string, number> = {};

          data.products.forEach((p: { id: string; title: string; stockQuantity: number }) => {
            idMap[p.id] = p.stockQuantity ?? 0;
            if (p.title) {
              titleMap[p.title.trim().toLowerCase()] = p.stockQuantity ?? 0;
            }
          });

          setLiveStockMap(idMap);
          syncStock(idMap);

          const currentItems = useCart.getState().items;
          let adjusted = false;
          currentItems.forEach((item) => {
            const cleanId = getCleanProductId(item);
            const liveStock =
              idMap[cleanId] ??
              idMap[item.id] ??
              titleMap[item.title?.trim().toLowerCase()] ??
              item.stockQuantity;

            if (liveStock !== undefined && item.quantity > liveStock && liveStock > 0) {
              updateQuantity(item.id, liveStock, liveStock);
              adjusted = true;
            }
          });

          if (adjusted) {
            setStockNotice(
              "Some item quantities in your cart were updated to match what is currently in stock."
            );
          }
        }
      } catch (e) {
        console.error("Error checking live stock:", e);
      }
    }
    fetchLiveStock();
    return () => {
      isMounted = false;
    };
  }, [syncStock, updateQuantity]);

  const cartSubtotal = items.reduce((acc, item) => acc + Number(item.price) * item.quantity, 0);
  const finalBillAmount = cartSubtotal;
  const developerFeePesewas = Math.round(cartSubtotal * 0.02 * 100);

  const hasPhysicalProducts = items.some((item) => item.type === "product" || !item.type);
  const isLocationRequired = paymentOption === "delivery" || hasPhysicalProducts;

  const initializePayment = usePaystackPayment({
    reference: "INITIALIZING",
    email: "checkout@calweb.com",
    amount: 0,
    publicKey: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || "",
    currency: "GHS",
  });

  // Shared helper to persist completed order in database
  const saveOrderToDatabase = useCallback(
    async (method: "PAYSTACK" | "PAY_ON_DELIVERY", reference: string | null, label: string) => {
      const payloadItems = useCart.getState().items.map((i) => ({
        id: i.id,
        productId: i.productId || getCleanProductId(i),
        title: i.title,
        price: i.price,
        quantity: i.quantity,
        customOptions: i.customOptions || i.customData || undefined,
      }));

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          paymentMethod: method,
          paymentReference: reference,
          totalAmount: finalBillAmount,
          deliveryAddress: deliveryLocation.trim() || "Store pickup",
          items: payloadItems,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Could not save order. Please contact us on WhatsApp.");
      }

      clearCart();
      setCompletedOrder({
        orderId: data.orderId,
        paymentReference: reference || undefined,
        totalAmount: finalBillAmount,
        paymentMethod: label,
      });
    },
    [clearCart, deliveryLocation, email, finalBillAmount, fullName, phone]
  );

  // Fallback / Card Inline Trigger
  const triggerInlineChannel = useCallback(
    (channels: ("card" | "mobile_money")[], refToUse?: string) => {
      const generatedRef = refToUse || createOrderReference();
      const nameParts = fullName.trim().split(" ");

      const dynamicConfig = {
        reference: generatedRef,
        email: email.trim() || "checkout@calweb.com",
        firstname: nameParts[0] || "",
        lastname: nameParts.slice(1).join(" ") || "",
        phone: (paymentOption === "momo" ? momoPhone || phone : phone).trim(),
        amount: Math.round(finalBillAmount * 100),
        publicKey: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || "",
        currency: "GHS",
        channels,
        subaccount: process.env.NEXT_PUBLIC_PAYSTACK_SUBACCOUNT_CODE || "",
        transaction_charge: developerFeePesewas,
        bearer: "subaccount" as const,
      };

      const paymentAction = initializePayment as (options: {
        config?: typeof dynamicConfig;
        onSuccess: (reference: PaystackSuccessResponse) => Promise<void>;
        onClose: () => void;
      }) => void;

      setIsSubmitting(true);
      paymentAction({
        config: dynamicConfig,
        onSuccess: async (reference: PaystackSuccessResponse) => {
          try {
            await saveOrderToDatabase(
              "PAYSTACK",
              reference.reference,
              channels.includes("card") ? "Bank Card (Paid Online)" : "Mobile Money (Paid Online)"
            );
          } catch (err: unknown) {
            const error = err as { message?: string };
            setErrorMessage(error.message || "Error saving order details after payment.");
          } finally {
            setIsSubmitting(false);
          }
        },
        onClose: () => {
          setIsSubmitting(false);
          setErrorMessage("Payment was cancelled. You can try again when ready.");
        },
      });
    },
    [
      developerFeePesewas,
      email,
      finalBillAmount,
      fullName,
      initializePayment,
      momoPhone,
      paymentOption,
      phone,
      saveOrderToDatabase,
    ]
  );

  // Verify transaction status via backend
  const checkVerification = useCallback(
    async (ref: string, showPendingMsg = false) => {
      try {
        const res = await fetch(`/api/paystack/verify?reference=${encodeURIComponent(ref)}`);
        const data = await res.json();

        if (data.status === "success") {
          stopPolling();
          setMomoStage("verifying");
          setMomoStatusText("Payment confirmed! Saving your order...");
          try {
            await saveOrderToDatabase("PAYSTACK", ref, "Mobile Money (Paid Online)");
            setMomoModalOpen(false);
          } catch (err: unknown) {
            const error = err as { message?: string };
            setMomoStage("error");
            setMomoErrorText(
              error.message || "Payment succeeded, but saving your order had an issue."
            );
          } finally {
            setIsSubmitting(false);
          }
          return;
        }

        if (data.status === "failed" || data.status === "abandoned") {
          stopPolling();
          setIsSubmitting(false);
          setMomoStage("error");
          setMomoErrorText(
            data.gatewayResponse || "Mobile Money payment was declined or timed out."
          );
          return;
        }

        if (showPendingMsg) {
          setMomoStatusText(
            "Still waiting for approval on your phone. Please approve the MoMo prompt and enter your PIN."
          );
        }
      } catch {
        // Keep polling silently on transient network glitches
      }
    },
    [saveOrderToDatabase, stopPolling]
  );

  const startVerificationPolling = useCallback(
    (ref: string) => {
      stopPolling();
      pollTimerRef.current = setInterval(() => {
        checkVerification(ref, false);
      }, 3500);
    },
    [checkVerification, stopPolling]
  );

  const startCustomMomoCharge = async (ref: string, walletNumber: string) => {
    setMomoModalOpen(true);
    setMomoStage("sending");
    setMomoErrorText("");
    setOtpInput("");
    setMomoRef(ref);
    setMomoStatusText("Sending payment request to your Mobile Money wallet...");

    try {
      const res = await fetch("/api/paystack/charge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reference: ref,
          email: email.trim(),
          amountPesewas: Math.round(finalBillAmount * 100),
          phone: walletNumber,
          provider: momoNetwork,
          developerFeePesewas,
        }),
      });

      const data = await res.json();

      if (res.status === 503 || data.fallback) {
        // Backend direct charge not configured on host -> seamlessly use inline mobile_money
        setMomoModalOpen(false);
        triggerInlineChannel(["mobile_money"], ref);
        return;
      }

      if (!res.ok) {
        setIsSubmitting(false);
        setMomoStage("error");
        setMomoErrorText(data.error || "Could not reach your Mobile Money wallet.");
        return;
      }

      if (data.status === "success") {
        await checkVerification(data.reference || ref, false);
        return;
      }

      if (data.status === "send_otp") {
        setMomoRef(data.reference || ref);
        setMomoStage("otp");
        setMomoStatusText(
          data.displayText || "Enter the OTP code sent by SMS to your Mobile Money number."
        );
        return;
      }

      if (data.status === "open_url" && data.authorizationUrl) {
        setMomoModalOpen(false);
        triggerInlineChannel(["mobile_money"], data.reference || ref);
        return;
      }

      // Default: "pay_offline" -> Phone prompt sent
      setMomoRef(data.reference || ref);
      setMomoStage("waiting_pin");
      setMomoStatusText(
        data.displayText ||
          "A MoMo approval prompt has been sent to your phone. Enter your PIN to finish paying."
      );
      startVerificationPolling(data.reference || ref);
    } catch {
      setIsSubmitting(false);
      setMomoStage("error");
      setMomoErrorText("Network error. Please check your connection and try again.");
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpInput.trim() || !momoRef) return;
    setOtpLoading(true);
    setMomoErrorText("");

    try {
      const res = await fetch("/api/paystack/charge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit_otp",
          reference: momoRef,
          otp: otpInput.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setMomoErrorText(data.error || "Invalid OTP code. Please try again.");
        setOtpLoading(false);
        return;
      }

      if (data.status === "success") {
        await checkVerification(momoRef, false);
      } else {
        setMomoStage("waiting_pin");
        setMomoStatusText(
          data.displayText || "Please approve the payment prompt on your phone."
        );
        startVerificationPolling(momoRef);
      }
    } catch {
      setMomoErrorText("Failed to verify OTP. Please try again.");
    } finally {
      setOtpLoading(false);
    }
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!fullName.trim() || !email.trim() || !phone.trim()) {
      setErrorMessage("Please enter your full name, email address, and phone number.");
      return;
    }

    if (isLocationRequired && !deliveryLocation.trim()) {
      setErrorMessage("Please enter your delivery address or landmark.");
      return;
    }

    if (items.length === 0) {
      setErrorMessage("Your cart is empty. Add items before checking out.");
      return;
    }

    for (const item of items) {
      const pId = getCleanProductId(item);
      const stock = liveStockMap[pId] ?? liveStockMap[item.id] ?? item.stockQuantity;
      if (stock !== undefined && stock <= 0) {
        setErrorMessage(`"${item.title}" is out of stock. Please remove it to continue.`);
        return;
      }
      if (stock !== undefined && item.quantity > stock) {
        setErrorMessage(
          `Only ${stock} unit(s) of "${item.title}" are in stock. Please reduce your quantity.`
        );
        return;
      }
    }

    const activeWalletPhone = (momoPhone || phone).trim();
    if (paymentOption === "momo" && activeWalletPhone.length < 9) {
      setErrorMessage("Please enter a valid Mobile Money phone number.");
      return;
    }

    setErrorMessage("");
    setIsSubmitting(true);

    if (paymentOption === "delivery") {
      try {
        await saveOrderToDatabase("PAY_ON_DELIVERY", null, "Pay on Delivery");
      } catch (err: unknown) {
        const error = err as { message?: string };
        setErrorMessage(error.message || "Failed to place order. Please try again.");
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (paymentOption === "card") {
      triggerInlineChannel(["card"]);
      return;
    }

    // Custom Mobile Money Charge UI
    const generatedRef = createOrderReference();
    await startCustomMomoCharge(generatedRef, activeWalletPhone);
  };

  // ORDER COMPLETE VIEW
  if (completedOrder) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12 text-center animate-fade-in-up">
        <div className="floating-card rounded-3xl p-7 sm:p-10 space-y-6">
          <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-1.5">
            <h2 className="text-2xl font-black text-[#1E1B7A]">Order Received</h2>
            <p className="text-slate-600 text-sm">
              Thank you for your order. We have your number ({phone}) and will contact you for delivery.
            </p>
          </div>

          <div className="bg-slate-50 rounded-2xl p-5 text-left space-y-3 text-xs sm:text-sm border border-slate-200">
            <div className="flex justify-between border-b border-slate-200 pb-2">
              <span className="text-slate-500 font-bold">Order Number</span>
              <span className="font-mono font-black text-[#1E1B7A]">
                #{completedOrder.orderId.slice(0, 8)}
              </span>
            </div>
            {completedOrder.paymentReference && (
              <div className="flex justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500 font-bold">Payment Reference</span>
                <span className="font-mono text-emerald-700 font-bold">
                  {completedOrder.paymentReference}
                </span>
              </div>
            )}
            <div className="flex justify-between border-b border-slate-200 pb-2">
              <span className="text-slate-500 font-bold">Payment Method</span>
              <span className="font-bold text-[#1E1B7A]">{completedOrder.paymentMethod}</span>
            </div>
            <div className="flex justify-between pt-1">
              <span className="text-slate-700 font-extrabold">Total</span>
              <span className="font-mono font-black text-lg text-[#FF6B1A]">
                GH₵ {completedOrder.totalAmount.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              href="/"
              className="flex-1 bg-[#1E1B7A] hover:bg-[#312E81] text-white font-bold text-xs py-3.5 rounded-full transition flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Home
            </Link>
            <a
              href={`https://wa.me/233544208963?text=${encodeURIComponent(
                `Hello, I just placed order #${completedOrder.orderId.slice(0, 8)}. My name is ${fullName} and my phone number is ${phone}.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-3.5 rounded-full transition flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" /> Send Order on WhatsApp
            </a>
          </div>
        </div>
      </div>
    );
  }

  const activeNetworkObj = MOMO_NETWORKS.find((n) => n.id === momoNetwork) || MOMO_NETWORKS[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-8 text-slate-900 animate-fade-in-up">
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Customer Details & Branded Payment Selector */}
        <div className="lg:col-span-7 floating-card rounded-3xl p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-[#1E1B7A]">
              Checkout Details
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Fill in your details and pick how you would like to pay.
            </p>
          </div>

          {errorMessage && (
            <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 animate-fade-in">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {stockNotice && (
            <div className="bg-amber-50 border border-amber-200 text-amber-900 p-3.5 rounded-2xl text-xs font-semibold animate-fade-in">
              {stockNotice}
            </div>
          )}

          <form onSubmit={handleCheckout} className="space-y-4">
            <div>
              <label className="block text-xs font-bold mb-1.5 text-slate-700">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. John Mensah"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-base sm:text-sm font-semibold text-slate-900 focus:outline-none focus:border-[#1E1B7A] focus:bg-white transition"
                required
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold mb-1.5 text-slate-700">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. yourname@gmail.com"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-base sm:text-sm font-semibold text-slate-900 focus:outline-none focus:border-[#1E1B7A] focus:bg-white transition"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1.5 text-slate-700">
                  Phone Number (Delivery Calls &amp; WhatsApp)
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (!momoPhone || momoPhone === phone) {
                      setMomoPhone(e.target.value);
                    }
                  }}
                  placeholder="e.g. 0244123456"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-base sm:text-sm font-semibold text-slate-900 focus:outline-none focus:border-[#1E1B7A] focus:bg-white transition"
                  required
                />
              </div>
            </div>

            {isLocationRequired && (
              <div className="animate-fade-in">
                <label className="block text-xs font-bold mb-1.5 text-[#1E1B7A]">
                  Delivery Address or Landmark
                </label>
                <input
                  type="text"
                  value={deliveryLocation}
                  onChange={(e) => setDeliveryLocation(e.target.value)}
                  placeholder="e.g. Near Market, Hohoe"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-base sm:text-sm font-semibold text-slate-900 focus:outline-none focus:border-[#1E1B7A] focus:bg-white transition"
                  required
                />
              </div>
            )}

            {/* CUSTOM BRANDED PAYMENT METHOD SELECTION */}
            <div className="pt-2 space-y-3">
              <label className="block text-xs font-bold text-slate-700">
                Choose Payment Option
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentOption("momo")}
                  className={`p-3.5 rounded-2xl text-left border transition flex sm:flex-col items-center sm:items-start gap-3 sm:gap-2 btn-press ${
                    paymentOption === "momo"
                      ? "bg-[#1E1B7A] text-white border-[#1E1B7A] shadow-md"
                      : "floating-chip text-[#1E1B7A]"
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      paymentOption === "momo"
                        ? "bg-white/15 text-[#FF6B1A]"
                        : "bg-amber-50 text-amber-600"
                    }`}
                  >
                    <Smartphone className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold">Mobile Money</p>
                    <p
                      className={`text-[10px] ${
                        paymentOption === "momo" ? "text-slate-300" : "text-slate-500"
                      }`}
                    >
                      MTN, Telecel, AT
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentOption("card")}
                  className={`p-3.5 rounded-2xl text-left border transition flex sm:flex-col items-center sm:items-start gap-3 sm:gap-2 btn-press ${
                    paymentOption === "card"
                      ? "bg-[#1E1B7A] text-white border-[#1E1B7A] shadow-md"
                      : "floating-chip text-[#1E1B7A]"
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      paymentOption === "card"
                        ? "bg-white/15 text-[#FF6B1A]"
                        : "bg-indigo-50 text-[#1E1B7A]"
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold">Bank Card</p>
                    <p
                      className={`text-[10px] ${
                        paymentOption === "card" ? "text-slate-300" : "text-slate-500"
                      }`}
                    >
                      Visa &amp; Mastercard
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentOption("delivery")}
                  className={`p-3.5 rounded-2xl text-left border transition flex sm:flex-col items-center sm:items-start gap-3 sm:gap-2 btn-press ${
                    paymentOption === "delivery"
                      ? "bg-[#1E1B7A] text-white border-[#1E1B7A] shadow-md"
                      : "floating-chip text-[#1E1B7A]"
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      paymentOption === "delivery"
                        ? "bg-white/15 text-[#FF6B1A]"
                        : "bg-emerald-50 text-emerald-600"
                    }`}
                  >
                    <Truck className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold">Pay on Delivery</p>
                    <p
                      className={`text-[10px] ${
                        paymentOption === "delivery" ? "text-slate-300" : "text-slate-500"
                      }`}
                    >
                      Cash or MoMo later
                    </p>
                  </div>
                </button>
              </div>

              {/* CUSTOM MOMO NETWORK & NUMBER CARD */}
              {paymentOption === "momo" && (
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4 animate-fade-in">
                  <div>
                    <p className="text-xs font-bold text-[#1E1B7A] mb-2">
                      Select Mobile Money Network
                    </p>
                    <div className="grid grid-cols-3 gap-2.5">
                      {MOMO_NETWORKS.map((net) => {
                        const selected = momoNetwork === net.id;
                        return (
                          <button
                            key={net.id}
                            type="button"
                            onClick={() => setMomoNetwork(net.id)}
                            className={`p-2.5 sm:p-3 rounded-xl border text-center transition flex flex-col items-center gap-1.5 ${
                              selected
                                ? "bg-white border-[#1E1B7A] ring-2 ring-[#1E1B7A]/15 shadow-sm"
                                : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
                            }`}
                          >
                            <span className={`w-2.5 h-2.5 rounded-full ${net.dot}`} />
                            <span className="text-[11px] sm:text-xs font-extrabold text-[#1E1B7A]">
                              {net.short}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {activeNetworkObj.name} Number to Charge
                    </label>
                    <input
                      type="tel"
                      value={momoPhone}
                      onChange={(e) => setMomoPhone(e.target.value)}
                      placeholder="e.g. 0244123456"
                      className="w-full bg-white border border-slate-200 rounded-xl p-3.5 text-base sm:text-sm font-mono font-bold text-[#1E1B7A] focus:outline-none focus:border-[#1E1B7A]"
                      required
                    />
                  </div>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting || items.length === 0}
              className="w-full bg-[#FF6B1A] hover:bg-[#e85d10] text-white font-black text-xs sm:text-sm uppercase tracking-wider py-4 rounded-xl disabled:opacity-50 transition shadow-sm btn-press"
            >
              {isSubmitting
                ? "Starting payment..."
                : paymentOption === "delivery"
                ? "Place Order (Pay on Delivery)"
                : `Pay GH₵ ${finalBillAmount.toFixed(2)} Now`}
            </button>
          </form>
        </div>

        {/* Right Side: Cart Summary */}
        <div className="lg:col-span-5 floating-card rounded-3xl p-6 sm:p-7 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#1E1B7A] flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-[#FF6B1A]" /> Order Summary
            </h3>
            <span className="floating-chip px-2.5 py-1 text-xs font-bold text-slate-600">
              {items.length} item{items.length !== 1 ? "s" : ""}
            </span>
          </div>

          {items.length === 0 ? (
            <div className="text-center py-8 text-slate-400 space-y-2">
              <p className="text-sm font-bold">Your cart is empty.</p>
              <Link
                href="/products"
                className="inline-block text-xs font-black text-[#FF6B1A] underline"
              >
                Browse Products
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {items.map((item) => {
                  const itemOptions = item.customOptions || item.customData;
                  const cleanId = getCleanProductId(item);
                  const currentStock =
                    liveStockMap[cleanId] ??
                    liveStockMap[item.id] ??
                    item.stockQuantity;
                  const isStockRestricted = currentStock !== undefined;
                  const isMaxReached = isStockRestricted && item.quantity >= currentStock;
                  const isOutOfStock = isStockRestricted && currentStock <= 0;

                  return (
                    <div
                      key={item.id}
                      className={`bg-slate-50/70 border rounded-2xl p-4 space-y-2.5 transition ${
                        isOutOfStock ? "border-red-300 bg-red-50/40" : "border-slate-200"
                      }`}
                    >
                      <div className="flex justify-between items-start gap-3">
                        {item.imageUrl && (
                          <div className="w-12 h-12 rounded-xl overflow-hidden bg-white border border-slate-200 shrink-0 relative">
                            <Image
                              src={item.imageUrl}
                              alt={item.title}
                              fill
                              unoptimized
                              className="object-cover"
                            />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs sm:text-sm font-black text-[#1E1B7A] truncate">
                            {item.title}
                          </h4>
                          <div className="flex flex-wrap items-center gap-2 mt-1">
                            {item.type && (
                              <span className="floating-chip text-[10px] font-bold capitalize text-slate-600 px-2 py-0.5">
                                {item.type}
                              </span>
                            )}
                            {isStockRestricted && (
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-lg bg-white border ${
                                  isOutOfStock
                                    ? "text-red-700 border-red-200"
                                    : isMaxReached
                                    ? "text-amber-800 border-amber-200"
                                    : "text-emerald-700 border-emerald-200"
                                }`}
                              >
                                {isOutOfStock
                                  ? "Out of Stock"
                                  : isMaxReached
                                  ? `Max (${currentStock})`
                                  : `${currentStock} left`}
                              </span>
                            )}
                          </div>
                        </div>
                        <span className="text-xs sm:text-sm font-mono font-black text-[#1E1B7A] whitespace-nowrap">
                          GH₵ {(Number(item.price) * item.quantity).toFixed(2)}
                        </span>
                      </div>

                      {itemOptions && (
                        <div className="bg-white rounded-xl p-2.5 text-[10px] text-slate-600 space-y-1 border border-slate-200/80">
                          {Object.entries(itemOptions).map(([k, v]) => (
                            <div key={k} className="flex justify-between">
                              <span className="capitalize text-slate-400">{k}:</span>
                              <span className="font-bold text-[#1E1B7A]">{String(v)}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-2 border-t border-slate-200/70">
                        <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden bg-white">
                          <button
                            type="button"
                            onClick={() =>
                              item.quantity > 1 && updateQuantity(item.id, item.quantity - 1, currentStock)
                            }
                            disabled={item.quantity <= 1}
                            className="px-3 py-1.5 text-xs font-black text-slate-600 hover:bg-slate-100 transition disabled:opacity-30 disabled:cursor-not-allowed"
                          >
                            -
                          </button>
                          <span className="px-3 text-xs font-mono font-black text-[#1E1B7A]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              if (!isMaxReached) {
                                updateQuantity(item.id, item.quantity + 1, currentStock);
                              }
                            }}
                            disabled={isMaxReached}
                            className="px-3 py-1.5 text-xs font-black text-slate-600 hover:bg-slate-100 transition disabled:opacity-30 disabled:cursor-not-allowed"
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="text-[11px] font-bold text-red-600 hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-slate-200 space-y-2.5 text-xs">
                <div className="flex justify-between items-center text-slate-600 font-semibold">
                  <span>Items Subtotal</span>
                  <span className="font-mono text-slate-900 font-bold">
                    GH₵ {cartSubtotal.toFixed(2)}
                  </span>
                </div>

                <div className="flex justify-between items-center text-slate-500 text-[11px]">
                  <span>Delivery / Pickup</span>
                  <span className="text-emerald-700 font-bold">Hohoe Store Pickup or Delivery</span>
                </div>

                <div className="pt-3 border-t border-slate-200 flex justify-between items-center">
                  <span className="text-sm font-black text-[#1E1B7A]">Total Amount</span>
                  <span className="text-xl sm:text-2xl font-mono font-black text-[#FF6B1A]">
                    GH₵ {finalBillAmount.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* CUSTOM BRANDED MOBILE MONEY PAYMENT MODAL */}
      {momoModalOpen && (
        <div className="fixed inset-0 bg-slate-900/65 z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl space-y-5 animate-scale-in">
            {/* Modal Brand Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#1E1B7A] flex items-center justify-center text-white font-black text-xs">
                  CAL
                </div>
                <div>
                  <p className="text-[11px] font-bold text-[#FF6B1A]">
                    {activeNetworkObj.name}
                  </p>
                  <h3 className="text-base font-black text-[#1E1B7A]">
                    Pay GH₵ {finalBillAmount.toFixed(2)}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  stopPolling();
                  setMomoModalOpen(false);
                  setIsSubmitting(false);
                }}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center"
                aria-label="Close payment modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Wallet Summary Card */}
            <div className="floating-chip p-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className={`w-3 h-3 rounded-full ${activeNetworkObj.dot}`} />
                <span className="text-xs font-bold text-slate-700">{activeNetworkObj.name}</span>
              </div>
              <span className="text-xs font-mono font-black text-[#1E1B7A]">
                {momoPhone || phone}
              </span>
            </div>

            {/* Stage 1: Sending Request */}
            {momoStage === "sending" && (
              <div className="py-6 text-center space-y-3">
                <Loader2 className="w-9 h-9 text-[#FF6B1A] animate-spin mx-auto" />
                <p className="text-sm font-bold text-[#1E1B7A]">{momoStatusText}</p>
              </div>
            )}

            {/* Stage 2a: Enter OTP */}
            {momoStage === "otp" && (
              <form onSubmit={handleOtpSubmit} className="space-y-4">
                <p className="text-xs text-slate-600 leading-relaxed">{momoStatusText}</p>

                {momoErrorText && (
                  <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-bold p-3 rounded-xl">
                    {momoErrorText}
                  </div>
                )}

                <input
                  type="text"
                  inputMode="numeric"
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value)}
                  placeholder="Enter OTP code"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-base font-mono font-black text-center tracking-widest text-[#1E1B7A] focus:outline-none focus:border-[#1E1B7A]"
                  required
                />

                <button
                  type="submit"
                  disabled={otpLoading}
                  className="w-full bg-[#1E1B7A] hover:bg-[#FF6B1A] text-white font-bold text-xs uppercase py-3.5 rounded-xl transition disabled:opacity-50"
                >
                  {otpLoading ? "Checking OTP..." : "Confirm OTP"}
                </button>
              </form>
            )}

            {/* Stage 2b: Waiting for PIN approval on phone */}
            {momoStage === "waiting_pin" && (
              <div className="space-y-4">
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2.5 text-xs text-slate-700">
                  <p className="font-extrabold text-[#1E1B7A]">Complete on your phone:</p>
                  <p>1. Check your phone screen for the {activeNetworkObj.name} prompt.</p>
                  <p>2. Enter your MoMo PIN to confirm GH₵ {finalBillAmount.toFixed(2)}.</p>
                  <p className="text-slate-500">
                    If you do not see the popup, dial your MoMo menu and check My Approvals.
                  </p>
                </div>

                <div className="flex items-center justify-center gap-2 text-xs font-bold text-emerald-700">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{momoStatusText}</span>
                </div>

                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => checkVerification(momoRef, true)}
                    className="w-full bg-[#1E1B7A] hover:bg-[#312E81] text-white font-bold text-xs py-3.5 rounded-xl flex items-center justify-center gap-2 transition"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>I Have Approved on Phone</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      stopPolling();
                      setMomoModalOpen(false);
                      triggerInlineChannel(["card", "mobile_money"]);
                    }}
                    className="w-full text-xs font-bold text-slate-500 hover:text-[#1E1B7A] py-2"
                  >
                    Switch to Bank Card / Standard Checkout
                  </button>
                </div>
              </div>
            )}

            {/* Stage 3: Saving Confirmed Order */}
            {momoStage === "verifying" && (
              <div className="py-6 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <p className="text-sm font-bold text-[#1E1B7A]">{momoStatusText}</p>
              </div>
            )}

            {/* Stage 4: Error + Retry */}
            {momoStage === "error" && (
              <div className="space-y-4">
                <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-2xl text-xs font-bold">
                  {momoErrorText || "Payment could not be completed."}
                </div>

                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      startCustomMomoCharge(createOrderReference(), (momoPhone || phone).trim())
                    }
                    className="w-full bg-[#FF6B1A] hover:bg-[#e85d10] text-white font-bold text-xs py-3.5 rounded-xl transition"
                  >
                    Try Again
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMomoModalOpen(false);
                      triggerInlineChannel(["card"]);
                    }}
                    className="w-full floating-chip text-[#1E1B7A] font-bold text-xs py-3 rounded-xl"
                  >
                    Pay with Bank Card Instead
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
