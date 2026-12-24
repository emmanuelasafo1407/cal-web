"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/store/useCart";
import {
  Landmark,
  Smartphone,
  GraduationCap,
  Laptop,
  Palette,
  Shirt,
  X,
  Check,
  ArrowRight,
  MessageCircle,
  CheckCircle2,
} from "lucide-react";

type ServiceId = "banking" | "momo" | "checker" | "skins" | "graphics" | "jerseys";

interface ServiceDefinition {
  id: ServiceId;
  badge: string;
  title: string;
  shortDesc: string;
  accentTop: string;
  iconBg: string;
  badgeStyle: string;
  icon: React.ComponentType<{ className?: string }>;
}

const SERVICES: ServiceDefinition[] = [
  {
    id: "banking",
    badge: "Fidelity Bank",
    title: "Fidelity Bank Agent",
    shortDesc:
      "Open a SMART bank account, deposit or withdraw cash, pay bills, and send bank transfers.",
    accentTop: "border-t-[#FF6B1A]",
    iconBg: "bg-orange-50 text-[#FF6B1A]",
    badgeStyle: "bg-orange-50 text-[#FF6B1A] border-orange-200",
    icon: Landmark,
  },
  {
    id: "momo",
    badge: "MTN • Telecel • AT",
    title: "MoMo, Airtime & Data Bundles",
    shortDesc:
      "Buy airtime, Data/AFA bundles, or visit our counter for fast Mobile Money cash-in and cash-out.",
    accentTop: "border-t-amber-500",
    iconBg: "bg-amber-50 text-amber-600",
    badgeStyle: "bg-amber-50 text-amber-700 border-amber-200",
    icon: Smartphone,
  },
  {
    id: "checker",
    badge: "GH₵ 30.00",
    title: "WAEC Result Checkers",
    shortDesc:
      "Get BECE, WASSCE, and NOV/DEC result checker voucher pins or let us print your result slip.",
    accentTop: "border-t-emerald-600",
    iconBg: "bg-emerald-50 text-emerald-600",
    badgeStyle: "bg-emerald-50 text-emerald-700 border-emerald-200",
    icon: GraduationCap,
  },
  {
    id: "skins",
    badge: "Laptop Protection",
    title: "Custom Laptop Skins",
    shortDesc:
      "Custom vinyl laptop stickers cut cleanly to fit any laptop size and protect against scratches.",
    accentTop: "border-t-sky-600",
    iconBg: "bg-sky-50 text-sky-600",
    badgeStyle: "bg-sky-50 text-sky-700 border-sky-200",
    icon: Laptop,
  },
  {
    id: "graphics",
    badge: "Design Studio",
    title: "Graphic Design & Video Editing",
    shortDesc:
      "Event flyers, church banners, business logos, social media graphics, and clean video edits.",
    accentTop: "border-t-violet-600",
    iconBg: "bg-violet-50 text-violet-600",
    badgeStyle: "bg-violet-50 text-violet-700 border-violet-200",
    icon: Palette,
  },
  {
    id: "jerseys",
    badge: "Sports Apparel",
    title: "Custom Jersey Printing",
    shortDesc:
      "Football clubs and national jerseys printed with your chosen name, number, and team kit.",
    accentTop: "border-t-[#1E1B7A]",
    iconBg: "bg-indigo-50 text-[#1E1B7A]",
    badgeStyle: "bg-indigo-50 text-[#1E1B7A] border-indigo-200",
    icon: Shirt,
  },
];

export default function ServicesHubPage() {
  const addItem = useCart((state) => state.addItem);
  const [selectedService, setSelectedService] = useState<ServiceDefinition | null>(null);
  const [toastMsg, setToastMsg] = useState("");

  // Form states for modal popup
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [appointmentNote, setAppointmentNote] = useState("");

  // MoMo
  const [momoType, setMomoType] = useState("Airtime");
  const [network, setNetwork] = useState("MTN");
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [bundlePlan, setBundlePlan] = useState("");

  // Checker
  const [checkerAction, setCheckerAction] = useState("Voucher Only");
  const [voucherQty, setVoucherQty] = useState(1);
  const [checkerType, setCheckerType] = useState("WAEC BECE");
  const [indexNumber, setIndexNumber] = useState("");
  const [examYear, setExamYear] = useState("2025");

  // Banking
  const [bankingService, setBankingService] = useState("Deposit & Withdrawal");

  // Laptop Skins / Graphics request note
  const [designBrief, setDesignBrief] = useState("");

  const CLIENT_WHATSAPP = "233544208963";
  const STUDIO_WHATSAPP = "233557334886";

  const getBankingDescription = (service: string) => {
    switch (service) {
      case "Account Opening (SMART)":
        return "Please visit our shop with your valid Ghana Card for quick account registration.";
      case "Deposit & Withdrawal":
        return "Bring your bank card or Ghana Card to our shop counter to complete your deposit or withdrawal.";
      case "Bill Payment":
        return "Bring your ECG meter card or customer account number for instant bill payment.";
      default:
        return "Send your details below and we will follow up with you promptly.";
    }
  };

  const resetForms = () => {
    setPhone("");
    setAmount("");
    setBundlePlan("");
    setClientName("");
    setClientPhone("");
    setAppointmentNote("");
    setIndexNumber("");
    setDesignBrief("");
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3500);
  };

  const handleServiceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService) return;

    if (selectedService.id === "momo") {
      if (!phone || (momoType === "Airtime" ? !amount : !bundlePlan)) return;
      const calculatedPrice = momoType === "Airtime" ? parseFloat(amount) : 10.0;
      addItem({
        id: `momo-${Date.now()}`,
        title: `${network} ${momoType}`,
        price: calculatedPrice,
        quantity: 1,
        type: "service",
        customData: {
          originType: "momo",
          momoOperation: momoType,
          networkProvider: network,
          targetPhone: phone.trim(),
          specification: momoType === "Airtime" ? `GH₵ ${amount}` : bundlePlan.trim(),
        },
      });
      setSelectedService(null);
      resetForms();
      showToast("Added to your cart.");
      return;
    }

    if (selectedService.id === "checker") {
      const itemQty = checkerAction === "Voucher Only" ? voucherQty : 1;
      const calculatedPrice = itemQty * 30.0;
      addItem({
        id: `checker-${Date.now()}`,
        title: `${checkerType} (${checkerAction})`,
        price: calculatedPrice,
        quantity: 1,
        type: "service",
        customData:
          checkerAction === "Voucher Only"
            ? {
                originType: "checker",
                checkerMode: checkerAction,
                examType: checkerType,
                voucherQuantity: String(itemQty),
              }
            : {
                originType: "checker",
                checkerMode: checkerAction,
                examType: checkerType,
                candidateName: clientName.trim(),
                indexNumber: indexNumber.trim(),
                examYear: examYear.trim(),
              },
      });
      setSelectedService(null);
      resetForms();
      showToast("Result checker added to cart.");
      return;
    }

    if (selectedService.id === "banking") {
      if (!clientName || !clientPhone) return;
      const waText = encodeURIComponent(
        `Hello, I need help with [${bankingService}]. Name: ${clientName}, Phone: ${clientPhone}. Details: ${appointmentNote}`
      );
      window.open(`https://wa.me/${CLIENT_WHATSAPP}?text=${waText}`, "_blank");
      setSelectedService(null);
      resetForms();
      return;
    }

    if (selectedService.id === "skins" || selectedService.id === "graphics") {
      const label =
        selectedService.id === "skins" ? "Custom Laptop Skin" : "Graphic Design / Video Edit";
      const waText = encodeURIComponent(
        `Hello, I would like to request a [${label}]. Name: ${clientName || "Customer"}, Phone: ${
          clientPhone || "N/A"
        }. Details: ${designBrief}`
      );
      window.open(`https://wa.me/${STUDIO_WHATSAPP}?text=${waText}`, "_blank");
      setSelectedService(null);
      resetForms();
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 py-10 sm:py-16">
      {/* Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center space-y-3 mb-10 sm:mb-12 animate-fade-in-up">
        <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#FF6B1A] bg-orange-50 border border-orange-200 px-3.5 py-1 rounded-full">
          What We Offer
        </span>
        <h1 className="text-3xl sm:text-5xl font-black text-[#1E1B7A] tracking-tight">
          Banking, MoMo &amp; Digital Services
        </h1>
        <p className="text-slate-600 text-xs sm:text-sm max-w-xl mx-auto leading-relaxed">
          Click on any service card below to open details and place your request. Scroll pauses when you hover.
        </p>
      </div>

      {/* AUTOMATIC HORIZONTAL SCROLLABLE SERVICES STRIP */}
      <div className="marquee-container w-full overflow-x-auto scrollbar-none py-4">
        <div className="animate-marquee gap-5 sm:gap-6 px-4 sm:px-6">
          {[...SERVICES, ...SERVICES].map((service, idx) => {
            const Icon = service.icon;
            return (
              <button
                key={`${service.id}-${idx}`}
                type="button"
                onClick={() => setSelectedService(service)}
                className={`floating-card rounded-3xl p-6 w-[280px] sm:w-[320px] shrink-0 text-left border-t-4 flex flex-col justify-between gap-6 cursor-pointer group ${service.accentTop}`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[10px] font-bold px-3 py-1 rounded-full border ${service.badgeStyle}`}
                    >
                      {service.badge}
                    </span>
                    <div
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center ${service.iconBg}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-black text-[#1E1B7A] group-hover:text-[#FF6B1A] transition">
                      {service.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                      {service.shortDesc}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-extrabold text-[#1E1B7A]">
                  <span>Open Service</span>
                  <span className="w-8 h-8 rounded-full bg-slate-100 group-hover:bg-[#1E1B7A] group-hover:text-white flex items-center justify-center transition">
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Direct Selection Grid Below for Accessibility */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-10">
        <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 shadow-xs">
          <div>
            <h2 className="text-sm sm:text-base font-black text-[#1E1B7A]">
              Quick Select Any Service
            </h2>
            <p className="text-xs text-slate-500">
              Tap a button below to open that service right away.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {SERVICES.map((srv) => (
              <button
                key={srv.id}
                type="button"
                onClick={() => setSelectedService(srv)}
                className="px-4 py-2 rounded-full text-xs font-bold bg-slate-100 hover:bg-[#1E1B7A] text-[#1E1B7A] hover:text-white transition btn-press"
              >
                {srv.title}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Success Toast */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 bg-[#1E1B7A] text-white px-5 py-3.5 rounded-full shadow-lg z-50 text-xs font-bold flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* CLEAN SOLID WHITE POPUP MODAL WHEN A SERVICE IS CLICKED */}
      {selectedService && (
        <div
          onClick={() => setSelectedService(null)}
          className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50 animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-md rounded-3xl p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-5 max-h-[88vh] overflow-y-auto animate-scale-in"
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${selectedService.iconBg}`}
                >
                  <selectedService.icon className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    {selectedService.badge}
                  </span>
                  <h3 className="font-black text-base text-[#1E1B7A]">
                    {selectedService.title}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedService(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Content by Service */}
            {selectedService.id === "jerseys" ? (
              <div className="space-y-4">
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Order football club or national team jerseys and add your custom name and number print on the back.
                </p>
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2 text-xs font-semibold text-slate-700">
                  <p className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    Home, Away &amp; Third Kits (Sizes S to 2XL)
                  </p>
                  <p className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    Custom Name &amp; Number Printing (+GH₵ 50)
                  </p>
                  <p className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    Bulk Orders for Teams &amp; Schools Available
                  </p>
                </div>
                <div className="flex flex-col gap-2.5 pt-1">
                  <Link
                    href="/products?category=apparel"
                    onClick={() => setSelectedService(null)}
                    className="w-full bg-[#1E1B7A] hover:bg-[#312E81] text-white font-bold text-xs py-3.5 rounded-full text-center transition"
                  >
                    Browse Custom Jerseys
                  </Link>
                  <a
                    href={`https://wa.me/${CLIENT_WHATSAPP}?text=${encodeURIComponent(
                      "Hello, I would like to inquire about custom jersey printing."
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-3.5 rounded-full text-center flex items-center justify-center gap-2 transition"
                  >
                    <MessageCircle className="w-4 h-4" /> Ask About Team Orders on WhatsApp
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleServiceSubmit} className="space-y-4">
                {selectedService.id === "banking" && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-1.5 text-[11px] font-semibold text-slate-600 bg-slate-50 p-3 rounded-2xl border border-slate-200">
                      <span>• Deposit &amp; Withdrawal</span>
                      <span>• Funds Transfer</span>
                      <span>• Account Opening (SMART)</span>
                      <span>• Bill Payment</span>
                      <span>• Mini Statement</span>
                      <span>• Cash to Wallet</span>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Select Service
                      </label>
                      <select
                        value={bankingService}
                        onChange={(e) => setBankingService(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-bold text-[#1E1B7A]"
                      >
                        <option value="Account Opening (SMART)">Account Opening (SMART - Free)</option>
                        <option value="Deposit & Withdrawal">Deposit &amp; Withdrawal</option>
                        <option value="Funds Transfer / Interbank">Funds &amp; Interbank Transfer</option>
                        <option value="Cash to Wallet / Wallet to Cash">Cash to Wallet / Wallet to Cash</option>
                        <option value="Mini Statement & Balance Inquiry">Mini Statement &amp; Balance Inquiry</option>
                        <option value="Bill Payment">Bill Payment</option>
                      </select>
                    </div>
                    <p className="bg-orange-50 border border-orange-200 text-orange-900 rounded-xl p-3 text-xs">
                      {getBankingDescription(bankingService)}
                    </p>
                    <input
                      type="text"
                      placeholder="Your Full Name (e.g. John Mensah)"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-semibold"
                      required
                    />
                    <input
                      type="tel"
                      placeholder="Your Call / WhatsApp Number (e.g. 0244123456)"
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-semibold"
                      required
                    />
                    <textarea
                      rows={2}
                      placeholder="How can we help you today?"
                      value={appointmentNote}
                      onChange={(e) => setAppointmentNote(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs resize-none"
                      required
                    />
                  </div>
                )}

                {selectedService.id === "momo" && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setMomoType("Airtime")}
                        className={`py-2.5 text-xs font-bold rounded-xl transition ${
                          momoType === "Airtime"
                            ? "bg-[#1E1B7A] text-white"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        Airtime
                      </button>
                      <button
                        type="button"
                        onClick={() => setMomoType("Bundle")}
                        className={`py-2.5 text-xs font-bold rounded-xl transition ${
                          momoType === "Bundle"
                            ? "bg-[#1E1B7A] text-white"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        Data / AFA Bundle
                      </button>
                    </div>
                    <select
                      value={network}
                      onChange={(e) => setNetwork(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-bold text-[#1E1B7A]"
                    >
                      <option value="MTN">MTN Ghana</option>
                      <option value="Telecel">Telecel</option>
                      <option value="AT">AirtelTigo</option>
                    </select>
                    <input
                      type="tel"
                      placeholder="Phone Number to Top Up (e.g. 0244123456)"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-semibold"
                      required
                    />
                    {momoType === "Airtime" ? (
                      <input
                        type="number"
                        placeholder="Amount in GH₵ (e.g. 20)"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-mono font-bold"
                        required
                      />
                    ) : (
                      <input
                        type="text"
                        placeholder="Bundle Plan (e.g. 5GB Data or AFA Registration)"
                        value={bundlePlan}
                        onChange={(e) => setBundlePlan(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-semibold"
                        required
                      />
                    )}
                  </div>
                )}

                {selectedService.id === "checker" && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setCheckerAction("Voucher Only")}
                        className={`py-2.5 text-xs font-bold rounded-xl transition ${
                          checkerAction === "Voucher Only"
                            ? "bg-[#1E1B7A] text-white"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        Buy Voucher Pin
                      </button>
                      <button
                        type="button"
                        onClick={() => setCheckerAction("Check Online")}
                        className={`py-2.5 text-xs font-bold rounded-xl transition ${
                          checkerAction === "Check Online"
                            ? "bg-[#1E1B7A] text-white"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        Check My Result
                      </button>
                    </div>
                    <select
                      value={checkerType}
                      onChange={(e) => setCheckerType(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-bold text-[#1E1B7A]"
                    >
                      <option value="WAEC BECE">WAEC BECE</option>
                      <option value="WAEC WASSCE">WAEC WASSCE</option>
                      <option value="NOVDEC">NOV/DEC Private</option>
                    </select>
                    {checkerAction === "Voucher Only" ? (
                      <input
                        type="number"
                        min="1"
                        placeholder="Number of vouchers (GH₵ 30 each)"
                        value={voucherQty}
                        onChange={(e) => setVoucherQty(parseInt(e.target.value, 10) || 1)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-mono font-bold"
                        required
                      />
                    ) : (
                      <div className="space-y-2.5">
                        <input
                          type="text"
                          placeholder="Candidate Full Name"
                          value={clientName}
                          onChange={(e) => setClientName(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-semibold"
                          required
                        />
                        <input
                          type="text"
                          placeholder="Index Number"
                          value={indexNumber}
                          onChange={(e) => setIndexNumber(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-mono font-bold"
                          required
                        />
                        <input
                          type="number"
                          placeholder="Exam Year (e.g. 2025)"
                          value={examYear}
                          onChange={(e) => setExamYear(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-mono font-bold"
                          required
                        />
                      </div>
                    )}
                  </div>
                )}

                {(selectedService.id === "skins" || selectedService.id === "graphics") && (
                  <div className="space-y-3">
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {selectedService.id === "skins"
                        ? "Tell us your laptop brand and screen size (or what design you want on it) and we will reply on WhatsApp."
                        : "Tell us what flyer, logo, banner, or video edit you need and we will message you back."}
                    </p>
                    <input
                      type="text"
                      placeholder="Your Name"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-semibold"
                      required
                    />
                    <input
                      type="tel"
                      placeholder="Your Call / WhatsApp Number"
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-semibold"
                      required
                    />
                    <textarea
                      rows={3}
                      placeholder={
                        selectedService.id === "skins"
                          ? "e.g. HP Pavilion 15-inch, matte black with custom logo..."
                          : "e.g. Church event flyer for Friday, or birthday video highlight..."
                      }
                      value={designBrief}
                      onChange={(e) => setDesignBrief(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs resize-none"
                      required
                    />
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full bg-[#FF6B1A] hover:bg-[#e85d10] text-white font-bold text-xs uppercase tracking-wider py-3.5 rounded-full shadow-xs transition btn-press"
                >
                  {selectedService.id === "momo" || selectedService.id === "checker"
                    ? "Add to Cart"
                    : "Continue on WhatsApp"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
