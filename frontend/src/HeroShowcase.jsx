import React, { useState, useEffect } from "react";
import Card3D from "./Card3D";
import {
  Stethoscope, Pill, FlaskConical, Sparkles,
  ChevronRight, ShieldCheck, Clock, Truck, Zap
} from "lucide-react";

const HERO_SLIDES = [
  {
    id: "OP",
    badge: "ZERO WAITING • KAKINADA",
    title: "Skip Long Hospital OP Queues",
    subtitle: "Book VIP & Normal OP slots across 15+ top Kakinada hospitals in 10 seconds.",
    cta: "Book Hospital OP",
    gradient: "from-orange-600 via-amber-500 to-orange-500",
    pillBg: "bg-white text-orange-700",
    icon: Stethoscope
  },
  {
    id: "PHARMACY",
    badge: "INSTAMART SPEED • 20 MINS",
    title: "Genuine Medicines at Doorstep",
    subtitle: "Flat 15% OFF on fever, cardiac, diabetes & daily wellness essentials.",
    cta: "Order Medicines",
    gradient: "from-emerald-600 via-teal-500 to-emerald-600",
    pillBg: "bg-white text-emerald-800",
    icon: Pill
  },
  {
    id: "LABS",
    badge: "NABL CERTIFIED • HOME PICKUP",
    title: "Full Body & Blood Tests at Home",
    subtitle: "Free morning doorstep sample collection with same-day digital reports.",
    cta: "Book Lab Test",
    gradient: "from-indigo-600 via-violet-600 to-purple-600",
    pillBg: "bg-white text-indigo-800",
    icon: FlaskConical
  }
];

const MARQUEE_ITEMS = [
  { text: "⚡ VIP Hospital OP: Zero Queue Consultation in Kakinada" },
  { text: "💊 20-Min Pharmacy Delivery: 100% Genuine Medicines" },
  { text: "🧪 Home Blood Sample Pickup: NABL Certified Labs" },
  { text: "📍 Live Google Maps Hospital Finder + 4-Digit Secure OTP" }
];

export default function HeroShowcase({ serviceTab, setServiceTab, onTrackClick }) {
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4200);
    return () => clearInterval(timer);
  }, []);

  const current = HERO_SLIDES[activeSlide];
  const SlideIcon = current.icon;

  return (
    <div className="space-y-3.5 mb-5 animate-slide-up perspective-1000">
      {/* 1. CONTINUOUS LIVE MARQUEE TICKER */}
      <div className="bg-gray-900 text-white py-2 rounded-2xl overflow-hidden border border-gray-800 shadow-md">
        <div className="animate-marquee flex items-center gap-6 px-3">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span
              key={idx}
              className="text-[11px] font-extrabold tracking-wide whitespace-nowrap flex items-center gap-1.5 text-gray-100"
            >
              {item.text}
              <span className="text-gray-600 mx-2">•</span>
            </span>
          ))}
        </div>
      </div>

      {/* 2. INTERACTIVE 3D TILT HERO BANNER */}
      <Card3D
        maxTilt={8}
        onClick={() => setServiceTab(current.id)}
        className={`bg-gradient-to-br ${current.gradient} text-white p-5 rounded-3xl shadow-2xl cursor-pointer transition-colors duration-500 relative`}
      >
        <div className="w-36 h-36 bg-white/10 rounded-full absolute -right-8 -top-8 pointer-events-none"></div>
        <div className="w-24 h-24 bg-black/10 rounded-full absolute right-10 -bottom-8 pointer-events-none"></div>

        <div className="flex justify-between items-start gap-3 relative z-10 preserve-3d">
          <div className="space-y-1.5 flex-1 translate-z-10">
            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider bg-black/25 px-2.5 py-0.5 rounded-full">
              <Sparkles size={11} /> {current.badge}
            </span>
            <h2 className="font-extrabold text-lg leading-tight drop-shadow-sm">{current.title}</h2>
            <p className="text-xs text-white/90 leading-relaxed">{current.subtitle}</p>
          </div>

          {/* Floating 3D Icon Cube */}
          <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center shrink-0 shadow-xl animate-float-3d translate-z-20">
            <SlideIcon size={32} className="text-white drop-shadow" />
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-white/20 flex items-center justify-between relative z-10 translate-z-10">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setServiceTab(current.id);
            }}
            className={`${current.pillBg} text-xs font-extrabold px-4 py-2 rounded-xl shadow-md flex items-center gap-1 active:scale-95 transition`}
          >
            {current.cta} <ChevronRight size={14} />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onTrackClick();
            }}
            className="text-[11px] font-extrabold bg-black/25 hover:bg-black/35 px-3 py-2 rounded-xl transition"
          >
            Track Live Order →
          </button>
        </div>

        <div className="flex justify-center gap-1.5 mt-3 relative z-10">
          {HERO_SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveSlide(idx);
              }}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                activeSlide === idx ? "w-6 bg-white" : "w-1.5 bg-white/40"
              }`}
            />
          ))}
        </div>
      </Card3D>

      {/* 3. 3D POP-OUT SERVICE PILLARS */}
      <div className="grid grid-cols-3 gap-2.5">
        {[
          {
            id: "OP",
            title: "Hospital OP",
            tag: "VIP & Normal",
            icon: Stethoscope,
            ring: "border-orange-500 bg-orange-50/90 shadow-orange-200/60",
            iconBg: "from-orange-500 to-amber-600",
            tagColor: "text-orange-700"
          },
          {
            id: "PHARMACY",
            title: "Pharmacy",
            tag: "In 20 Mins",
            icon: Pill,
            ring: "border-emerald-500 bg-emerald-50/90 shadow-emerald-200/60",
            iconBg: "from-emerald-500 to-teal-600",
            tagColor: "text-emerald-700"
          },
          {
            id: "LABS",
            title: "Lab Tests",
            tag: "Home Pickup",
            icon: FlaskConical,
            ring: "border-indigo-500 bg-indigo-50/90 shadow-indigo-200/60",
            iconBg: "from-indigo-500 to-violet-600",
            tagColor: "text-indigo-700"
          }
        ].map((tab, idx) => {
          const Icon = tab.icon;
          const active = serviceTab === tab.id;
          return (
            <Card3D
              key={tab.id}
              maxTilt={12}
              onClick={() => {
                setServiceTab(tab.id);
                setActiveSlide(idx);
              }}
              className={`p-3 rounded-2xl border-2 cursor-pointer transition-all duration-200 ${
                active ? `${tab.ring} shadow-lg -translate-y-1` : "border-gray-100 bg-white shadow-sm"
              }`}
            >
              <div
                className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${tab.iconBg} text-white flex items-center justify-center mb-2 shadow-md translate-z-10`}
              >
                <Icon size={19} />
              </div>
              <p className="font-extrabold text-xs text-gray-900">{tab.title}</p>
              <p className={`text-[10px] font-bold ${tab.tagColor}`}>{tab.tag}</p>
            </Card3D>
          );
        })}
      </div>
    </div>
  );
}
