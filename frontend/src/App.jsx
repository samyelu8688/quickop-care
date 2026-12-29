import React, { useState, useEffect } from "react";
import axios from "axios";
import { auth } from "./firebase";
import { RecaptchaVerifier, signInWithPhoneNumber, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { MEDICINES, LAB_TESTS, LAB_SLOTS, QUICK_FILTERS, DEFAULT_HOSPITALS } from "./data";
import BottomNav from "./BottomNav";
import { PaymentView, SuccessView } from "./PaymentAndSuccess";
import { TrackView, AdminView } from "./TrackAndAdmin";
import { HospitalOptionsView, PatientFormView, DoctorSlotView } from "./OpBookingViews";
import { ProfileView } from "./ProfileAndOrders";
import { HospitalPartnerPortal, DeliveryRiderPortal } from "./PartnerAndRider";
import HeroShowcase from "./HeroShowcase";
import Card3D from "./Card3D";
import {
  Search, MapPin, Star, ArrowLeft, Phone, ShieldCheck, LogOut,
  Navigation, LayoutDashboard, ExternalLink, Plus, Minus, ShoppingBag,
  Sparkles, HeartPulse
} from "lucide-react";

const RENDER_HOST = ["quickop-care", "onrender", "com"].join(".");
const API_URL = `https://${RENDER_HOST}/api`;

export default function App() {
  const [userMobile, setUserMobile] = useState(localStorage.getItem("quickop_mobile") || "");
  const [loginPhone, setLoginPhone] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState("");
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [authError, setAuthError] = useState("");

  const [coords, setCoords] = useState(null);
  const [areaName, setAreaName] = useState("Kakinada");
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");

  const [serviceTab, setServiceTab] = useState("OP");
  const [step, setStep] = useState(localStorage.getItem("quickop_mobile") ? "LOCATION" : "LOGIN");

  const [search, setSearch] = useState("");
  const [showMap, setShowMap] = useState(true);
  const [hospitals, setHospitals] = useState(DEFAULT_HOSPITALS);
  const [hospitalCount, setHospitalCount] = useState(DEFAULT_HOSPITALS.length);
  const [loadingHospitals, setLoadingHospitals] = useState(false);
  const [selectedHospital, setSelectedHospital] = useState(null);

  const savedProfile = JSON.parse(localStorage.getItem(`quickop_profile_${userMobile}`) || "{}");

  const [form, setForm] = useState({
    patient_name: savedProfile.name || "", age: "", place: savedProfile.address || "",
    mobile: localStorage.getItem("quickop_mobile") || "", problem: ""
  });
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [slot, setSlot] = useState("10:00 AM");
  const [opType, setOpType] = useState("Normal OP");

  const [medSearch, setMedSearch] = useState("");
  const [cart, setCart] = useState({});
  const [deliveryAddress, setDeliveryAddress] = useState(savedProfile.address || "Kakinada");
  const [rxPhoto, setRxPhoto] = useState("");

  const [labSearch, setLabSearch] = useState("");
  const [selectedTest, setSelectedTest] = useState(null);
  const [labPatientName, setLabPatientName] = useState(savedProfile.name || "");
  const [labPatientAge, setLabPatientAge] = useState("");
  const [labAddress, setLabAddress] = useState(savedProfile.address || "Kakinada");
  const [labDate, setLabDate] = useState(new Date().toISOString().split("T")[0]);
  const [labSlot, setLabSlot] = useState("08:00 AM");

  const [checkoutContext, setCheckoutContext] = useState(null);
  const [bookingResult, setBookingResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [allBookings, setAllBookings] = useState([]);

  const gmapsBase = "https://" + "google.com";
  const mapSearchTerm = search.trim() ? `${search.trim()} hospital in ${areaName}` : `hospitals in ${areaName}`;
  const gmapsEmbedUrl = gmapsBase + "/maps?q=" + encodeURIComponent(mapSearchTerm) + "&t=&z=13&ie=UTF8&iwloc=&output=embed";
  const gmapsSearchLink = gmapsBase + "/maps/search/?api=1&query=" + encodeURIComponent(mapSearchTerm);

  const openInGoogleMaps = (hospitalName, e) => {
    if (e) e.stopPropagation();
    const query = encodeURIComponent(`${hospitalName}, ${areaName}`);
    const url = coords
      ? gmapsBase + `/maps/dir/?api=1&origin=${coords.lat},${coords.lon}&destination=${query}`
      : gmapsBase + `/maps/search/?api=1&query=${query}`;
    window.open(url, "_blank");
  };

  const requestUserLocation = () => {
    setLocating(true);
    setLocationError("");
    if (!navigator.geolocation) {
      setLocationError("GPS not supported on this browser.");
      setLocating(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        setCoords({ lat, lon });
        try {
          const geoUrl = "https://" + "nominatim.openstreetmap.org/reverse?format=json&lat=" + lat + "&lon=" + lon;
          const geoRes = await axios.get(geoUrl);
          const addr = geoRes.data.address || {};
          const city = addr.city || addr.town || addr.suburb || addr.state_district || "Kakinada";
          setAreaName(city);
          setForm((prev) => ({ ...prev, place: prev.place || city }));
          setDeliveryAddress((prev) => prev || city);
          setLabAddress((prev) => prev || city);
        } catch {
          setAreaName("Kakinada");
        }
        setLocating(false);
        setStep("HOME");
      },
      () => {
        setLocationError("Location permission denied. Continuing with Kakinada area.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  useEffect(() => {
    if (step === "HOME" && serviceTab === "OP" && userMobile) {
      const q = search.trim().toLowerCase();
      const localFiltered = q
        ? DEFAULT_HOSPITALS.filter(
            (h) =>
              h.name.toLowerCase().includes(q) ||
              h.location.toLowerCase().includes(q) ||
              h.specialties.some((s) => s.toLowerCase().includes(q))
          )
        : DEFAULT_HOSPITALS;

      setHospitals(localFiltered);
      setHospitalCount(localFiltered.length);

      const params = new URLSearchParams({ search, area: areaName });
      if (coords) {
        params.append("lat", coords.lat);
        params.append("lon", coords.lon);
      }
      axios
        .get(`${API_URL}/nearby-hospitals?${params.toString()}`)
        .then((res) => {
          const list = res.data.hospitals || [];
          if (list.length > 0) {
            setHospitals(list);
            setHospitalCount(res.data.total_count ?? list.length);
          }
        })
        .catch(() => {})
        .finally(() => setLoadingHospitals(false));
    }
  }, [step, serviceTab, search, coords, areaName, userMobile]);

  const fetchAdminBookings = async () => {
    try {
      const res = await axios.get(`${API_URL}/all-bookings`);
      setAllBookings(res.data);
    } catch {
      setAllBookings([]);
    }
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setAuthError("");
    if (loginPhone.length !== 10) {
      setAuthError("Please enter a valid 10-digit mobile number.");
      return;
    }
    setSendingOtp(true);
    try {
      if (!window.recaptchaVerifier) {
        window.recaptchaVerifier = new RecaptchaVerifier(auth, "recaptcha-container", { size: "invisible" });
      }
      const confirmation = await signInWithPhoneNumber(auth, `+91${loginPhone}`, window.recaptchaVerifier);
      window.confirmationResult = confirmation;
      setOtpSent(true);
    } catch (err) {
      setAuthError(err.message || "Failed to send SMS OTP.");
      if (window.recaptchaVerifier) {
        window.recaptchaVerifier.clear();
        window.recaptchaVerifier = null;
      }
    }
    setSendingOtp(false);
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setAuthError("");
    setVerifyingOtp(true);
    try {
      await window.confirmationResult.confirm(otpInput);
      localStorage.setItem("quickop_mobile", loginPhone);
      setUserMobile(loginPhone);
      setForm((prev) => ({ ...prev, mobile: loginPhone }));
      setStep("LOCATION");
    } catch {
      setAuthError("Invalid 6-digit OTP. Please try again.");
    }
    setVerifyingOtp(false);
  };

  const handleGoogleLogin = async () => {
    setAuthError("");
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      const identifier = user.phoneNumber || user.email || "GoogleUser";

      localStorage.setItem("quickop_mobile", identifier);
      setUserMobile(identifier);

      const storageKey = `quickop_profile_${identifier}`;
      const existing = JSON.parse(localStorage.getItem(storageKey) || "{}");
      localStorage.setItem(storageKey, JSON.stringify({
        ...existing,
        name: user.displayName || existing.name || "",
        email: user.email || existing.email || ""
      }));

      setForm((prev) => ({
        ...prev,
        patient_name: user.displayName || prev.patient_name,
        mobile: identifier
      }));
      setStep("LOCATION");
    } catch (err) {
      setAuthError(err.message || "Google Sign-In failed.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("quickop_mobile");
    setUserMobile("");
    setLoginPhone("");
    setOtpSent(false);
    setOtpInput("");
    setCoords(null);
    setAdminUnlocked(false);
    setStep("LOGIN");
  };

  const handleFindDoctors = async (e) => {
    e.preventDefault();
    const res = await axios.get(`${API_URL}/doctors/${selectedHospital.id}?problem=${form.problem}`);
    setDoctors(res.data);
    if (res.data.length > 0) setSelectedDoctor(res.data[0]);
    setStep("DOCTOR_SLOT");
  };

  const updateCart = (id, delta) => {
    setCart((prev) => {
      const nextQty = (prev[id] || 0) + delta;
      if (nextQty <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: nextQty };
    });
  };

  const cartItems = MEDICINES.filter((m) => cart[m.id] > 0).map((m) => ({
    ...m, qty: cart[m.id], subtotal: m.price * cart[m.id]
  }));
  const cartTotalCount = cartItems.reduce((s, i) => s + i.qty, 0);
  const pharmacyTotal = cartItems.reduce((sum, item) => sum + item.subtotal, 0);

  const startOpCheckout = () => {
    const amount = selectedDoctor.fee + (opType === "VIP OP" ? 300 : 0);
    setCheckoutContext({
      title: selectedHospital.name,
      subtitle: `${selectedDoctor.name} • ${opType}`,
      timing: `${date} at ${slot}`,
      amount,
      payload: {
        hospital_name: selectedHospital.name, patient_name: form.patient_name,
        age: Number(form.age), place: form.place, mobile: form.mobile,
        problem: form.problem, doctor_name: selectedDoctor.name,
        date, slot, op_type: opType, amount_paid: amount
      }
    });
    setStep("PAYMENT");
  };

  const startPharmacyCheckout = (e) => {
    e.preventDefault();
    const itemsSummary = cartItems.map((i) => `${i.name} x${i.qty}`).join(", ");
    setCheckoutContext({
      title: "QuickOP Instamart Pharmacy",
      subtitle: `${cartItems.length} Medicine(s) • 20-Min Delivery`,
      timing: `Deliver to: ${deliveryAddress || areaName}`,
      amount: pharmacyTotal,
      payload: {
        hospital_name: "QuickOP Pharmacy (Delivery)", patient_name: form.patient_name || `User (${userMobile})`,
        age: Number(form.age) || 30, place: deliveryAddress || areaName, mobile: userMobile,
        problem: `Pharmacy: ${itemsSummary}`, doctor_name: "Pharmacist Verified",
        date: new Date().toISOString().split("T")[0], slot: "Express 20 Mins",
        op_type: "Pharmacy", amount_paid: pharmacyTotal, document_url: rxPhoto
      }
    });
    setStep("PAYMENT");
  };

  const startLabCheckout = (e) => {
    e.preventDefault();
    setCheckoutContext({
      title: "QuickOP Diagnostics & Labs",
      subtitle: selectedTest.name,
      timing: `Home Sample: ${labDate} at ${labSlot}`,
      amount: selectedTest.price,
      payload: {
        hospital_name: "QuickOP Labs (Home Pickup)", patient_name: labPatientName,
        age: Number(labPatientAge) || 30, place: labAddress || areaName, mobile: userMobile,
        problem: `Lab Test: ${selectedTest.name}`, doctor_name: "Lab Technician",
        date: labDate, slot: labSlot, op_type: "Lab Test", amount_paid: selectedTest.price
      }
    });
    setStep("PAYMENT");
  };

  const handlePaymentAndBook = async (methodLabel) => {
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 1400));
    try {
      const prefix = methodLabel === "CARD" ? "CARD" : methodLabel === "NETBANKING" ? "NB" : "UPI";
      const txnId = `${prefix}${new Date().getFullYear()}${Math.floor(100000 + Math.random() * 900000)}`;
      const res = await axios.post(`${API_URL}/book-op`, { ...checkoutContext.payload, payment_id: txnId });
      setBookingResult({ ...res.data, payment_id: txnId, method: methodLabel });

      const storageKey = `quickop_profile_${userMobile}`;
      const existing = JSON.parse(localStorage.getItem(storageKey) || "{}");
      localStorage.setItem(storageKey, JSON.stringify({
        ...existing,
        name: checkoutContext.payload.patient_name || existing.name,
        address: checkoutContext.payload.place || existing.address,
        patientId: res.data.patient_id
      }));

      if (serviceTab === "PHARMACY") {
        setCart({});
        setRxPhoto("");
      }
      setStep("SUCCESS");
    } catch {
      alert("Error saving booking. Please check your connection!");
    }
    setLoading(false);
  };

  const headerTheme =
    serviceTab === "PHARMACY" || step === "PHARMACY_CART" || step === "RIDER"
      ? "from-emerald-600 to-teal-600"
      : serviceTab === "LABS"
      ? "from-indigo-600 to-violet-600"
      : step === "PROFILE" || step === "PARTNER"
      ? "from-gray-900 to-slate-800"
      : "from-orange-600 to-amber-600";

  return (
    <div className="min-h-screen bg-slate-100 flex justify-center font-sans">
      <div className={`w-full ${step === "ADMIN" ? "max-w-3xl" : "max-w-md"} bg-white min-h-screen shadow-2xl flex flex-col transition-all duration-300`}>
        
        {/* LOGIN */}
        {step === "LOGIN" && (
          <div className="flex-1 flex flex-col justify-between p-6 bg-gradient-to-br from-orange-600 via-orange-500 to-amber-500 text-white">
            <div className="mt-10 animate-slide-up">
              <div className="w-20 h-20 bg-white text-orange-600 rounded-3xl flex items-center justify-center shadow-2xl animate-float-3d border-4 border-orange-200">
                <HeartPulse size={40} strokeWidth={2.5} />
              </div>
              <h1 className="text-4xl font-extrabold mt-6 tracking-tight">QuickOP Care</h1>
              <p className="text-orange-100 text-sm mt-2 leading-relaxed">
                Instant Hospital OP, 20-Min Pharmacy & Home Lab Tests in one app.
              </p>
            </div>

            <div className="bg-white text-gray-900 p-6 rounded-3xl shadow-2xl space-y-4 animate-pop-in">
              <h2 className="font-extrabold text-lg">{otpSent ? "Verify 6-Digit SMS OTP" : "Login or Sign Up"}</h2>
              {!otpSent ? (
                <form onSubmit={handleSendOtp} className="space-y-3">
                  <div className="flex items-center border-2 border-gray-200 focus-within:border-orange-500 rounded-2xl px-3.5 py-3 bg-gray-50">
                    <Phone size={18} className="text-orange-500 mr-2" />
                    <span className="text-sm font-extrabold text-gray-700 mr-2">+91</span>
                    <input required type="tel" maxLength={10} placeholder="Enter 10-digit mobile" value={loginPhone} onChange={(e) => setLoginPhone(e.target.value.replace(/\D/g, ""))} className="bg-transparent flex-1 text-sm focus:outline-none font-bold" />
                  </div>
                  <div id="recaptcha-container"></div>
                  {authError && <p className="text-red-600 text-xs font-medium">{authError}</p>}
                  <button disabled={sendingOtp} type="submit" className="w-full py-3.5 bg-orange-600 hover:bg-orange-700 active:scale-95 transition-all text-white font-extrabold rounded-2xl shadow-lg">
                    {sendingOtp ? "Sending SMS..." : "Get SMS OTP →"}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-3">
                  <p className="text-xs text-gray-500">Sent to <strong>+91 {loginPhone}</strong> <button type="button" onClick={() => setOtpSent(false)} className="text-orange-600 font-bold underline ml-1">Change</button></p>
                  <div className="flex items-center border-2 border-orange-400 rounded-2xl px-3.5 py-3 bg-orange-50/40">
                    <ShieldCheck size={20} className="text-orange-600 mr-2" />
                    <input required type="text" maxLength={6} placeholder="• • • • • •" value={otpInput} onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ""))} className="bg-transparent flex-1 text-lg tracking-[0.35em] font-extrabold focus:outline-none" />
                  </div>
                  {authError && <p className="text-red-600 text-xs font-medium">{authError}</p>}
                  <button disabled={verifyingOtp} type="submit" className="w-full py-3.5 bg-orange-600 hover:bg-orange-700 active:scale-95 transition-all text-white font-extrabold rounded-2xl shadow-lg">
                    {verifyingOtp ? "Verifying..." : "Verify & Enter App"}
                  </button>
                </form>
              )}

              <div className="relative flex py-1 items-center">
                <div className="flex-grow border-t border-gray-200"></div>
                <span className="flex-shrink mx-3 text-gray-400 text-xs font-bold uppercase">OR</span>
                <div className="flex-grow border-t border-gray-200"></div>
              </div>

              <button type="button" onClick={handleGoogleLogin} className="w-full py-3 bg-white border-2 border-gray-200 hover:bg-gray-50 active:scale-95 transition-all text-gray-800 font-extrabold text-sm rounded-2xl shadow-sm flex items-center justify-center gap-2.5">
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                  <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                </svg>
                Continue with Google
              </button>
            </div>
          </div>
        )}

        {/* LOCATION */}
        {step === "LOCATION" && (
          <div className="flex-1 flex flex-col justify-center items-center p-6 text-center space-y-6 animate-slide-up">
            <div className="relative">
              <div className="absolute inset-0 bg-orange-400 rounded-full animate-ping opacity-20"></div>
              <div className="w-24 h-24 bg-gradient-to-tr from-orange-500 to-amber-400 text-white rounded-full flex items-center justify-center shadow-xl relative animate-float-3d">
                <Navigation size={42} />
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-extrabold text-gray-900">Set Your Delivery & Care Location</h2>
              <p className="text-sm text-gray-500 mt-2">Allow GPS access to find nearby hospitals on Google Maps, 20-min pharmacy & home lab pickup.</p>
            </div>
            {locationError && <p className="text-xs text-red-600 bg-red-50 p-3 rounded-2xl">{locationError}</p>}
            <div className="w-full space-y-3">
              <button onClick={requestUserLocation} disabled={locating} className="w-full py-4 bg-orange-600 hover:bg-orange-700 active:scale-95 transition-all text-white font-extrabold rounded-2xl shadow-lg flex items-center justify-center gap-2">
                <MapPin size={18} /> {locating ? "Pinpointing Your GPS..." : "Allow Location Access"}
              </button>
              <button onClick={() => { setAreaName("Kakinada"); setStep("HOME"); }} className="w-full py-3 text-sm font-bold text-gray-500 hover:text-gray-900">
                Skip for now (Use Kakinada)
              </button>
            </div>
          </div>
        )}

        {/* MAIN APP */}
        {step !== "LOGIN" && step !== "LOCATION" && (
          <>
            <div className={`bg-gradient-to-r ${headerTheme} text-white p-4 sticky top-0 z-20 shadow-lg transition-all duration-500`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {step !== "HOME" && (
                    <button onClick={() => setStep("HOME")} className="p-1.5 bg-white/20 hover:bg-white/30 active:scale-90 rounded-full">
                      <ArrowLeft size={18} />
                    </button>
                  )}
                  <div>
                    <h1 className="font-extrabold text-base flex items-center gap-1.5">
                      QuickOP Care <span className="text-[9px] bg-white/20 px-1.5 py-0.5 rounded-full font-bold">LIVE</span>
                    </h1>
                    <button onClick={() => setStep("LOCATION")} className="text-[11px] text-white/90 flex items-center gap-1 hover:underline">
                      <MapPin size={11} /> {areaName}
                    </button>
                  </div>
                </div>

                {/* 3-Sided Marketplace Role Switcher */}
                <div className="flex items-center gap-1">
                  <button onClick={() => { setStep("PARTNER"); fetchAdminBookings(); }} className="text-[10px] bg-white/20 hover:bg-white/30 text-white font-extrabold px-2 py-1.5 rounded-xl">
                    🏥 Partner
                  </button>
                  <button onClick={() => { setStep("RIDER"); fetchAdminBookings(); }} className="text-[10px] bg-white/20 hover:bg-white/30 text-white font-extrabold px-2 py-1.5 rounded-xl">
                    🛵 Rider
                  </button>
                  <button onClick={() => { setStep("ADMIN"); if (adminUnlocked) fetchAdminBookings(); }} className="text-[10px] bg-gray-900/90 hover:bg-gray-900 text-white font-bold px-2 py-1.5 rounded-xl flex items-center gap-1">
                    <LayoutDashboard size={12} /> Admin
                  </button>
                  <button onClick={handleLogout} title="Logout" className="p-1.5 bg-white/20 hover:bg-white/30 rounded-xl">
                    <LogOut size={14} />
                  </button>
                </div>
              </div>

              {step === "HOME" && (
                <div className="mt-3 relative">
                  <Search className="absolute left-3.5 top-3 text-gray-400" size={17} />
                  <input
                    type="text"
                    placeholder={serviceTab === "PHARMACY" ? "Search Dolo, Vitamin C, pain gel..." : serviceTab === "LABS" ? "Search blood test, thyroid, full body..." : "Search hospital type (Cardio, Ortho, Eye)..."}
                    value={serviceTab === "PHARMACY" ? medSearch : serviceTab === "LABS" ? labSearch : search}
                    onChange={(e) => serviceTab === "PHARMACY" ? setMedSearch(e.target.value) : serviceTab === "LABS" ? setLabSearch(e.target.value) : setSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl text-gray-800 text-sm font-medium focus:outline-none"
                  />
                </div>
              )}
            </div>

            <div className="p-4 flex-1 overflow-y-auto pb-24">
              {step === "HOME" && (
                <HeroShowcase
                  serviceTab={serviceTab}
                  setServiceTab={setServiceTab}
                  onTrackClick={() => setStep("EXISTING")}
                />
              )}

              {/* HOSPITAL OP TAB */}
              {step === "HOME" && serviceTab === "OP" && (
                <div className="space-y-3.5 animate-slide-up perspective-1000">
                  <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                    {QUICK_FILTERS.map((tag) => {
                      const active = (tag === "All" && !search) || search.toLowerCase() === tag.toLowerCase();
                      return (
                        <button key={tag} onClick={() => setSearch(tag === "All" ? "" : tag)} className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border transition-all active:scale-95 ${active ? "bg-orange-600 text-white border-orange-600 shadow-sm" : "bg-white text-gray-700 hover:bg-orange-50"}`}>{tag}</button>
                      );
                    })}
                  </div>

                  <div className="border border-gray-200 rounded-2xl overflow-hidden shadow-sm bg-white">
                    <div className="bg-gray-900 text-white px-3.5 py-2.5 flex justify-between items-center text-xs">
                      <span className="font-bold flex items-center gap-1.5 truncate"><MapPin size={14} className="text-orange-400 shrink-0" /> {search.trim() ? `${search} in ${areaName}` : `Live Map: ${areaName}`}</span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button onClick={() => setShowMap(!showMap)} className="text-[11px] bg-gray-700 px-2.5 py-1 rounded-lg font-semibold">{showMap ? "Hide" : "Show"}</button>
                        <a href={gmapsSearchLink} target="_blank" rel="noreferrer" className="text-[11px] bg-orange-600 px-2.5 py-1 rounded-lg font-bold flex items-center gap-1">Maps <ExternalLink size={10} /></a>
                      </div>
                    </div>
                    {showMap && <iframe title="Google Maps" src={gmapsEmbedUrl} className="w-full h-44 border-0" loading="lazy"></iframe>}
                  </div>

                  <div className="bg-orange-50 border border-orange-100 px-3.5 py-2.5 rounded-2xl flex justify-between items-center">
                    <h2 className="font-extrabold text-gray-900 text-sm">Hospitals in {areaName}</h2>
                    <span className="bg-orange-600 text-white text-xs font-extrabold px-3 py-1 rounded-full shadow-sm">{hospitalCount} Available</span>
                  </div>

                  {loadingHospitals ? (
                    <div className="space-y-3">
                      {[1, 2, 3].map((n) => (
                        <div key={n} className="p-4 border rounded-2xl bg-gray-50 animate-pulse space-y-2">
                          <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                          <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    hospitals.map((h) => (
                      <Card3D
                        key={h.id}
                        maxTilt={7}
                        onClick={() => { setSelectedHospital(h); setStep("OPTIONS"); }}
                        className="p-4 border border-gray-100 rounded-2xl shadow-sm hover:shadow-xl hover:border-orange-300 cursor-pointer bg-white group"
                      >
                        <div className="flex justify-between items-start gap-2 preserve-3d">
                          <h3 className="font-extrabold text-gray-900 group-hover:text-orange-600 transition-colors translate-z-10">
                            {h.name}
                          </h3>
                          <span className="bg-green-600 text-white text-xs font-extrabold px-2 py-0.5 rounded-lg flex items-center gap-1 shrink-0 shadow-sm translate-z-10">
                            <Star size={11} fill="white" /> {h.rating}
                          </span>
                        </div>
                        <div className="flex justify-between items-center mt-1.5">
                          <p className="text-xs text-gray-500">
                            {h.location} • <strong className="text-gray-700">{h.distance}</strong>
                          </p>
                          <button
                            type="button"
                            onClick={(e) => openInGoogleMaps(h.name, e)}
                            className="text-[11px] font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 px-2.5 py-1 rounded-lg flex items-center gap-1"
                          >
                            <MapPin size={11} /> Directions
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-1.5 mt-2.5">
                          {h.specialties.map((s) => (
                            <span key={s} className="text-[10px] bg-orange-50 text-orange-700 px-2.5 py-0.5 rounded-full font-bold">
                              {s}
                            </span>
                          ))}
                        </div>
                      </Card3D>
                    ))
                  )}
                </div>
              )}

              {/* PHARMACY TAB */}
              {step === "HOME" && serviceTab === "PHARMACY" && (
                <div className="space-y-3.5 animate-slide-up perspective-1000">
                  <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white p-3.5 rounded-2xl shadow-sm flex justify-between items-center">
                    <div>
                      <p className="text-xs font-extrabold flex items-center gap-1"><Sparkles size={14} /> QuickOP Instamart Pharmacy</p>
                      <p className="text-[11px] text-emerald-100 mt-0.5">100% Genuine Medicines • 20-Min Doorstep Delivery</p>
                    </div>
                    <button onClick={() => setStep("EXISTING")} className="bg-white text-emerald-800 text-[10px] font-extrabold px-2.5 py-1.5 rounded-xl shadow">
                      Live Track
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    {MEDICINES.filter((m) => !medSearch || m.name.toLowerCase().includes(medSearch.toLowerCase()) || m.category.toLowerCase().includes(medSearch.toLowerCase())).map((med) => {
                      const qty = cart[med.id] || 0;
                      return (
                        <Card3D
                          key={med.id}
                          maxTilt={10}
                          className="border border-gray-100 rounded-2xl p-3 flex flex-col justify-between bg-white shadow-sm hover:shadow-xl hover:border-emerald-300"
                        >
                          <div className="preserve-3d">
                            <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">
                              {med.category}
                            </span>
                            <h3 className="font-extrabold text-xs text-gray-900 mt-1.5 leading-snug translate-z-10">
                              {med.name}
                            </h3>
                            <p className="text-[10px] text-gray-500 mt-0.5">{med.desc}</p>
                          </div>
                          <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-100">
                            <span className="font-extrabold text-sm text-gray-900">₹{med.price}</span>
                            {qty === 0 ? (
                              <button
                                onClick={() => updateCart(med.id, 1)}
                                className="px-3.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-600 hover:bg-emerald-600 hover:text-white active:scale-90 transition-all font-extrabold text-xs rounded-xl"
                              >
                                ADD
                              </button>
                            ) : (
                              <div className="flex items-center gap-2 bg-emerald-600 text-white px-2.5 py-1 rounded-xl text-xs font-extrabold shadow-sm">
                                <button onClick={() => updateCart(med.id, -1)} className="active:scale-75"><Minus size={12} /></button>
                                <span>{qty}</span>
                                <button onClick={() => updateCart(med.id, 1)} className="active:scale-75"><Plus size={12} /></button>
                              </div>
                            )}
                          </div>
                        </Card3D>
                      );
                    })}
                  </div>

                  {cartItems.length > 0 && (
                    <div className="sticky bottom-16 bg-emerald-700 text-white p-3.5 rounded-2xl shadow-xl flex items-center justify-between animate-pop-in">
                      <div>
                        <p className="text-xs font-extrabold">{cartTotalCount} Item(s) • ₹{pharmacyTotal}</p>
                        <p className="text-[10px] text-emerald-100">Express delivery to {areaName}</p>
                      </div>
                      <button onClick={() => setStep("PHARMACY_CART")} className="bg-white text-emerald-800 active:scale-95 transition-all font-extrabold text-xs px-4 py-2 rounded-xl flex items-center gap-1 shadow"><ShoppingBag size={14} /> View Cart →</button>
                    </div>
                  )}
                </div>
              )}

              {/* DEDICATED PHARMACY CART + PRESCRIPTION UPLOAD */}
              {step === "PHARMACY_CART" && (
                <div className="space-y-4 animate-slide-up">
                  <div className="flex justify-between items-center">
                    <h2 className="font-extrabold text-lg text-gray-900">Your Pharmacy Cart</h2>
                    <button onClick={() => setStep("EXISTING")} className="text-xs font-extrabold text-emerald-700 underline">
                      Track Active Order →
                    </button>
                  </div>

                  {cartItems.length === 0 ? (
                    <div className="border-2 border-dashed rounded-3xl p-8 text-center space-y-3">
                      <ShoppingBag size={36} className="mx-auto text-gray-300" />
                      <p className="text-sm font-bold text-gray-600">Your medicine cart is empty</p>
                      <button onClick={() => { setServiceTab("PHARMACY"); setStep("HOME"); }} className="px-5 py-2.5 bg-emerald-600 text-white font-extrabold text-xs rounded-xl shadow">
                        Browse Medicines
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={startPharmacyCheckout} className="space-y-4">
                      <div className="border rounded-2xl divide-y bg-white shadow-sm">
                        {cartItems.map((item) => (
                          <div key={item.id} className="p-3.5 flex justify-between items-center">
                            <div>
                              <p className="font-bold text-sm text-gray-900">{item.name}</p>
                              <p className="text-xs text-gray-500">₹{item.price} each</p>
                            </div>
                            <div className="flex items-center gap-3">
                              <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-600 text-emerald-700 px-2.5 py-1 rounded-xl text-xs font-extrabold">
                                <button type="button" onClick={() => updateCart(item.id, -1)}><Minus size={12} /></button>
                                <span>{item.qty}</span>
                                <button type="button" onClick={() => updateCart(item.id, 1)}><Plus size={12} /></button>
                              </div>
                              <span className="font-extrabold text-sm text-emerald-700 w-12 text-right">₹{item.subtotal}</span>
                            </div>
                          </div>
                        ))}
                      </div>

                      <input required placeholder="Receiver Full Name" value={form.patient_name} onChange={(e) => setForm({ ...form, patient_name: e.target.value })} className="w-full p-3.5 border rounded-2xl text-sm" />
                      <textarea required rows="2" placeholder="Delivery Address..." value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} className="w-full p-3.5 border rounded-2xl text-sm" />

                      <label className="flex items-center justify-center gap-2 p-3 border-2 border-dashed border-emerald-300 bg-emerald-50/50 text-emerald-800 font-extrabold text-xs rounded-2xl cursor-pointer hover:bg-emerald-100 transition">
                        {rxPhoto ? "✓ Prescription Photo Attached (Tap to Change)" : "📷 Upload Doctor Prescription Photo (Optional)"}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const reader = new FileReader();
                            reader.onload = () => setRxPhoto(reader.result);
                            reader.readAsDataURL(file);
                          }}
                          className="hidden"
                        />
                      </label>

                      <button type="submit" className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 transition-all text-white font-extrabold rounded-2xl shadow-lg">
                        Proceed to Pay ₹{pharmacyTotal}
                      </button>
                    </form>
                  )}
                </div>
              )}

              {/* LAB TESTS TAB */}
              {step === "HOME" && serviceTab === "LABS" && (
                <div className="space-y-3.5 animate-slide-up perspective-1000">
                  <div className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white p-3.5 rounded-2xl shadow-sm">
                    <p className="text-xs font-extrabold">Home Blood Sample Collection</p>
                    <p className="text-[11px] text-indigo-100 mt-0.5">NABL Certified Labs • Same-Day Digital Reports</p>
                  </div>
                  {LAB_TESTS.filter((t) => !labSearch || t.name.toLowerCase().includes(labSearch.toLowerCase())).map((test) => (
                    <Card3D
                      key={test.id}
                      maxTilt={7}
                      className="border border-gray-100 rounded-2xl p-4 bg-white shadow-sm hover:shadow-xl hover:border-indigo-300 flex justify-between items-center gap-3"
                    >
                      <div className="preserve-3d">
                        <span className="text-[10px] font-extrabold bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-full">
                          {test.tag}
                        </span>
                        <h3 className="font-extrabold text-sm text-gray-900 mt-1.5 translate-z-10">{test.name}</h3>
                        <p className="text-[11px] text-gray-500 mt-0.5">Report in {test.reportTime} • {test.prep}</p>
                        <p className="font-extrabold text-base text-indigo-700 mt-1.5">₹{test.price}</p>
                      </div>
                      <button
                        onClick={() => { setSelectedTest(test); setStep("LAB_BOOKING"); }}
                        className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:scale-95 transition-all text-white font-extrabold text-xs rounded-xl shadow shrink-0"
                      >
                        Book Test
                      </button>
                    </Card3D>
                  ))}
                </div>
              )}

              {/* LAB BOOKING */}
              {step === "LAB_BOOKING" && selectedTest && (
                <form onSubmit={startLabCheckout} className="space-y-3 animate-slide-up">
                  <div className="bg-indigo-50 p-4 rounded-2xl border border-indigo-100">
                    <h2 className="font-extrabold text-base text-indigo-950">{selectedTest.name}</h2>
                    <p className="text-xs text-indigo-700 mt-0.5">₹{selectedTest.price} • Report in {selectedTest.reportTime}</p>
                  </div>
                  <input required placeholder="Patient Full Name" value={labPatientName} onChange={(e) => setLabPatientName(e.target.value)} className="w-full p-3.5 border rounded-2xl text-sm" />
                  <input required type="number" placeholder="Patient Age" value={labPatientAge} onChange={(e) => setLabPatientAge(e.target.value)} className="w-full p-3.5 border rounded-2xl text-sm" />
                  <textarea required rows="2" placeholder="Home Sample Pickup Address..." value={labAddress} onChange={(e) => setLabAddress(e.target.value)} className="w-full p-3.5 border rounded-2xl text-sm" />
                  <input type="date" value={labDate} onChange={(e) => setLabDate(e.target.value)} className="w-full p-3 border rounded-2xl text-sm" />
                  <div className="grid grid-cols-3 gap-2">
                    {LAB_SLOTS.map((s) => (
                      <button type="button" key={s} onClick={() => setLabSlot(s)} className={`py-2.5 text-xs font-bold rounded-xl border transition-all active:scale-95 ${labSlot === s ? "bg-indigo-600 text-white border-indigo-600 shadow" : "bg-white"}`}>{s}</button>
                    ))}
                  </div>
                  <button type="submit" className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 active:scale-95 transition-all text-white font-extrabold rounded-2xl shadow-lg">Proceed to Pay ₹{selectedTest.price}</button>
                </form>
              )}

              {/* USER PROFILE & OP / PHARMACY HISTORY */}
              {step === "PROFILE" && (
                <ProfileView
                  apiUrl={API_URL} userMobile={userMobile} areaName={areaName}
                  cartCount={cartTotalCount} onOpenCart={() => setStep("PHARMACY_CART")} onLogout={handleLogout}
                />
              )}

              {/* HOSPITAL OP SUB-VIEWS */}
              {step === "OPTIONS" && (
                <HospitalOptionsView selectedHospital={selectedHospital} openInGoogleMaps={openInGoogleMaps} setStep={setStep} />
              )}
              {step === "PATIENT_FORM" && (
                <PatientFormView form={form} setForm={setForm} onSubmit={handleFindDoctors} />
              )}
              {step === "DOCTOR_SLOT" && (
                <DoctorSlotView
                  doctors={doctors} selectedDoctor={selectedDoctor} setSelectedDoctor={setSelectedDoctor}
                  date={date} setDate={setDate} slot={slot} setSlot={setSlot}
                  opType={opType} setOpType={setOpType} onProceed={startOpCheckout}
                />
              )}

              {/* PAYMENT, SUCCESS, LIVE TRACKER, PARTNER, RIDER & ADMIN */}
              {step === "PAYMENT" && (
                <PaymentView checkoutContext={checkoutContext} loading={loading} onConfirmPay={handlePaymentAndBook} />
              )}
              {step === "SUCCESS" && (
                <SuccessView serviceTab={serviceTab} bookingResult={bookingResult} onGoHome={() => setStep("HOME")} />
              )}
              {step === "EXISTING" && <TrackView apiUrl={API_URL} />}
              {step === "PARTNER" && (
                <HospitalPartnerPortal apiUrl={API_URL} allBookings={allBookings} onRefresh={fetchAdminBookings} />
              )}
              {step === "RIDER" && (
                <DeliveryRiderPortal apiUrl={API_URL} allBookings={allBookings} onRefresh={fetchAdminBookings} />
              )}
              {step === "ADMIN" && (
                <AdminView
                  apiUrl={API_URL} adminUnlocked={adminUnlocked} setAdminUnlocked={setAdminUnlocked}
                  allBookings={allBookings} fetchAdminBookings={fetchAdminBookings}
                />
              )}
            </div>

            <BottomNav
              step={step} serviceTab={serviceTab} setServiceTab={setServiceTab}
              setStep={setStep} cartCount={cartTotalCount}
            />
          </>
        )}
      </div>
    </div>
  );
}
