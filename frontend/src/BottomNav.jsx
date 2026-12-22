import React from "react";
import { Stethoscope, Pill, FlaskConical, ShoppingBag, User } from "lucide-react";

export default function BottomNav({ step, serviceTab, setServiceTab, setStep, cartCount = 0 }) {
  if (step === "ADMIN") return null;

  const navItems = [
    { id: "OP", label: "Hospital OP", icon: Stethoscope, activeColor: "text-orange-600 bg-orange-50" },
    { id: "PHARMACY", label: "Pharmacy", icon: Pill, activeColor: "text-emerald-600 bg-emerald-50" },
    { id: "LABS", label: "Lab Tests", icon: FlaskConical, activeColor: "text-indigo-600 bg-indigo-50" },
    { id: "CART", label: "Cart", icon: ShoppingBag, activeColor: "text-emerald-700 bg-emerald-50", badge: cartCount },
    { id: "PROFILE", label: "Account", icon: User, activeColor: "text-gray-900 bg-gray-100" },
  ];

  return (
    <div className="sticky bottom-0 bg-white/95 backdrop-blur-md border-t border-gray-100 px-2 py-2 flex justify-around items-center shadow-[0_-4px_20px_rgba(0,0,0,0.05)] z-30">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive =
          (item.id === "CART" && step === "PHARMACY_CART") ||
          (item.id === "PROFILE" && step === "PROFILE") ||
          (["OP", "PHARMACY", "LABS"].includes(item.id) && step === "HOME" && serviceTab === item.id);

        return (
          <button
            key={item.id}
            onClick={() => {
              if (item.id === "CART") {
                setStep("PHARMACY_CART");
              } else if (item.id === "PROFILE") {
                setStep("PROFILE");
              } else {
                setServiceTab(item.id);
                setStep("HOME");
              }
            }}
            className={`relative flex flex-col items-center gap-1 px-2.5 py-1.5 rounded-2xl transition-all duration-200 active:scale-90 ${
              isActive ? `${item.activeColor} font-extrabold scale-105` : "text-gray-400 hover:text-gray-700 font-semibold"
            }`}
          >
            <Icon size={19} strokeWidth={isActive ? 2.5 : 2} />
            <span className="text-[10px] tracking-tight">{item.label}</span>
            {item.badge > 0 && (
              <span className="absolute -top-1 right-1 bg-emerald-600 text-white text-[9px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center animate-bounce shadow">
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
