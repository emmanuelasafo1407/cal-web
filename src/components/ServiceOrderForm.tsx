"use client";

import { useState } from "react";
import { useCart } from "@/store/useCart";

interface FormProps {
  serviceType: "momo" | "checker" | "banking";
  title: string;
}

export default function ServiceOrderForm({ serviceType, title }: FormProps) {
  const addItem = useCart((state) => state.addItem);
  const [isOpen, setIsOpen] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  // Common Fields
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [appointmentNote, setAppointmentNote] = useState("");

  // MoMo Form States
  const [momoType, setMomoType] = useState("Airtime");
  const [network, setNetwork] = useState("MTN");
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [bundlePlan, setBundlePlan] = useState("");

  // Checker Form States
  const [checkerAction, setCheckerAction] = useState("Voucher Only");
  const [voucherQty, setVoucherQty] = useState(1);
  const [checkerType, setCheckerType] = useState("WAEC BECE");
  const [candidateName, setIndexNumber] = useState("");
  const [examYear, setExamYear] = useState("2025");

  // Banking Selection State
  const [bankingService, setBankingService] = useState("Deposit & Withdrawal");

  const CLIENT_WHATSAPP = "233544208963";

  const getBankingDescription = (service: string) => {
    switch (service) {
      case "Account Opening (SMART)":
        return "Physical Presence Required: Please visit our shop with your valid Ghana Card for instant biometric registration.";
      case "Deposit & Withdrawal":
        return "Please bring your physical bank card or linked Ghana Card to our shop counter to process transactions.";
      case "Bill Payment":
        return "Bring along your ECG Meter Card or customer account number for instant bill payment.";
      default:
        return "Submit your request below and we will follow up with you promptly on WhatsApp.";
    }
  };

  const handleFormSubmission = (e: React.FormEvent) => {
    e.preventDefault();
    let calculatedPrice = 0;
    const payloadData: Record<string, string> = { originType: serviceType };

    if (serviceType === "momo") {
      if (!phone || (momoType === "Airtime" ? !amount : !bundlePlan)) return;
      calculatedPrice = momoType === "Airtime" ? parseFloat(amount) : 10.0;
      payloadData.momoOperation = momoType;
      payloadData.networkProvider = network;
      payloadData.targetPhone = phone.trim();
      payloadData.specification =
        momoType === "Airtime" ? `GH₵ ${amount}` : bundlePlan.trim();
    } else if (serviceType === "checker") {
      const itemQty = checkerAction === "Voucher Only" ? voucherQty : 1;
      calculatedPrice = itemQty * 30.0;
      payloadData.checkerMode = checkerAction;
      payloadData.examType = checkerType;
      if (checkerAction === "Voucher Only") {
        payloadData.voucherQuantity = String(itemQty);
      } else {
        payloadData.candidateName = clientName.trim();
        payloadData.indexNumber = candidateName.trim();
        payloadData.examYear = examYear.trim();
      }
    } else if (serviceType === "banking") {
      if (!clientName || !clientPhone) return;
      calculatedPrice = 1.0;
      payloadData.bankingOperation = bankingService;
      payloadData.clientName = clientName.trim();
      payloadData.clientPhone = clientPhone.trim();
      payloadData.adminInstructions = appointmentNote.trim();
    }

    addItem({
      id: `${serviceType}-${new Date().getTime()}`,
      title:
        serviceType === "momo"
          ? `${network} ${momoType}`
          : serviceType === "checker"
          ? `${checkerType} (${checkerAction})`
          : `Banking: ${bankingService}`,
      price: calculatedPrice,
      quantity: 1,
      type: "service",
      customData: payloadData,
    });

    setIsOpen(false);

    if (serviceType === "banking") {
      const waText = encodeURIComponent(
        `Hello, I have submitted a banking request for [${bankingService}] under the name ${clientName}. Notes: ${appointmentNote}`
      );
      window.open(`https://wa.me/${CLIENT_WHATSAPP}?text=${waText}`, "_blank");
    } else {
      setSuccessMsg("Added to your cart!");
      setTimeout(() => setSuccessMsg(""), 4000);
    }

    setPhone("");
    setAmount("");
    setBundlePlan("");
    setClientName("");
    setClientPhone("");
    setAppointmentNote("");
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="w-full bg-[#1E1B7A] hover:bg-[#FF6B1A] text-white font-extrabold text-xs uppercase tracking-wider py-3.5 rounded-full transition-all duration-200 shadow-sm btn-press"
      >
        {title}
      </button>

      {successMsg && (
        <div className="fixed bottom-5 right-5 bg-[#1E1B7A] text-white border border-orange-300 px-5 py-3.5 rounded-full shadow-2xl z-50 text-xs font-extrabold uppercase tracking-wider animate-fade-in">
          ✓ {successMsg}
        </div>
      )}

      {isOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 text-slate-900 animate-fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl border border-indigo-50 space-y-4 max-h-[85vh] overflow-y-auto animate-scale-in">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <h3 className="font-black text-sm uppercase tracking-tight text-[#1E1B7A]">
                {title}
              </h3>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold text-sm flex items-center justify-center transition"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleFormSubmission} className="space-y-4">
              {/* BANKING INTERFACE */}
              {serviceType === "banking" && (
                <div className="space-y-3 text-left">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                      Select Service
                    </label>
                    <select
                      value={bankingService}
                      onChange={(e) => setBankingService(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-bold text-[#1E1B7A] focus:outline-none focus:border-[#1E1B7A]"
                    >
                      <option value="Account Opening (SMART)">Account Opening (SMART)</option>
                      <option value="Deposit & Withdrawal">Deposit &amp; Withdrawal</option>
                      <option value="Funds Transfer / Interbank">Funds Transfer / Interbank</option>
                      <option value="Mini Statement Request">Mini Statement Request</option>
                      <option value="Balance Inquiry">Balance Inquiry</option>
                      <option value="Bill Payment">Bill Payment</option>
                    </select>
                  </div>

                  <div className="bg-orange-50 border border-orange-200 text-orange-900 rounded-2xl p-3.5 text-xs font-medium leading-relaxed">
                    {getBankingDescription(bankingService)}
                  </div>

                  <input
                    type="text"
                    placeholder="Your Full Name (e.g. John Mensah)"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-bold focus:outline-none focus:border-[#1E1B7A] transition"
                    required
                  />
                  <input
                    type="tel"
                    placeholder="Your Phone Number (e.g. 0244123456)"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-bold focus:outline-none focus:border-[#1E1B7A] transition"
                    required
                  />
                  <textarea
                    rows={3}
                    placeholder="Add any extra notes or request details..."
                    value={appointmentNote}
                    onChange={(e) => setAppointmentNote(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-medium focus:outline-none focus:border-[#1E1B7A] resize-none transition"
                    required
                  />
                </div>
              )}

              {/* MOMO INTERFACE */}
              {serviceType === "momo" && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setMomoType("Airtime")}
                      className={`py-2.5 text-xs font-black uppercase rounded-xl transition ${
                        momoType === "Airtime"
                          ? "bg-[#1E1B7A] text-white"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      Airtime
                    </button>
                    <button
                      type="button"
                      onClick={() => setMomoType("Bundle")}
                      className={`py-2.5 text-xs font-black uppercase rounded-xl transition ${
                        momoType === "Bundle"
                          ? "bg-[#1E1B7A] text-white"
                          : "bg-slate-100 text-slate-600"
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
                    <option value="Telecel">Telecel Cash</option>
                    <option value="AT">AT Ghana</option>
                  </select>
                  <input
                    type="tel"
                    placeholder="Mobile Phone Number (e.g. 0244123456)"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-bold focus:outline-none focus:border-[#1E1B7A] transition"
                    required
                  />
                  {momoType === "Airtime" ? (
                    <input
                      type="number"
                      placeholder="Amount to recharge (e.g. 20)"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-mono font-bold focus:outline-none focus:border-[#1E1B7A] transition"
                      required
                    />
                  ) : (
                    <input
                      type="text"
                      placeholder="Data Plan (e.g. 5GB Data Plan / AFA)"
                      value={bundlePlan}
                      onChange={(e) => setBundlePlan(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-bold focus:outline-none focus:border-[#1E1B7A] transition"
                      required
                    />
                  )}
                </div>
              )}

              {/* CHECKER INTERFACE */}
              {serviceType === "checker" && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setCheckerAction("Voucher Only")}
                      className={`py-2.5 text-xs font-black uppercase rounded-xl transition ${
                        checkerAction === "Voucher Only"
                          ? "bg-[#1E1B7A] text-white"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      Voucher Only
                    </button>
                    <button
                      type="button"
                      onClick={() => setCheckerAction("Check Online")}
                      className={`py-2.5 text-xs font-black uppercase rounded-xl transition ${
                        checkerAction === "Check Online"
                          ? "bg-[#1E1B7A] text-white"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      Check For Me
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
                      placeholder="Quantity of vouchers"
                      value={voucherQty}
                      onChange={(e) => setVoucherQty(parseInt(e.target.value) || 1)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-mono font-bold focus:outline-none focus:border-[#1E1B7A] transition"
                      required
                    />
                  ) : (
                    <div className="space-y-3">
                      <input
                        type="text"
                        placeholder="Candidate Full Name"
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-bold focus:outline-none focus:border-[#1E1B7A] transition"
                        required
                      />
                      <input
                        type="text"
                        placeholder="10-digit Index Number"
                        value={candidateName}
                        onChange={(e) => setIndexNumber(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-mono font-bold focus:outline-none focus:border-[#1E1B7A] transition"
                        required
                      />
                      <input
                        type="number"
                        placeholder="Exam Year (e.g. 2025)"
                        value={examYear}
                        onChange={(e) => setExamYear(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-mono font-bold focus:outline-none focus:border-[#1E1B7A] transition"
                        required
                      />
                    </div>
                  )}
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-[#FF6B1A] to-[#F59E0B] text-white font-extrabold text-xs uppercase tracking-wider py-3.5 rounded-full shadow-md hover:opacity-95 transition btn-press"
              >
                {serviceType === "banking" ? "Continue on WhatsApp" : "Add to Cart"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
