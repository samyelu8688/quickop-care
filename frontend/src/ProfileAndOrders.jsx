import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  User, Phone, Mail, MapPin, BadgeCheck, History, ShoppingBag,
  Stethoscope, Pill, FlaskConical, Save, CheckCircle2, ArrowRight
} from "lucide-react";

export function ProfileView({
  apiUrl,
  userMobile,
  areaName,
  cartCount,
  onOpenCart,
  onSelectOrder,
  onLogout
}) {
  const storageKey = `quickop_profile_${userMobile}`;
  const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");

  const [profile, setProfile] = useState({
    name: saved.name || "",
    mobile: userMobile,
    email: saved.email || "",
    address: saved.address || areaName || "Kakinada",
    patientId: saved.patientId || ""
  });

  const [savedBanner, setSavedBanner] = useState(false);
  const [historyTab, setHistoryTab] = useState("ALL"); // ALL | OP | PHARMACY | LABS
  const [userHistory, setUserHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  useEffect(() => {
    setLoadingHistory(true);
    axios
      .get(`${apiUrl}/all-bookings`)
      .then((res) => {
        const all = res.data || [];
        // Filter records matching user's mobile number
        const mine = all.filter((b) => String(b.Mobile).includes(userMobile));
        setUserHistory(mine);

        // Auto-fill latest Patient ID & Name if not already saved
        if (mine.length > 0) {
          setProfile((prev) => ({
            ...prev,
            patientId: prev.patientId || mine[0].Patient_ID,
            name: prev.name || mine[0].Patient_Name,
            address: prev.address || mine[0].Place
          }));
        }
      })
      .catch(() => setUserHistory([]))
      .finally(() => setLoadingHistory(false));
  }, [apiUrl, userMobile]);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    localStorage.setItem(storageKey, JSON.stringify(profile));
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2500);
  };

  const filteredHistory = userHistory.filter((item) => {
    if (historyTab === "ALL") return true;
    if (historyTab === "OP") return item.OP_Type === "VIP OP" || item.OP_Type === "Normal OP";
    if (historyTab === "PHARMACY") return item.OP_Type === "Pharmacy";
    if (historyTab === "LABS") return item.OP_Type === "Lab Test";
    return true;
  });

  return (
    <div className="space-y-4 animate-slide-up">
      {/* Top Profile Hero Card */}
      <div className="bg-gradient-to-r from-gray-900 to-slate-800 text-white p-4 rounded-3xl shadow-lg flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-orange-500 text-white font-extrabold text-xl flex items-center justify-center shadow">
            {(profile.name || "U").charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="font-extrabold text-base">{profile.name || "QuickOP Member"}</h2>
            <p className="text-xs text-gray-300">+91 {userMobile}</p>
            {profile.patientId && (
              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full mt-1">
                <BadgeCheck size={11} /> ID: {profile.patientId}
              </span>
            )}
          </div>
        </div>
        <button
          onClick={onOpenCart}
          className="bg-emerald-600 hover:bg-emerald-500 active:scale-95 transition px-3 py-2 rounded-2xl text-xs font-extrabold flex items-center gap-1.5 shadow"
        >
          <ShoppingBag size={14} /> Cart ({cartCount})
        </button>
      </div>

      {/* Editable Account Details Form */}
      <form onSubmit={handleSaveProfile} className="border border-gray-100 bg-white p-4 rounded-3xl shadow-sm space-y-3">
        <div className="flex justify-between items-center">
          <h3 className="font-extrabold text-sm text-gray-900 flex items-center gap-1.5">
            <User size={16} className="text-orange-600" /> Account & Patient Details
          </h3>
          {savedBanner && (
            <span className="text-xs font-bold text-green-600 flex items-center gap-1">
              <CheckCircle2 size={14} /> Saved!
            </span>
          )}
        </div>

        <div className="space-y-2.5 text-sm">
          <div className="flex items-center border rounded-xl px-3 py-2 bg-gray-50">
            <User size={15} className="text-gray-400 mr-2" />
            <input
              required
              placeholder="Full Name"
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="bg-transparent flex-1 focus:outline-none font-semibold"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="flex items-center border rounded-xl px-3 py-2 bg-gray-100 text-gray-600">
              <Phone size={15} className="text-gray-400 mr-2" />
              <input disabled value={`+91 ${profile.mobile}`} className="bg-transparent w-full text-xs font-bold" />
            </div>
            <div className="flex items-center border rounded-xl px-3 py-2 bg-gray-50">
              <BadgeCheck size={15} className="text-orange-500 mr-1.5 shrink-0" />
              <input
                placeholder="Patient ID (OP-...)"
                value={profile.patientId}
                onChange={(e) => setProfile({ ...profile, patientId: e.target.value })}
                className="bg-transparent w-full text-xs font-bold uppercase focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center border rounded-xl px-3 py-2 bg-gray-50">
            <Mail size={15} className="text-gray-400 mr-2" />
            <input
              type="email"
              placeholder="Email Address (for digital prescriptions & reports)"
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              className="bg-transparent flex-1 text-xs focus:outline-none"
            />
          </div>

          <div className="flex items-start border rounded-xl px-3 py-2 bg-gray-50">
            <MapPin size={15} className="text-gray-400 mr-2 mt-0.5 shrink-0" />
            <textarea
              rows="2"
              placeholder="Saved Delivery & Home Sample Address..."
              value={profile.address}
              onChange={(e) => setProfile({ ...profile, address: e.target.value })}
              className="bg-transparent flex-1 text-xs focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-2.5 bg-orange-600 hover:bg-orange-700 active:scale-95 transition text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow"
        >
          <Save size={14} /> Save Profile Details
        </button>
      </form>

      {/* User OP & Pharmacy Order History */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-sm text-gray-900 flex items-center gap-1.5">
            <History size={16} className="text-orange-600" /> My OP & Pharmacy History ({userHistory.length})
          </h3>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-1.5 bg-gray-100 p-1 rounded-xl text-xs font-extrabold">
          {[
            { id: "ALL", label: "All" },
            { id: "OP", label: "Hospital OP" },
            { id: "PHARMACY", label: "Pharmacy" },
            { id: "LABS", label: "Lab Tests" }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setHistoryTab(tab.id)}
              className={`flex-1 py-1.5 rounded-lg transition ${
                historyTab === tab.id ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loadingHistory ? (
          <p className="text-xs text-gray-400 text-center py-6">Loading your health & order history...</p>
        ) : filteredHistory.length === 0 ? (
          <div className="border border-dashed rounded-2xl p-6 text-center space-y-2">
            <p className="text-xs text-gray-500">No bookings or orders found under +91 {userMobile} yet.</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredHistory.map((item, idx) => {
              const isPharm = item.OP_Type === "Pharmacy";
              const isLab = item.OP_Type === "Lab Test";
              return (
                <div
                  key={idx}
                  onClick={() => onSelectOrder && onSelectOrder(item)}
                  className="border border-gray-100 bg-white p-3.5 rounded-2xl shadow-sm hover:shadow-md transition cursor-pointer"
                >
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-8 h-8 rounded-xl flex items-center justify-center text-white shrink-0 ${
                          isPharm ? "bg-emerald-600" : isLab ? "bg-indigo-600" : "bg-orange-600"
                        }`}
                      >
                        {isPharm ? <Pill size={15} /> : isLab ? <FlaskConical size={15} /> : <Stethoscope size={15} />}
                      </div>
                      <div>
                        <p className="font-extrabold text-xs text-gray-900">{item.Hospital}</p>
                        <p className="text-[11px] text-gray-500">
                          {item.Date} • {item.Slot}
                        </p>
                        {item.Prescription_Notes && (
  <p className="text-xs text-blue-900 mt-1.5 bg-blue-50 border border-blue-100 p-2 rounded-xl">
    <strong>🩺 Digital Rx / Report:</strong> {item.Prescription_Notes}
  </p>
)}
{item.Document_URL && (
  <a
    href={item.Document_URL}
    target="_blank"
    rel="noreferrer"
    onClick={(e) => e.stopPropagation()}
    className="inline-block mt-1.5 text-[11px] font-extrabold text-blue-700 underline"
  >
    📄 Open Attached Rx / Lab Report
  </a>
)}

                      </div>
                    </div>
                    <span className="font-extrabold text-xs text-green-700">₹{item.Amount_Paid}</span>
                  </div>

                  <p className="text-xs text-gray-700 mt-2 bg-gray-50 p-2 rounded-xl">{item.Problem}</p>

                  <div className="flex justify-between items-center mt-2 pt-2 border-t border-gray-100 text-[11px]">
                    <span className="font-extrabold text-orange-600">ID: {item.Patient_ID}</span>
                    <span className="font-bold text-gray-600 flex items-center gap-0.5">
                      {item.OP_Type} <ArrowRight size={11} />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <button
        onClick={onLogout}
        className="w-full py-3 border border-red-200 text-red-600 font-extrabold text-xs rounded-2xl hover:bg-red-50 transition"
      >
        Logout from +91 {userMobile}
      </button>
    </div>
  );
}
