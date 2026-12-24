"use client";

import { useState, useEffect } from "react";
import { useCart } from "@/store/useCart";
import { usePaystackPayment } from "react-paystack";
import {
  CheckCircle2,
  ShoppingBag,
  ArrowLeft,
  MessageCircle,
  CreditCard,
  Truck,
  AlertCircle,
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

export default function CheckoutForm() {
  const items = useCart((state) => state.items);
  const removeItem = useCart((state) => state.removeItem);
  const updateQuantity = useCart((state) => state.updateQuantity);
  const syncStock = useCart((state) => state.syncStock);
  const clearCart = useCart((state) => state.clearCart);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [settlementMode, setSettlementMode] = useState<"online" | "delivery">("online");
  const [deliveryLocation, setDeliveryLocation] = useState("");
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
  const isLocationRequired = settlementMode === "delivery" || hasPhysicalProducts;

  const initializePayment = usePaystackPayment({
    reference: "INITIALIZING",
    email: "checkout@calweb.com",
    amount: 0,
    publicKey: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || "",
    currency: "GHS",
  });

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

    setIsSubmitting(true);
    setErrorMessage("");

    const payloadItems = items.map((i) => ({
      id: i.id,
      productId: getCleanProductId(i),
      title: i.title,
      price: i.price,
      quantity: i.quantity,
      customOptions: i.customOptions || i.customData || undefined,
    }));

    if (settlementMode === "delivery") {
      try {
        const response = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            customerName: fullName.trim(),
            email: email.trim(),
            phone: phone.trim(),
            paymentMethod: "PAY_ON_DELIVERY",
            paymentReference: null,
            totalAmount: cartSubtotal,
            deliveryAddress: deliveryLocation.trim() || "Store pickup",
            items: payloadItems,
          }),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "Could not place your order. Please try again.");
        }

        clearCart();
        setCompletedOrder({
          orderId: data.orderId,
          totalAmount: cartSubtotal,
          paymentMethod: "Pay on Delivery",
        });
      } catch (err: unknown) {
        const error = err as { message?: string };
        setErrorMessage(error.message || "Failed to place order. Please try again.");
      } finally {
        setIsSubmitting(false);
      }
    } else {
      const generatedRef = createOrderReference();

      const dynamicConfig = {
        reference: generatedRef,
        email: email.trim() || "checkout@calweb.com",
        amount: Math.round(finalBillAmount * 100),
        publicKey: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || "",
        currency: "GHS",
        subaccount: process.env.NEXT_PUBLIC_PAYSTACK_SUBACCOUNT_CODE || "",
        transaction_charge: developerFeePesewas,
        bearer: "subaccount" as const,
      };

      const paymentAction = initializePayment as (options: {
        config?: typeof dynamicConfig;
        onSuccess: (reference: PaystackSuccessResponse) => Promise<void>;
        onClose: () => void;
      }) => void;

      paymentAction({
        config: dynamicConfig,
        onSuccess: async (reference: PaystackSuccessResponse) => {
          try {
            const response = await fetch("/api/orders", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                customerName: fullName.trim(),
                email: email.trim(),
                phone: phone.trim(),
                paymentMethod: "PAYSTACK",
                paymentReference: reference.reference,
                totalAmount: finalBillAmount,
                deliveryAddress: deliveryLocation.trim() || "Store pickup",
                items: payloadItems,
              }),
            });

            const data = await response.json();
            if (!response.ok) {
              throw new Error(
                data.error ||
                  "Payment was received, but we could not save your order. Please contact us on WhatsApp."
              );
            }

            clearCart();
            setCompletedOrder({
              orderId: data.orderId,
              paymentReference: reference.reference,
              totalAmount: finalBillAmount,
              paymentMethod: "Mobile Money / Card (Paid Online)",
            });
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
    }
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
            <h2 className="text-2xl font-black text-[#1E1B7A]">
              Order Received
            </h2>
            <p className="text-slate-600 text-sm">
              Thank you for shopping with us. We have your phone number ({phone}) and will contact you regarding delivery.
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-8 text-slate-900 animate-fade-in-up">
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Customer Details */}
        <div className="lg:col-span-7 floating-card rounded-3xl p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-[#1E1B7A]">
              Checkout Details
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Enter your contact information and choose how you want to pay.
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
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:border-[#1E1B7A] focus:bg-white transition"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1.5 text-slate-700">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. yourname@gmail.com"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:border-[#1E1B7A] focus:bg-white transition"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1.5 text-slate-700">
                Phone Number (For Delivery Calls &amp; WhatsApp)
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 0244123456"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:border-[#1E1B7A] focus:bg-white transition"
                required
              />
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
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:border-[#1E1B7A] focus:bg-white transition"
                  required
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold mb-2 text-slate-700">
                Payment Method
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSettlementMode("online")}
                  className={`py-3.5 px-4 rounded-2xl text-xs font-extrabold border transition flex items-center justify-center gap-2 btn-press ${
                    settlementMode === "online"
                      ? "bg-[#1E1B7A] text-white border-[#1E1B7A] shadow-sm"
                      : "bg-slate-50 border-slate-200 text-[#1E1B7A] hover:border-[#1E1B7A]"
                  }`}
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Pay Online (MoMo / Card)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSettlementMode("delivery")}
                  className={`py-3.5 px-4 rounded-2xl text-xs font-extrabold border transition flex items-center justify-center gap-2 btn-press ${
                    settlementMode === "delivery"
                      ? "bg-[#1E1B7A] text-white border-[#1E1B7A] shadow-sm"
                      : "bg-slate-50 border-slate-200 text-[#1E1B7A] hover:border-[#1E1B7A]"
                  }`}
                >
                  <Truck className="w-4 h-4" />
                  <span>Pay on Delivery</span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || items.length === 0}
              className="w-full bg-[#FF6B1A] hover:bg-[#e85d10] text-white font-black text-xs sm:text-sm uppercase tracking-wider py-4 rounded-full disabled:opacity-50 transition shadow-sm btn-press"
            >
              {isSubmitting
                ? "Processing your order..."
                : settlementMode === "online"
                ? `Complete Payment • GH₵ ${finalBillAmount.toFixed(2)}`
                : "Place Order (Pay on Delivery)"}
            </button>
          </form>
        </div>

        {/* Right Side: Cart Summary */}
        <div className="lg:col-span-5 floating-card rounded-3xl p-6 sm:p-7 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#1E1B7A] flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-[#FF6B1A]" /> Order Summary
            </h3>
            <span className="text-xs font-bold text-slate-400">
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
                              <span className="text-[10px] font-bold capitalize text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">
                                {item.type}
                              </span>
                            )}
                            {isStockRestricted && (
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                  isOutOfStock
                                    ? "bg-red-100 text-red-700"
                                    : isMaxReached
                                    ? "bg-amber-100 text-amber-800"
                                    : "bg-emerald-100 text-emerald-700"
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

              {/* Clean Order Total */}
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
    </div>
  );
}
