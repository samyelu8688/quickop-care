import HeroShowcase from "./HeroShowcase";
import React, { useState, useEffect } from "react";
import {
  Stethoscope, Pill, FlaskConical, Zap, Sparkles,
  ChevronRight, ShieldCheck, Clock, Truck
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
    icon: Stethoscope,
    stat: "15+ Hospitals Live"
  },
  {
    id: "PHARMACY",
    badge: "INSTAMART SPEED • 20 MINS",
    title: "Genuine Medicines at Doorstep",
    subtitle: "Flat 15% OFF on fever, cardiac, diabetes & daily wellness essentials.",
    cta: "Order Medicines",
    gradient: "from-emerald-600 via-teal-500 to-emerald-600",
    pillBg: "bg-white text-emerald-800",
    icon: Pill,
    stat: "20-Min Express Delivery"
  },
  {
    id: "LABS",
    badge: "NABL CERTIFIED • HOME PICKUP",
    title: "Full Body & Blood Tests at Home",
    subtitle: "Free morning doorstep sample collection with same-day digital reports.",
    cta: "Book Lab Test",
    gradient: "from-indigo-600 via-violet-600 to-purple-600",
    pillBg: "bg-white text-indigo-800",
    icon: FlaskConical,
    stat: "Reports in 6 Hours"
  }
];

const MARQUEE_ITEMS = [
  { icon: Zap, text: "⚡ VIP Hospital OP: Zero Queue Consultation in Kakinada", color: "text-orange-600" },
  { icon: Truck, text: "💊 20-Min Pharmacy Delivery: 100% Genuine Medicines", color: "text-emerald-600" },
  { icon: ShieldCheck, text: "🧪 Home Blood Sample Pickup: NABL Certified Labs", color: "text-indigo-600" },
  { icon: Clock, text: "📍 Live Google Maps Hospital Finder + 4-Digit Secure OTP", color: "text-amber-600" }
];

export default function HeroShowcase({ serviceTab, setServiceTab, onTrackClick }) {
  const [activeSlide, setActiveSlide] = useState(0);

  // Auto-rotate Flipkart-style hero banners every 4 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const current = HERO_SLIDES[activeSlide];
  const SlideIcon = current.icon;

  return (
    <div className="space-y-3 mb-4 animate-slide-up">
      {/* 1. FLIPKART-STYLE CONTINUOUS LIVE MARQUEE TICKER */}
      <div className="bg-gray-900 text-white py-2 rounded-2xl overflow-hidden border border-gray-800 shadow-sm relative">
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

      {/* 2. FLIPKART-STYLE INTERACTIVE AUTO-SLIDING HERO BANNER */}
      <div
        onClick={() => setServiceTab(current.id)}
        className={`bg-gradient-to-br ${current.gradient} text-white p-4 rounded-3xl shadow-lg cursor-pointer transition-all duration-500 relative overflow-hidden active:scale-[0.99]`}
      >
        {/* Decorative Background Circles */}
        <div className="w-32 h-32 bg-white/10 rounded-full absolute -right-8 -top-8 pointer-events-none"></div>
        <div className="w-20 h-20 bg-black/10 rounded-full absolute right-10 -bottom-8 pointer-events-none"></div>

        <div className="flex justify-between items-start gap-3 relative z-10">
          <div className="space-y-1.5 flex-1">
            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider bg-black/25 px-2.5 py-0.5 rounded-full">
              <Sparkles size={11} /> {current.badge}
            </span>
            <h2 className="font-extrabold text-lg leading-tight">{current.title}</h2>
            <p className="text-xs text-white/90 leading-relaxed">{current.subtitle}</p>
          </div>

          <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0 shadow-inner">
            <SlideIcon size={30} className="text-white" />
          </div>
        </div>

        <div className="mt-3.5 pt-2.5 border-t border-white/15 flex items-center justify-between relative z-10">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setServiceTab(current.id);
            }}
            className={`${current.pillBg} text-xs font-extrabold px-3.5 py-1.5 rounded-xl shadow flex items-center gap-1 active:scale-95 transition`}
          >
            {current.cta} <ChevronRight size={14} />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onTrackClick();
            }}
            className="text-[11px] font-extrabold bg-black/25 hover:bg-black/35 px-3 py-1.5 rounded-xl transition"
          >
            Track Live Order →
          </button>
        </div>

        {/* Flipkart Carousel Pagination Dots */}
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
      </div>

      {/* 3. INTERACTIVE 3-PILLAR QUICK CATEGORY CARDS */}
      <div className="grid grid-cols-3 gap-2.5">
        {[
          {
            id: "OP",
            title: "Hospital OP",
            tag: "VIP & Normal",
            icon: Stethoscope,
            ring: "border-orange-500 bg-orange-50/90 shadow-orange-100",
            iconBg: "bg-orange-600",
            tagColor: "text-orange-700"
          },
          {
            id: "PHARMACY",
            title: "Pharmacy",
            tag: "In 20 Mins",
            icon: Pill,
            ring: "border-emerald-500 bg-emerald-50/90 shadow-emerald-100",
            iconBg: "bg-emerald-600",
            tagColor: "text-emerald-700"
          },
          {
            id: "LABS",
            title: "Lab Tests",
            tag: "Home Pickup",
            icon: FlaskConical,
            ring: "border-indigo-500 bg-indigo-50/90 shadow-indigo-100",
            iconBg: "bg-indigo-600",
            tagColor: "text-indigo-700"
          }
        ].map((tab, idx) => {
          const Icon = tab.icon;
          const active = serviceTab === tab.id;
          return (
            <div
              key={tab.id}
              onClick={() => {
                setServiceTab(tab.id);
                setActiveSlide(idx);
              }}
              className={`p-3 rounded-2xl border-2 cursor-pointer transition-all duration-200 active:scale-95 ${
                active ? `${tab.ring} shadow-md -translate-y-0.5` : "border-gray-100 bg-white hover:border-gray-200"
              }`}
            >
              <div className={`w-9 h-9 rounded-xl ${tab.iconBg} text-white flex items-center justify-center mb-2 shadow-sm`}>
                <Icon size={18} />
              </div>
              <p className="font-extrabold text-xs text-gray-900">{tab.title}</p>
              <p className={`text-[10px] font-bold ${tab.tagColor}`}>{tab.tag}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
