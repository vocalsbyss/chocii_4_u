"use client";

import React, { useState } from "react";
import {
  QrCode,
  Smartphone,
  Copy,
  Check,
  RefreshCw,
  X,
  AlertCircle,
  Banknote,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  ExternalLink,
} from "lucide-react";

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderId: string;
  orderNumber: string;
  totalAmount: number;
  upiId: string;
  upiName: string;
  isConfigured?: boolean;
  keyId?: string;
  razorpayOrderId?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  onSuccess: (orderNumber: string) => void;
  onSwitchToCod: () => Promise<void>;
}

export default function PaymentModal({
  isOpen,
  onClose,
  orderId,
  orderNumber,
  totalAmount,
  upiId,
  upiName,
  onSuccess,
  onSwitchToCod,
}: PaymentModalProps) {
  const [utrNumber, setUtrNumber] = useState("");
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [switchingCod, setSwitchingCod] = useState(false);

  if (!isOpen) return null;

  const targetUpiId = upiId || "8688367177@ybl";
  const targetUpiName = upiName || "chocii 4 u";

  // PhonePe specific deep-link
  const phonePeUrl = `phonepe://pay?pa=${encodeURIComponent(targetUpiId)}&pn=${encodeURIComponent(
    targetUpiName
  )}&am=${totalAmount}&cu=INR&tn=${encodeURIComponent(`Order ${orderNumber}`)}`;

  // Universal UPI deep-link
  const universalUpiUrl = `upi://pay?pa=${encodeURIComponent(targetUpiId)}&pn=${encodeURIComponent(
    targetUpiName
  )}&am=${totalAmount}&cu=INR&tn=${encodeURIComponent(`Order ${orderNumber}`)}`;

  // Google Pay deep-link
  const gpayUrl = `gpay://upi/pay?pa=${encodeURIComponent(targetUpiId)}&pn=${encodeURIComponent(
    targetUpiName
  )}&am=${totalAmount}&cu=INR&tn=${encodeURIComponent(`Order ${orderNumber}`)}`;

  // Paytm deep-link
  const paytmUrl = `paytmmp://pay?pa=${encodeURIComponent(targetUpiId)}&pn=${encodeURIComponent(
    targetUpiName
  )}&am=${totalAmount}&cu=INR&tn=${encodeURIComponent(`Order ${orderNumber}`)}`;

  // High-res QR code
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=10&data=${encodeURIComponent(
    universalUpiUrl
  )}`;

  const handleCopyUpi = () => {
    navigator.clipboard.writeText(targetUpiId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleVerifyUtr = async (isTest: boolean = false) => {
    if (!isTest && (!utrNumber.trim() || utrNumber.trim().length < 6)) {
      setError("Please enter your 12-digit UPI transaction reference / UTR number from PhonePe or your payment app.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/payments/verify-upi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          utrNumber: isTest ? "TEST_SIMULATION" : utrNumber.trim(),
          isTest,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Payment verification failed.");
      }

      onSuccess(orderNumber);
    } catch (err: any) {
      setError(err.message || "Failed to verify payment. Please check your reference number.");
    } finally {
      setLoading(false);
    }
  };

  const handleCodSwitch = async () => {
    setSwitchingCod(true);
    setError(null);
    try {
      await onSwitchToCod();
    } catch (e: any) {
      setError(e.message || "Failed to switch to Cash on Delivery.");
      setSwitchingCod(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-lg bg-cocoa-950 border-2 border-caramel-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl text-cream-100 space-y-6 my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-white/5 hover:bg-white/10 text-cream-300 transition-colors"
          title="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center space-y-2 pr-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#5f259f]/20 border border-[#5f259f]/50 text-[#c88dff] text-xs font-bold uppercase tracking-widest font-mono">
            <Sparkles className="w-3.5 h-3.5" />
            PhonePe & Instant UPI Payment
          </div>
          <h2 className="text-2xl sm:text-3xl font-serif font-black text-cream-100">
            Order #{orderNumber}
          </h2>
          <div className="flex items-center justify-center gap-2 pt-1">
            <span className="text-xs uppercase tracking-wider text-cream-300/70">Total Payable:</span>
            <span className="text-2xl sm:text-3xl font-black text-caramel-400 font-mono">
              ₹{totalAmount}
            </span>
          </div>
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-strawberry-500/15 border border-strawberry-500/40 text-strawberry-300 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="flex-1">{error}</span>
          </div>
        )}

        {/* Notice: No Cards */}
        <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-[11px] text-cream-300/80 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            Direct UPI Only • Cards are disabled
          </span>
          <span className="text-caramel-400 font-mono font-bold">0% Transaction Fee</span>
        </div>

        {/* QR Code Container */}
        <div className="flex flex-col items-center justify-center p-5 rounded-2xl bg-white border border-stone-300 text-cocoa-950 space-y-3 shadow-md">
          <div className="relative w-48 h-48 sm:w-56 sm:h-56">
            <img
              src={qrImageUrl}
              alt={`Scan with PhonePe or any UPI app to pay ₹${totalAmount}`}
              className="w-full h-full object-contain"
            />
          </div>

          <div className="text-center space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-cocoa-950">
              Scan With PhonePe or Any UPI App
            </p>
            <p className="text-[11px] text-cocoa-800/70">
              PhonePe • Google Pay • Paytm • BHIM • CRED
            </p>
          </div>
        </div>

        {/* Primary 1-Tap Enrouting Buttons for Mobile & Cross-device */}
        <div className="space-y-2">
          {/* Main Primary PhonePe Button */}
          <a
            href={phonePeUrl}
            className="w-full py-3.5 px-4 rounded-2xl bg-[#5f259f] hover:bg-[#521f8a] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-[#5f259f]/30 transition-transform active:scale-95"
          >
            <Smartphone className="w-4 h-4" />
            Pay via PhonePe App (1-Tap Direct)
            <ArrowRight className="w-4 h-4 ml-1" />
          </a>

          {/* Secondary Quick UPI App Options */}
          <div className="grid grid-cols-3 gap-2">
            <a
              href={gpayUrl}
              className="py-2.5 px-2 rounded-xl bg-cocoa-900 hover:bg-cocoa-800 border border-white/10 text-center text-xs font-semibold text-cream-200 transition-colors"
            >
              Google Pay
            </a>
            <a
              href={paytmUrl}
              className="py-2.5 px-2 rounded-xl bg-cocoa-900 hover:bg-cocoa-800 border border-white/10 text-center text-xs font-semibold text-cream-200 transition-colors"
            >
              Paytm
            </a>
            <a
              href={universalUpiUrl}
              className="py-2.5 px-2 rounded-xl bg-cocoa-900 hover:bg-cocoa-800 border border-white/10 text-center text-xs font-semibold text-cream-200 transition-colors"
            >
              Any UPI App
            </a>
          </div>
        </div>

        {/* UPI ID Bar with 1-Click Copy */}
        <div className="p-3.5 rounded-2xl bg-cocoa-900/80 border border-white/10 flex items-center justify-between gap-3 text-xs">
          <div className="min-w-0">
            <span className="text-[10px] uppercase font-bold tracking-wider text-cream-300/50 block">
              Official Store UPI ID
            </span>
            <strong className="text-sm font-mono text-caramel-400 truncate block">
              {targetUpiId}
            </strong>
          </div>

          <button
            type="button"
            onClick={handleCopyUpi}
            className="py-2 px-3 rounded-xl bg-cocoa-800 hover:bg-cocoa-700 border border-white/10 text-cream-200 text-xs font-semibold flex items-center gap-1.5 transition-colors shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400 stroke-[3]" />
                <span className="text-emerald-400">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-caramel-400" />
                <span>Copy ID</span>
              </>
            )}
          </button>
        </div>

        {/* UTR Input Form */}
        <div className="space-y-2 pt-2 border-t border-white/10">
          <label className="text-xs font-bold uppercase tracking-wider text-caramel-400 block">
            After Paying, Enter 12-Digit Reference (UTR):
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              maxLength={16}
              placeholder="e.g. 429182749102"
              value={utrNumber}
              onChange={(e) => setUtrNumber(e.target.value.replace(/[^0-9a-zA-Z]/g, ""))}
              className="flex-1 bg-cocoa-900 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-cream-100 focus:outline-none focus:border-caramel-500 font-mono"
            />
            <button
              type="button"
              onClick={() => handleVerifyUtr(false)}
              disabled={loading}
              className="px-5 py-2.5 rounded-xl bg-caramel-500 hover:bg-caramel-400 text-cocoa-950 text-xs font-bold uppercase tracking-wider transition-all disabled:opacity-50 flex items-center gap-1.5 shadow-md"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4 stroke-[3]" />}
              Verify
            </button>
          </div>
          <p className="text-[11px] text-cream-300/50">
            Found in your PhonePe / Google Pay / Paytm receipt after payment completes.
          </p>
        </div>

        {/* Test Simulation Option */}
        <div className="pt-1 text-center">
          <button
            type="button"
            onClick={() => handleVerifyUtr(true)}
            disabled={loading}
            className="text-[11px] text-cream-300/50 hover:text-caramel-400 underline underline-offset-4 transition-colors"
          >
            [Demo / Testing]: Simulate Instant Verification
          </button>
        </div>

        {/* Modal Footer: Switch to COD */}
        <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <button
            type="button"
            onClick={handleCodSwitch}
            disabled={switchingCod}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-cream-300/70 hover:text-cream-100 transition-colors py-2 text-xs font-semibold"
          >
            <Banknote className="w-4 h-4 text-caramel-400" />
            {switchingCod ? "Switching to Cash on Delivery..." : "Prefer Cash on Delivery? Pay upon arrival"}
          </button>

          <div className="flex items-center gap-1.5 text-[11px] text-cream-300/40">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>256-bit Secure</span>
          </div>
        </div>
      </div>
    </div>
  );
}
