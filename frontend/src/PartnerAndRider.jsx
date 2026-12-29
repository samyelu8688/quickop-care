import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { playAlertTone } from "./soundAlerts";
import {
  Bell, CheckCircle2, PackageCheck, Printer, Bike, Phone, Navigation,
  Wallet, KeyRound, RefreshCw, Lock, FileText, Upload, Eye, Volume2
} from "lucide-react";

const PARTNER_PIN = "2222";
const RIDER_PIN = "3333";

// ==========================================
// 2. HOSPITAL & PHARMACY PARTNER APP (PIN: 2222)
// ==========================================
export function HospitalPartnerPortal({ apiUrl, allBookings = [], onRefresh }) {
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState("");

  const [partnerTab, setPartnerTab] = useState("NEW");
  const [prepInput, setPrepInput] = useState("15 mins");
  const [updatingId, setUpdatingId] = useState("");

  const [rxNotes, setRxNotes] = useState({});
  const [rxDocs, setRxDocs] = useState({});

  const newOrders = allBookings.filter((b) => (b.Order_Status || "PLACED") === "PLACED");
  const prepOrders = allBookings.filter((b) => b.Order_Status === "ACCEPTED");
  const readyOrders = allBookings.filter((b) => ["READY_FOR_PICKUP", "PICKED_UP"].includes(b.Order_Status));
  const completedOrders = allBookings.filter((b) => b.Order_Status === "DELIVERED");

  // All hooks placed BEFORE any conditional return!
  const prevNewCount = useRef(newOrders.length);

  useEffect(() => {
    if (!unlocked) return;
    const interval = setInterval(() => {
      onRefresh();
    }, 5000);
    return () => clearInterval(interval);
  }, [unlocked]);

  useEffect(() => {
    if (unlocked && newOrders.length > prevNewCount.current) {
      playAlertTone("ORDER");
    }
    prevNewCount.current = newOrders.length;
  }, [newOrders.length, unlocked]);

  const handleUnlock = (e) => {
    e.preventDefault();
    if (pin === PARTNER_PIN) {
      setUnlocked(true);
      setPinError("");
      onRefresh();
    } else {
      setPinError("Invalid Partner PIN (Hint: 2222)");
    }
  };

  if (!unlocked) {
    return (
      <div className="max-w-sm mx-auto py-10 text-center space-y-4 animate-pop-in">
        <div className="w-16 h-16 bg-slate-900 text-white rounded-3xl flex items-center justify-center mx-auto shadow-lg">
          <Lock size={28} />
        </div>
        <div>
          <h2 className="text-xl font-extrabold text-gray-900">Hospital & Pharmacy Partner</h2>
          <p className="text-xs text-gray-500 mt-1">Enter Staff Security PIN to manage orders & issue Digital Rx</p>
        </div>
        <form onSubmit={handleUnlock} className="space-y-3">
          <input
            required
            type="password"
            maxLength={4}
            placeholder="PIN (2222)"
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
            className="w-full p-3.5 border-2 rounded-2xl text-center text-xl tracking-[0.4em] font-extrabold"
          />
          {pinError && <p className="text-xs text-red-600 font-bold">{pinError}</p>}
          <button type="submit" className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 active:scale-95 transition text-white font-extrabold rounded-2xl shadow-lg">
            Unlock Partner Terminal
          </button>
        </form>
      </div>
    );
  }

  const handleFileUpload = (patientId, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 800 * 1024) {
      alert("Please choose an image under 800KB for fast cloud sync.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setRxDocs((prev) => ({ ...prev, [patientId]: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const changeStatus = async (patientId, nextStatus, extra = {}) => {
    setUpdatingId(patientId);
    try {
      await axios.post(`${apiUrl}/orders/${patientId}/status`, {
        order_status: nextStatus,
        ...extra,
      });
      await onRefresh();
    } catch {
      alert("Failed to update status. Please try again.");
    }
    setUpdatingId("");
  };

  const activeList =
    partnerTab === "NEW"
      ? newOrders
      : partnerTab === "PREPARING"
      ? prepOrders
      : partnerTab === "READY"
      ? readyOrders
      : completedOrders;

  return (
    <div className="space-y-4 animate-slide-up">
      <div className="bg-gradient-to-r from-slate-900 to-gray-800 text-white p-4 rounded-3xl shadow-lg flex justify-between items-center">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded-full">
            ● Live Auto-Sync (5s)
          </span>
          <h2 className="font-extrabold text-lg mt-1">Hospital & Pharmacy Partner</h2>
          <p className="text-xs text-gray-300">Accept OPs/Orders, Issue Digital Rx & Share Pickup OTP</p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => playAlertTone("ORDER")}
            className="p-2.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 active:scale-90 rounded-2xl transition"
            title="Test Ringtone"
          >
            <Volume2 size={18} />
          </button>
          <button
            onClick={onRefresh}
            className="p-2.5 bg-white/10 hover:bg-white/20 active:scale-90 rounded-2xl transition"
            title="Refresh Now"
          >
            <RefreshCw size={18} />
          </button>
        </div>
      </div>

      {/* 4-Stage Tabs */}
      <div className="grid grid-cols-4 gap-1.5 bg-gray-100 p-1.5 rounded-2xl text-xs font-extrabold">
        <button onClick={() => setPartnerTab("NEW")} className={`py-2 rounded-xl transition relative ${partnerTab === "NEW" ? "bg-orange-600 text-white shadow" : "text-gray-600"}`}>
          New ({newOrders.length})
          {newOrders.length > 0 && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full animate-ping"></span>}
        </button>
        <button onClick={() => setPartnerTab("PREPARING")} className={`py-2 rounded-xl transition ${partnerTab === "PREPARING" ? "bg-amber-600 text-white shadow" : "text-gray-600"}`}>
          Prep/Rx ({prepOrders.length})
        </button>
        <button onClick={() => setPartnerTab("READY")} className={`py-2 rounded-xl transition ${partnerTab === "READY" ? "bg-indigo-600 text-white shadow" : "text-gray-600"}`}>
          Pickup ({readyOrders.length})
        </button>
        <button onClick={() => setPartnerTab("COMPLETED")} className={`py-2 rounded-xl transition ${partnerTab === "COMPLETED" ? "bg-green-600 text-white shadow" : "text-gray-600"}`}>
          Done ({completedOrders.length})
        </button>
      </div>

      {activeList.length === 0 ? (
        <div className="border-2 border-dashed rounded-3xl p-8 text-center text-gray-400 text-sm">
          No orders in this stage right now.
        </div>
      ) : (
        <div className="space-y-3">
          {activeList.map((order, idx) => {
            const currentNotes = rxNotes[order.Patient_ID] ?? order.Prescription_Notes ?? "";
            const currentDoc = rxDocs[order.Patient_ID] ?? order.Document_URL ?? "";

            return (
              <div key={idx} className="border-2 border-gray-100 bg-white p-4 rounded-3xl shadow-sm space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-800">
                      {order.OP_Type} • {order.Patient_ID}
                    </span>
                    <h3 className="font-extrabold text-base text-gray-900 mt-1">
                      {order.Patient_Name} ({order.Age}y)
                    </h3>
                    <p className="text-xs text-gray-500">📞 {order.Mobile} • 📍 {order.Place}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-400">Payout</p>
                    <p className="text-lg font-extrabold text-green-700">₹{order.Amount_Paid}</p>
                  </div>
                </div>

                <div className="bg-amber-50/70 border border-amber-200/80 p-3 rounded-2xl text-xs space-y-1.5">
                  <div className="flex justify-between font-bold text-amber-900">
                    <span>🏥 {order.Hospital}</span>
                    <span>⏰ {order.Slot}</span>
                  </div>
                  <p className="text-gray-800 font-semibold">📋 {order.Problem}</p>
                  {order.Document_URL && (
                    <a
                      href={order.Document_URL}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-extrabold text-blue-700 bg-blue-100 px-2.5 py-1 rounded-lg mt-1"
                    >
                      <Eye size={12} /> View Uploaded Prescription / Report
                    </a>
                  )}
                </div>

                {(order.Order_Status || "PLACED") === "PLACED" && (
                  <div className="pt-2 border-t flex items-center gap-2">
                    <select value={prepInput} onChange={(e) => setPrepInput(e.target.value)} className="p-2.5 border rounded-xl text-xs font-bold bg-gray-50">
                      <option value="10 mins">10 mins</option>
                      <option value="15 mins">15 mins</option>
                      <option value="20 mins">20 mins</option>
                      <option value="30 mins">30 mins</option>
                    </select>
                    <button
                      disabled={updatingId === order.Patient_ID}
                      onClick={() => changeStatus(order.Patient_ID, "ACCEPTED", { prep_time: prepInput })}
                      className="flex-1 py-2.5 bg-green-600 hover:bg-green-700 active:scale-95 transition text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow"
                    >
                      <Bell size={15} /> Accept & Print Token/KOT
                    </button>
                  </div>
                )}

                {order.Order_Status === "ACCEPTED" && (
                  <div className="pt-2 border-t space-y-2.5">
                    <div className="flex justify-between items-center text-xs bg-gray-900 text-white px-3.5 py-2.5 rounded-xl">
                      <span className="flex items-center gap-1.5 font-bold">
                        <Printer size={14} className="text-amber-400" /> KOT / Token ({order.Prep_Time})
                      </span>
                      <span className="font-extrabold text-amber-300">Pickup OTP: {order.Pickup_OTP || "4821"}</span>
                    </div>

                    <div className="bg-blue-50/70 border border-blue-200 p-3 rounded-2xl space-y-2">
                      <p className="text-[11px] font-extrabold text-blue-900 flex items-center gap-1">
                        <FileText size={13} /> Attach Digital Prescription / Lab Report for Patient
                      </p>
                      <textarea
                        rows="2"
                        placeholder={
                          order.OP_Type === "Lab Test"
                            ? "Enter Lab Result Summary (e.g. Hemoglobin: 13.8 g/dL - Normal)..."
                            : "Write Digital Prescription (e.g. Tab Dolo 650mg 1-0-1 after food for 3 days)..."
                        }
                        value={currentNotes}
                        onChange={(e) => setRxNotes({ ...rxNotes, [order.Patient_ID]: e.target.value })}
                        className="w-full p-2.5 border rounded-xl text-xs bg-white"
                      />
                      <label className="flex items-center justify-center gap-1.5 py-2 px-3 bg-white border border-blue-300 text-blue-700 font-extrabold text-[11px] rounded-xl cursor-pointer hover:bg-blue-100 transition">
                        <Upload size={13} /> {currentDoc ? "✓ Report/Rx Image Attached (Change)" : "Upload Rx / Lab Report Photo"}
                        <input type="file" accept="image/*" onChange={(e) => handleFileUpload(order.Patient_ID, e)} className="hidden" />
                      </label>
                    </div>

                    <button
                      disabled={updatingId === order.Patient_ID}
                      onClick={() =>
                        changeStatus(
                          order.Patient_ID,
                          order.OP_Type === "Pharmacy" || order.OP_Type === "Lab Test" ? "READY_FOR_PICKUP" : "DELIVERED",
                          { prescription_notes: currentNotes, document_url: currentDoc }
                        )
                      }
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 active:scale-95 transition text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow"
                    >
                      <PackageCheck size={15} />
                      {order.OP_Type === "Pharmacy"
                        ? "Save Rx & Mark Packed for Rider"
                        : order.OP_Type === "Lab Test"
                        ? "Save Report & Mark Ready"
                        : "Save Digital Rx & Complete OP ✓"}
                    </button>
                  </div>
                )}

                {["READY_FOR_PICKUP", "PICKED_UP"].includes(order.Order_Status) && (
                  <div className="pt-2 border-t bg-indigo-50 p-3 rounded-2xl flex justify-between items-center">
                    <div>
                      <p className="text-[11px] font-bold text-indigo-900">
                        {order.Rider_Name ? `Rider: ${order.Rider_Name} (${order.Rider_Phone})` : "Waiting for Rider Pickup"}
                      </p>
                      <p className="text-[10px] text-indigo-700">Verify 4-digit OTP before handing over</p>
                    </div>
                    <div className="bg-indigo-600 text-white px-3 py-1.5 rounded-xl text-center">
                      <p className="text-[9px] uppercase font-bold">Pickup OTP</p>
                      <p className="text-base font-extrabold tracking-widest">{order.Pickup_OTP || "4821"}</p>
                    </div>
                  </div>
                )}

                {order.Order_Status === "DELIVERED" && (
                  <div className="pt-2 border-t space-y-1.5 text-xs">
                    <div className="flex items-center justify-between font-extrabold text-green-700">
                      <span className="flex items-center gap-1"><CheckCircle2 size={15} /> Completed</span>
                      <span>Txn: {order.Payment_ID}</span>
                    </div>
                    {order.Prescription_Notes && (
                      <p className="text-[11px] bg-green-50 text-green-900 p-2 rounded-xl border border-green-200">
                        <strong>Digital Rx/Report:</strong> {order.Prescription_Notes}
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ==========================================
// 3. DELIVERY & LAB RIDER PARTNER APP (PIN: 3333)
// ==========================================
export function DeliveryRiderPortal({ apiUrl, allBookings = [], onRefresh }) {
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState("");

  const [isOnline, setIsOnline] = useState(true);
  const [riderName] = useState("Ravi Kumar");
  const [riderPhone] = useState("9848012345");
  const [otpInputs, setOtpInputs] = useState({});
  const [updatingId, setUpdatingId] = useState("");

  const availablePings = allBookings.filter(
    (b) =>
      ["Pharmacy", "Lab Test"].includes(b.OP_Type) &&
      ["ACCEPTED", "READY_FOR_PICKUP"].includes(b.Order_Status) &&
      !b.Rider_Name
  );

  const myActiveTasks = allBookings.filter(
    (b) =>
      b.Rider_Name === riderName &&
      ["ACCEPTED", "READY_FOR_PICKUP", "PICKED_UP"].includes(b.Order_Status)
  );

  const completedDeliveries = allBookings.filter(
    (b) => b.Rider_Name === riderName && b.Order_Status === "DELIVERED"
  );

  // All hooks placed BEFORE any conditional return!
  const prevPingCount = useRef(availablePings.length);

  useEffect(() => {
    if (!unlocked || !isOnline) return;
    const interval = setInterval(() => {
      onRefresh();
    }, 5000);
    return () => clearInterval(interval);
  }, [unlocked, isOnline]);

  useEffect(() => {
    if (unlocked && isOnline && availablePings.length > prevPingCount.current) {
      playAlertTone("PING");
    }
    prevPingCount.current = availablePings.length;
  }, [availablePings.length, unlocked, isOnline]);

  const handleUnlock = (e) => {
    e.preventDefault();
    if (pin === RIDER_PIN) {
      setUnlocked(true);
      setPinError("");
      onRefresh();
    } else {
      setPinError("Invalid Rider PIN (Hint: 3333)");
    }
  };

  if (!unlocked) {
    return (
      <div className="max-w-sm mx-auto py-10 text-center space-y-4 animate-pop-in">
        <div className="w-16 h-16 bg-emerald-700 text-white rounded-3xl flex items-center justify-center mx-auto shadow-lg">
          <Bike size={30} />
        </div>
        <div>
          <h2 className="text-xl font-extrabold text-gray-900">Delivery & Lab Rider Login</h2>
          <p className="text-xs text-gray-500 mt-1">Enter Fleet Partner PIN to go Online & accept Kakinada deliveries</p>
        </div>
        <form onSubmit={handleUnlock} className="space-y-3">
          <input
            required
            type="password"
            maxLength={4}
            placeholder="PIN (3333)"
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
            className="w-full p-3.5 border-2 rounded-2xl text-center text-xl tracking-[0.4em] font-extrabold"
          />
          {pinError && <p className="text-xs text-red-600 font-bold">{pinError}</p>}
          <button type="submit" className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 transition text-white font-extrabold rounded-2xl shadow-lg">
            Unlock Rider App
          </button>
        </form>
      </div>
    );
  }

  const totalEarnings = completedDeliveries.reduce(
    (sum, b) => sum + (Number(b.Rider_Earning) || 55),
    0
  );

  const handleRiderAction = async (patientId, nextStatus, extra = {}) => {
    setUpdatingId(patientId);
    try {
      await axios.post(`${apiUrl}/orders/${patientId}/status`, {
        order_status: nextStatus,
        ...extra,
      });
      await onRefresh();
    } catch {
      alert("Action failed. Check connection.");
    }
    setUpdatingId("");
  };

  const openMapsNavigation = (destination) => {
    const base = "https://" + "google.com";
    window.open(`${base}/maps/search/?api=1&query=${encodeURIComponent(destination + ", Kakinada")}`, "_blank");
  };

  return (
    <div className="space-y-4 animate-slide-up">
      <div className="bg-gradient-to-r from-emerald-700 to-teal-700 text-white p-4 rounded-3xl shadow-lg space-y-3">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <div className="w-11 h-11 bg-white/20 rounded-2xl flex items-center justify-center">
              <Bike size={24} />
            </div>
            <div>
              <h2 className="font-extrabold text-base">{riderName}</h2>
              <p className="text-xs text-emerald-100">QuickOP Fleet • Auto-Ping Active (5s)</p>
            </div>
          </div>

          <button
            onClick={() => setIsOnline(!isOnline)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition shadow ${
              isOnline ? "bg-white text-emerald-800" : "bg-red-500 text-white"
            }`}
          >
            {isOnline ? "● ONLINE" : "○ OFFLINE"}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/15">
          <div className="bg-black/20 p-2.5 rounded-2xl">
            <p className="text-[10px] text-emerald-100 font-bold flex items-center gap-1">
              <Wallet size={12} /> Today's Earnings
            </p>
            <p className="text-xl font-extrabold mt-0.5">₹{totalEarnings}</p>
          </div>
          <div className="bg-black/20 p-2.5 rounded-2xl">
            <p className="text-[10px] text-emerald-100 font-bold">Completed Trips</p>
            <p className="text-xl font-extrabold mt-0.5">{completedDeliveries.length}</p>
          </div>
        </div>
      </div>

      {!isOnline ? (
        <div className="border-2 border-dashed rounded-3xl p-8 text-center space-y-2">
          <p className="font-extrabold text-gray-700">You are currently Offline</p>
          <p className="text-xs text-gray-500">Go Online to receive Pharmacy & Home Lab Sample delivery pings.</p>
        </div>
      ) : (
        <>
          {myActiveTasks.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-extrabold text-sm text-gray-900">Active Delivery Task</h3>
              {myActiveTasks.map((task, i) => {
                const isPickedUp = task.Order_Status === "PICKED_UP";
                const enteredOtp = otpInputs[task.Patient_ID] || "";
                const expectedOtp = String(isPickedUp ? task.Delivery_OTP || "1234" : task.Pickup_OTP || "4821");

                return (
                  <div key={i} className="border-2 border-emerald-500 bg-emerald-50/30 p-4 rounded-3xl shadow-md space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] font-extrabold bg-emerald-600 text-white px-2.5 py-0.5 rounded-full">
                          {isPickedUp ? "STAGE 4: OUT FOR DELIVERY" : "STAGE 3: HEADING TO PICKUP"}
                        </span>
                        <h4 className="font-extrabold text-base text-gray-900 mt-1">{task.Patient_Name}</h4>
                        <p className="text-xs text-gray-600">📍 Drop: {task.Place}</p>
                      </div>
                      <span className="font-extrabold text-base text-emerald-700">+₹{task.Rider_Earning || 55}</span>
                    </div>

                    <p className="text-xs bg-white p-2.5 rounded-xl border font-medium text-gray-700">
                      {task.Problem}
                    </p>

                    <div className="grid grid-cols-2 gap-2">
                      <button onClick={() => openMapsNavigation(isPickedUp ? task.Place : task.Hospital)} className="py-2.5 bg-blue-600 text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow">
                        <Navigation size={14} /> Google Maps Nav
                      </button>
                      <a href={`tel:${task.Mobile}`} className="py-2.5 bg-gray-900 text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow">
                        <Phone size={14} /> Call Customer
                      </a>
                    </div>

                    <div className="bg-white p-3 rounded-2xl border space-y-2">
                      <label className="text-[11px] font-extrabold text-gray-700 flex items-center gap-1">
                        <KeyRound size={13} className="text-orange-600" />
                        {isPickedUp
                          ? `Enter Customer 4-Digit Delivery OTP (Hint: ${expectedOtp})`
                          : `Enter Pharmacy/Lab 4-Digit Pickup OTP (Hint: ${expectedOtp})`}
                      </label>
                      <div className="flex gap-2">
                        <input
                          maxLength={4}
                          placeholder="4-digit OTP"
                          value={enteredOtp}
                          onChange={(e) => setOtpInputs({ ...otpInputs, [task.Patient_ID]: e.target.value.replace(/\D/g, "") })}
                          className="w-28 p-2.5 border rounded-xl text-center font-extrabold tracking-widest text-sm"
                        />
                        <button
                          disabled={updatingId === task.Patient_ID}
                          onClick={() => {
                            if (enteredOtp !== expectedOtp) {
                              alert(`Invalid OTP! Ask ${isPickedUp ? "Customer" : "Partner"} for code: ${expectedOtp}`);
                              return;
                            }
                            handleRiderAction(task.Patient_ID, isPickedUp ? "DELIVERED" : "PICKED_UP");
                          }}
                          className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 transition text-white font-extrabold text-xs rounded-xl shadow"
                        >
                          {isPickedUp ? "Confirm Delivered ✓" : "Verify & Picked Up →"}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="space-y-2.5">
            <div className="flex justify-between items-center">
              <h3 className="font-extrabold text-sm text-gray-900">New Delivery Requests ({availablePings.length})</h3>
              <button onClick={onRefresh} className="text-xs font-bold text-emerald-700 underline">Refresh Pings</button>
            </div>

            {availablePings.length === 0 ? (
              <div className="border rounded-2xl p-6 text-center text-xs text-gray-400">
                Scanning Kakinada for new Pharmacy & Home Lab pickup requests...
              </div>
            ) : (
              availablePings.map((ping, idx) => (
                <div key={idx} className="border-2 border-orange-200 bg-orange-50/40 p-4 rounded-3xl space-y-2.5">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] font-extrabold bg-orange-600 text-white px-2.5 py-0.5 rounded-full animate-pulse">
                        NEW PING • {ping.OP_Type}
                      </span>
                      <h4 className="font-extrabold text-sm text-gray-900 mt-1">Pickup: {ping.Hospital}</h4>
                      <p className="text-xs text-gray-600">Drop: {ping.Place}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-gray-500">Est. Earning</p>
                      <p className="text-lg font-extrabold text-emerald-700">₹{ping.Rider_Earning || 55}</p>
                    </div>
                  </div>

                  <button
                    disabled={updatingId === ping.Patient_ID}
                    onClick={() => handleRiderAction(ping.Patient_ID, ping.Order_Status, { rider_name: riderName, rider_phone: riderPhone })}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 active:scale-95 transition text-white font-extrabold text-xs rounded-2xl shadow"
                  >
                    Accept Delivery Request →
                  </button>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}
