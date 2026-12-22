import React, { useState } from "react";
import { QrCode, CreditCard, Building2, Smartphone, CheckCircle, Lock } from "lucide-react";

export function PaymentView({ checkoutContext, loading, onConfirmPay }) {
  const [payTab, setPayTab] = useState("UPI");
  const [upiId, setUpiId] = useState("");
  const [cardDetails, setCardDetails] = useState({ number: "", expiry: "", cvv: "", name: "" });
  const [selectedBank, setSelectedBank] = useState("State Bank of India");

  if (!checkoutContext) return null;

  const payableAmount = checkoutContext.amount || 0;
  const upiString = `upi://pay?pa=quickopcare@upi&pn=QuickOP%20Care&am=${payableAmount}&cu=INR`;
  const qrImageUrl = "https://" + "qrserver.com" + encodeURIComponent(upiString);

  return (
    <div className="space-y-4 animate-slide-up">
      <div className="bg-orange-50 p-4 rounded-2xl border border-orange-100 flex justify-between items-center">
        <div>
          <p className="text-xs text-gray-600">{checkoutContext.title}</p>
          <p className="font-extrabold text-sm text-gray-900">{checkoutContext.subtitle}</p>
          <p className="text-[11px] text-gray-500">{checkoutContext.timing}</p>
        </div>
        <div className="text-right">
          <p className="text-[11px] text-gray-500">To Pay</p>
          <p className="text-xl font-extrabold text-orange-600">₹{payableAmount}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1.5 bg-gray-100 p-1.5 rounded-2xl">
        <button
          type="button"
          onClick={() => setPayTab("UPI")}
          className={`py-2 text-xs font-extrabold rounded-xl flex items-center justify-center gap-1 transition-all ${
            payTab === "UPI" ? "bg-white text-orange-600 shadow" : "text-gray-600"
          }`}
        >
          <QrCode size={14} /> UPI / QR
        </button>
        <button
          type="button"
          onClick={() => setPayTab("CARD")}
          className={`py-2 text-xs font-extrabold rounded-xl flex items-center justify-center gap-1 transition-all ${
            payTab === "CARD" ? "bg-white text-orange-600 shadow" : "text-gray-600"
          }`}
        >
          <CreditCard size={14} /> Card
        </button>
        <button
          type="button"
          onClick={() => setPayTab("NETBANKING")}
          className={`py-2 text-xs font-extrabold rounded-xl flex items-center justify-center gap-1 transition-all ${
            payTab === "NETBANKING" ? "bg-white text-orange-600 shadow" : "text-gray-600"
          }`}
        >
          <Building2 size={14} /> Netbanking
        </button>
      </div>

      {payTab === "UPI" && (
        <div className="border rounded-2xl p-4 space-y-4 bg-white shadow-sm">
          <div className="text-center">
            <p className="text-xs font-bold text-gray-600 mb-2">Scan with GPay, PhonePe or Paytm</p>
            <div className="inline-block p-2.5 border-2 border-dashed border-orange-300 rounded-2xl">
              <img src={qrImageUrl} alt="UPI QR" className="w-40 h-40 mx-auto" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {["Google Pay", "PhonePe", "Paytm"].map((app) => (
              <button
                key={app}
                type="button"
                disabled={loading}
                onClick={() => onConfirmPay("UPI")}
                className="py-2.5 px-2 border rounded-xl text-xs font-extrabold flex items-center justify-center gap-1 hover:border-orange-500 active:scale-95 transition-all"
              >
                <Smartphone size={14} className="text-orange-600" /> {app}
              </button>
            ))}
          </div>
          <input
            type="text"
            placeholder="Or enter UPI ID (e.g. name@okaxis)"
            value={upiId}
            onChange={(e) => setUpiId(e.target.value)}
            className="w-full p-3 border rounded-xl text-sm"
          />
          <button
            type="button"
            disabled={loading}
            onClick={() => onConfirmPay("UPI")}
            className="w-full py-3.5 bg-green-600 hover:bg-green-700 active:scale-95 transition-all text-white font-extrabold rounded-2xl shadow-lg"
          >
            {loading ? "Verifying Payment..." : `Confirm & Pay ₹${payableAmount}`}
          </button>
        </div>
      )}

      {payTab === "CARD" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onConfirmPay("CARD");
          }}
          className="border rounded-2xl p-4 space-y-3 bg-white shadow-sm"
        >
          <input
            required
            maxLength={19}
            placeholder="Card Number"
            value={cardDetails.number}
            onChange={(e) => setCardDetails({ ...cardDetails, number: e.target.value })}
            className="w-full p-3 border rounded-xl text-sm"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              required
              maxLength={5}
              placeholder="MM/YY"
              value={cardDetails.expiry}
              onChange={(e) => setCardDetails({ ...cardDetails, expiry: e.target.value })}
              className="w-full p-3 border rounded-xl text-sm"
            />
            <input
              required
              type="password"
              maxLength={3}
              placeholder="CVV"
              value={cardDetails.cvv}
              onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value })}
              className="w-full p-3 border rounded-xl text-sm"
            />
          </div>
          <input
            required
            placeholder="Cardholder Name"
            value={cardDetails.name}
            onChange={(e) => setCardDetails({ ...cardDetails, name: e.target.value })}
            className="w-full p-3 border rounded-xl text-sm"
          />
          <button
            disabled={loading}
            type="submit"
            className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 active:scale-95 transition-all text-white font-extrabold rounded-2xl shadow-lg"
          >
            {loading ? "Processing Card..." : `Pay ₹${payableAmount}`}
          </button>
        </form>
      )}

      {payTab === "NETBANKING" && (
        <div className="border rounded-2xl p-4 space-y-3 bg-white shadow-sm">
          <select
            value={selectedBank}
            onChange={(e) => setSelectedBank(e.target.value)}
            className="w-full p-3 border rounded-xl text-sm bg-white"
          >
            <option>State Bank of India</option>
            <option>HDFC Bank</option>
            <option>ICICI Bank</option>
            <option>Axis Bank</option>
          </select>
          <button
            type="button"
            disabled={loading}
            onClick={() => onConfirmPay("NETBANKING")}
            className="w-full py-3.5 bg-orange-600 hover:bg-orange-700 active:scale-95 transition-all text-white font-extrabold rounded-2xl shadow-lg"
          >
            {loading ? "Connecting to Bank..." : `Pay ₹${payableAmount}`}
          </button>
        </div>
      )}

      <p className="text-[11px] text-gray-400 flex items-center justify-center gap-1">
        <Lock size={12} /> 256-bit Encrypted Healthcare Checkout
      </p>
    </div>
  );
}

export function SuccessView({ serviceTab, bookingResult, onGoHome }) {
  if (!bookingResult) return null;

  const heading =
    serviceTab === "PHARMACY"
      ? "Medicine Order Confirmed!"
      : serviceTab === "LABS"
      ? "Lab Test Booked!"
      : "OP Booking Confirmed!";

  return (
    <div className="text-center space-y-4 py-6 animate-pop-in">
      <CheckCircle size={64} className="text-green-600 mx-auto" />
      <h2 className="font-extrabold text-xl text-gray-900">{heading}</h2>
      <p className="text-xs text-gray-500">
        Txn ID: <strong>{bookingResult.payment_id}</strong> • Synced with Master Excel.
      </p>
      <div className="bg-green-50 border border-green-200 p-5 rounded-3xl">
        <p className="text-xs text-green-700 uppercase font-extrabold tracking-wider">
          Unique Reference / Patient ID
        </p>
        <p className="text-3xl font-extrabold text-green-900 mt-1 tracking-wide">
          {bookingResult.patient_id}
        </p>
      </div>
      <button
        onClick={onGoHome}
        className="w-full py-3.5 bg-gray-900 hover:bg-gray-800 active:scale-95 transition-all text-white font-extrabold rounded-2xl shadow-lg"
      >
        Back to Home
      </button>
    </div>
  );
}
