import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { playAlertTone } from "./soundAlerts";
import { Lock, FileSpreadsheet } from "lucide-react";

const ADMIN_PIN = "1234";

export function TrackView({ apiUrl }) {
  const [lookupId, setLookupId] = useState("");
  const [existingPatient, setExistingPatient] = useState(null);
  const [lookupError, setLookupError] = useState("");
  const prevStatusRef = useRef("");

  useEffect(() => {
    if (!existingPatient?.Patient_ID) return;

    const interval = setInterval(async () => {
      try {
        const res = await axios.get(`${apiUrl}/patient/${existingPatient.Patient_ID}`);
        const nextStatus = res.data.Order_Status || "PLACED";
        if (prevStatusRef.current && prevStatusRef.current !== nextStatus) {
          playAlertTone("SUCCESS");
        }
        prevStatusRef.current = nextStatus;
        setExistingPatient(res.data);
      } catch {
        // Keep current view on temporary network dip
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [existingPatient?.Patient_ID, apiUrl]);

  const handleLookup = async (e) => {
    e.preventDefault();
    setLookupError("");
    setExistingPatient(null);
    try {
      const res = await axios.get(`${apiUrl}/patient/${lookupId}`);
      prevStatusRef.current = res.data.Order_Status || "PLACED";
      setExistingPatient(res.data);
    } catch {
      setLookupError("Booking / Patient ID not found.");
    }
  };

  const STAGES = [
    { key: "PLACED", label: "1. Order / OP Placed", desc: "Waiting for Hospital/Pharmacy to accept" },
    { key: "ACCEPTED", label: "2. Accepted & Preparing", desc: "Partner confirmed & preparing your order/slot" },
    { key: "PICKED_UP", label: "3. Out for Delivery / Ready", desc: "Rider picked up order or Doctor is ready" },
    { key: "DELIVERED", label: "4. Completed & Delivered", desc: "Successfully completed" },
  ];

  const statusRank = {
    PLACED: 0,
    ACCEPTED: 1,
    READY_FOR_PICKUP: 1,
    PICKED_UP: 2,
    DELIVERED: 3,
  };

  const currentRank = existingPatient ? statusRank[existingPatient.Order_Status || "PLACED"] ?? 0 : 0;

  return (
    <div className="space-y-4 animate-slide-up">
      <div className="flex justify-between items-center">
        <h2 className="font-extrabold text-lg text-gray-900">Live Order & OP Tracker</h2>
        <span className="text-[10px] font-extrabold bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full">
          ● Auto-Sync (5s)
        </span>
      </div>

      <form onSubmit={handleLookup} className="flex gap-2">
        <input
          required
          placeholder="Enter ID (e.g. PH-2612-12345)"
          value={lookupId}
          onChange={(e) => setLookupId(e.target.value)}
          className="flex-1 p-3.5 border rounded-2xl text-sm uppercase font-bold"
        />
        <button
          type="submit"
          className="px-5 bg-orange-600 hover:bg-orange-700 active:scale-95 transition text-white font-extrabold rounded-2xl text-sm"
        >
          Track
        </button>
      </form>
      {lookupError && <p className="text-red-600 text-sm font-medium">{lookupError}</p>}

      {existingPatient && (
        <div className="space-y-3 animate-pop-in">
          {/* 4-Stage Visual Progress Bar */}
          <div className="bg-white border-2 border-orange-100 p-4 rounded-3xl shadow-sm space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs font-extrabold text-orange-600">{existingPatient.Patient_ID}</span>
              {existingPatient.Delivery_OTP && (
                <span className="text-xs font-extrabold bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-xl">
                  Delivery OTP: {existingPatient.Delivery_OTP}
                </span>
              )}
            </div>

            <div className="space-y-2.5 pt-1">
              {STAGES.map((st, idx) => {
                const done = idx <= currentRank;
                return (
                  <div key={st.key} className="flex items-start gap-2.5">
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-extrabold shrink-0 mt-0.5 ${
                        done ? "bg-green-600 text-white" : "bg-gray-200 text-gray-500"
                      }`}
                    >
                      {done ? "✓" : idx + 1}
                    </div>
                    <div>
                      <p className={`text-xs font-extrabold ${done ? "text-gray-900" : "text-gray-400"}`}>
                        {st.label}
                      </p>
                      <p className="text-[11px] text-gray-500">{st.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {existingPatient.Rider_Name && (
              <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-2xl flex justify-between items-center text-xs">
                <div>
                  <p className="font-extrabold text-emerald-900">🛵 Rider: {existingPatient.Rider_Name}</p>
                  <p className="text-[11px] text-emerald-700">Heading with your order</p>
                </div>
                <a
                  href={`tel:${existingPatient.Rider_Phone}`}
                  className="bg-emerald-600 text-white font-extrabold px-3 py-1.5 rounded-xl"
                >
                  Call Rider
                </a>
              </div>
            )}
          </div>

          {/* Summary & Digital Prescription / Lab Report Card */}
          <div className="bg-gray-50 p-4 rounded-2xl border space-y-2 text-sm">
            <div className="flex justify-between"><span>Name:</span><strong>{existingPatient.Patient_Name}</strong></div>
            <div className="flex justify-between"><span>Details:</span><strong className="text-right max-w-[200px]">{existingPatient.Problem}</strong></div>
            <div className="flex justify-between"><span>Provider:</span><strong>{existingPatient.Hospital}</strong></div>
            <div className="flex justify-between"><span>Slot:</span><strong>{existingPatient.Date} @ {existingPatient.Slot}</strong></div>
            <div className="flex justify-between"><span>Paid:</span><strong>₹{existingPatient.Amount_Paid}</strong></div>

            {existingPatient.Prescription_Notes && (
              <div className="bg-blue-50 border border-blue-200 p-3 rounded-xl text-xs text-blue-950 mt-2">
                <strong>🩺 Doctor Rx / Lab Report:</strong> {existingPatient.Prescription_Notes}
              </div>
            )}
            {existingPatient.Document_URL && (
              <a
                href={existingPatient.Document_URL}
                target="_blank"
                rel="noreferrer"
                className="block text-center py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl mt-2"
              >
                📄 View / Download Attached Prescription or Report
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminView({ apiUrl, adminUnlocked, setAdminUnlocked, allBookings = [], fetchAdminBookings }) {
  const [pinInput, setPinInput] = useState("");
  const [adminError, setAdminError] = useState("");
  const [adminFilter, setAdminFilter] = useState("ALL");
  const [adminSearch, setAdminSearch] = useState("");

  const handleUnlockAdmin = (e) => {
    e.preventDefault();
    if (pinInput === ADMIN_PIN) {
      setAdminUnlocked(true);
      setAdminError("");
      fetchAdminBookings();
    } else {
      setAdminError("Incorrect Reception PIN. (Hint: 1234)");
    }
  };

  if (!adminUnlocked) {
    return (
      <div className="max-w-sm mx-auto py-8 text-center space-y-4 animate-pop-in">
        <div className="w-16 h-16 bg-gray-900 text-white rounded-3xl flex items-center justify-center mx-auto shadow-lg">
          <Lock size={28} />
        </div>
        <h2 className="text-xl font-extrabold text-gray-900">Reception Admin Login</h2>
        <form onSubmit={handleUnlockAdmin} className="space-y-3">
          <input
            required
            type="password"
            maxLength={4}
            placeholder="PIN (1234)"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ""))}
            className="w-full p-3.5 border rounded-2xl text-center text-xl tracking-[0.4em] font-extrabold"
          />
          {adminError && <p className="text-xs text-red-600">{adminError}</p>}
          <button
            type="submit"
            className="w-full py-3.5 bg-gray-900 hover:bg-gray-800 active:scale-95 transition text-white font-extrabold rounded-2xl shadow"
          >
            Unlock Dashboard
          </button>
        </form>
      </div>
    );
  }

  const filteredBookings = allBookings.filter((b) => {
    const matchesType = adminFilter === "ALL" || b.OP_Type === adminFilter;
    const q = adminSearch.toLowerCase();
    return (
      matchesType &&
      (!q ||
        String(b.Patient_ID).toLowerCase().includes(q) ||
        String(b.Patient_Name).toLowerCase().includes(q) ||
        String(b.Mobile).includes(q))
    );
  });

  const totalRevenue = allBookings.reduce((sum, b) => sum + (Number(b.Amount_Paid) || 0), 0);
  const vipCount = allBookings.filter((b) => b.OP_Type === "VIP OP").length;

  return (
    <div className="space-y-4 animate-slide-up">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-extrabold text-gray-900">Master Records (Excel Synced)</h2>
        <a
          href={`${apiUrl}/download-excel`}
          className="bg-green-600 hover:bg-green-700 active:scale-95 transition text-white text-xs font-extrabold px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow"
        >
          <FileSpreadsheet size={16} /> Download Excel
        </a>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        <div className="bg-orange-50 p-3.5 rounded-2xl border border-orange-100">
          <p className="text-[11px] font-bold text-gray-500">Total</p>
          <p className="text-2xl font-extrabold text-orange-600">{allBookings.length}</p>
        </div>
        <div className="bg-amber-50 p-3.5 rounded-2xl border border-amber-100">
          <p className="text-[11px] font-bold text-gray-500">VIP OPs</p>
          <p className="text-2xl font-extrabold text-amber-700">{vipCount}</p>
        </div>
        <div className="bg-green-50 p-3.5 rounded-2xl border border-green-100">
          <p className="text-[11px] font-bold text-gray-500">Revenue</p>
          <p className="text-2xl font-extrabold text-green-700">₹{totalRevenue}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {["ALL", "VIP OP", "Normal OP", "Pharmacy", "Lab Test"].map((t) => (
          <button
            key={t}
            onClick={() => setAdminFilter(t)}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition ${
              adminFilter === t ? "bg-gray-900 text-white shadow" : "bg-gray-100 text-gray-600"
            }`}
          >
            {t}
          </button>
        ))}
        <input
          placeholder="Search..."
          value={adminSearch}
          onChange={(e) => setAdminSearch(e.target.value)}
          className="flex-1 p-2 border rounded-xl text-xs"
        />
      </div>

      <div className="border rounded-2xl overflow-x-auto shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="bg-gray-900 text-white">
            <tr>
              <th className="p-2.5">ID</th>
              <th className="p-2.5">Patient</th>
              <th className="p-2.5">Details</th>
              <th className="p-2.5">Status</th>
              <th className="p-2.5">Paid</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredBookings.map((b, i) => (
              <tr key={i} className="hover:bg-gray-50">
                <td className="p-2.5 font-extrabold text-orange-600">{b.Patient_ID}</td>
                <td className="p-2.5 font-semibold">
                  {b.Patient_Name}
                  <br />
                  <span className="text-gray-400 font-normal">{b.Mobile}</span>
                </td>
                <td className="p-2.5">{b.Problem}</td>
                <td className="p-2.5 font-bold text-gray-700">{b.Order_Status || "PLACED"}</td>
                <td className="p-2.5 font-extrabold text-green-700">₹{b.Amount_Paid}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
