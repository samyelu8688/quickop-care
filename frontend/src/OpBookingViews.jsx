import React from "react";
import { SLOTS } from "./data";
import { Navigation, ChevronRight, Zap, Clock } from "lucide-react";

const SYMPTOM_CHIPS = [
  "Fever & Cold",
  "Chest Pain / BP",
  "Knee / Back Pain",
  "Headache / Migraine",
  "Child Care",
  "Skin / Allergy",
];

export function HospitalOptionsView({ selectedHospital, openInGoogleMaps, setStep }) {
  if (!selectedHospital) return null;

  return (
    <div className="space-y-4 mt-2 animate-slide-up">
      <div className="bg-orange-50 p-4 rounded-2xl border border-orange-100 flex justify-between items-start gap-2">
        <div>
          <h2 className="font-extrabold text-lg text-gray-900">{selectedHospital.name}</h2>
          <p className="text-xs text-gray-600 mt-0.5">
            {selectedHospital.location} • {selectedHospital.distance}
          </p>
        </div>
        <button
          type="button"
          onClick={(e) => openInGoogleMaps(selectedHospital.name, e)}
          className="text-xs font-bold bg-blue-600 text-white px-3 py-1.5 rounded-xl flex items-center gap-1 shrink-0 shadow"
        >
          <Navigation size={13} /> Directions
        </button>
      </div>

      <button
        onClick={() => setStep("PATIENT_FORM")}
        className="w-full p-5 bg-gradient-to-r from-orange-600 to-amber-600 active:scale-95 transition-all text-white rounded-2xl shadow-lg text-left flex items-center justify-between"
      >
        <div>
          <h3 className="font-extrabold text-lg">1. New OP Booking</h3>
          <p className="text-xs text-orange-100 mt-1">Book doctor slot, choose VIP/Normal OP & pay</p>
        </div>
        <ChevronRight size={26} />
      </button>

      <button
        onClick={() => setStep("EXISTING")}
        className="w-full p-5 bg-gray-900 active:scale-95 transition-all text-white rounded-2xl shadow-lg text-left flex items-center justify-between"
      >
        <div>
          <h3 className="font-extrabold text-lg">2. Existing Patient / Order Lookup</h3>
          <p className="text-xs text-gray-300 mt-1">Enter Unique ID to view details</p>
        </div>
        <ChevronRight size={26} />
      </button>
    </div>
  );
}

export function PatientFormView({ form, setForm, onSubmit }) {
  return (
    <form onSubmit={onSubmit} className="space-y-3 animate-slide-up">
      <h2 className="font-extrabold text-lg text-gray-800">Patient Details</h2>
      <input
        required
        placeholder="Full Name"
        value={form.patient_name}
        onChange={(e) => setForm({ ...form, patient_name: e.target.value })}
        className="w-full p-3.5 border rounded-2xl text-sm"
      />
      <div className="grid grid-cols-2 gap-2">
        <input
          required
          type="number"
          placeholder="Age"
          value={form.age}
          onChange={(e) => setForm({ ...form, age: e.target.value })}
          className="w-full p-3.5 border rounded-2xl text-sm"
        />
        <input
          required
          placeholder="Place / City"
          value={form.place}
          onChange={(e) => setForm({ ...form, place: e.target.value })}
          className="w-full p-3.5 border rounded-2xl text-sm"
        />
      </div>
      <input
        required
        type="tel"
        placeholder="Mobile Number"
        value={form.mobile}
        onChange={(e) => setForm({ ...form, mobile: e.target.value })}
        className="w-full p-3.5 border rounded-2xl text-sm"
      />
      <div>
        <p className="text-xs font-bold text-gray-600 mb-1.5">Quick Select Symptom:</p>
        <div className="flex flex-wrap gap-1.5 mb-2">
          {SYMPTOM_CHIPS.map((sym) => (
            <button
              type="button"
              key={sym}
              onClick={() => setForm({ ...form, problem: sym })}
              className={`text-[11px] px-2.5 py-1 rounded-full font-bold border transition-all active:scale-90 ${
                form.problem === sym
                  ? "bg-orange-600 text-white border-orange-600"
                  : "bg-orange-50 text-orange-700 border-orange-200"
              }`}
            >
              {sym}
            </button>
          ))}
        </div>
        <textarea
          required
          rows="2"
          placeholder="Describe health problem..."
          value={form.problem}
          onChange={(e) => setForm({ ...form, problem: e.target.value })}
          className="w-full p-3.5 border rounded-2xl text-sm"
        />
      </div>
      <button
        type="submit"
        className="w-full py-3.5 bg-orange-600 hover:bg-orange-700 active:scale-95 transition-all text-white font-extrabold rounded-2xl shadow-lg"
      >
        Find Matching Doctors →
      </button>
    </form>
  );
}

export function DoctorSlotView({
  doctors,
  selectedDoctor,
  setSelectedDoctor,
  date,
  setDate,
  slot,
  setSlot,
  opType,
  setOpType,
  onProceed,
}) {
  if (!selectedDoctor) return null;
  const totalFee = selectedDoctor.fee + (opType === "VIP OP" ? 300 : 0);

  return (
    <div className="space-y-4 animate-slide-up">
      <div className="space-y-2">
        <h3 className="font-extrabold text-gray-800">Recommended Doctors</h3>
        {doctors.map((doc) => (
          <div
            key={doc.id}
            onClick={() => setSelectedDoctor(doc)}
            className={`p-3.5 border-2 rounded-2xl cursor-pointer flex justify-between items-center transition-all active:scale-95 ${
              selectedDoctor?.id === doc.id
                ? "border-orange-600 bg-orange-50 shadow-sm"
                : "border-gray-100 bg-white"
            }`}
          >
            <div>
              <p className="font-extrabold text-sm">{doc.name}</p>
              <p className="text-xs text-gray-500">{doc.specialty}</p>
            </div>
            <span className="font-extrabold text-sm text-orange-600">₹{doc.fee}</span>
          </div>
        ))}
      </div>

      <input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        className="w-full p-3 border rounded-2xl text-sm"
      />

      <div className="grid grid-cols-3 gap-2">
        {SLOTS.map((s) => (
          <button
            type="button"
            key={s}
            onClick={() => setSlot(s)}
            className={`py-2.5 text-xs font-bold rounded-xl border transition-all active:scale-95 ${
              slot === s ? "bg-orange-600 text-white border-orange-600 shadow" : "bg-white"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div
          onClick={() => setOpType("VIP OP")}
          className={`p-3.5 border-2 rounded-2xl cursor-pointer transition-all active:scale-95 ${
            opType === "VIP OP" ? "border-amber-500 bg-amber-50 shadow-sm" : "border-gray-100 bg-white"
          }`}
        >
          <div className="flex items-center gap-1 font-extrabold text-amber-700 text-sm">
            <Zap size={16} /> VIP OP
          </div>
          <p className="text-[11px] text-gray-600 mt-1">Super Fast Queue (+₹300)</p>
        </div>

        <div
          onClick={() => setOpType("Normal OP")}
          className={`p-3.5 border-2 rounded-2xl cursor-pointer transition-all active:scale-95 ${
            opType === "Normal OP"
              ? "border-orange-600 bg-orange-50 shadow-sm"
              : "border-gray-100 bg-white"
          }`}
        >
          <div className="flex items-center gap-1 font-extrabold text-gray-800 text-sm">
            <Clock size={16} /> Normal OP
          </div>
          <p className="text-[11px] text-gray-600 mt-1">Standard Queue (₹0 extra)</p>
        </div>
      </div>

      <button
        onClick={onProceed}
        className="w-full py-3.5 bg-orange-600 hover:bg-orange-700 active:scale-95 transition-all text-white font-extrabold rounded-2xl shadow-lg"
      >
        Proceed to Pay ₹{totalFee}
      </button>
    </div>
  );
}
