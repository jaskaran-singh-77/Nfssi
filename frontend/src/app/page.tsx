'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import {
  Mic,
  ShieldCheck,
  QrCode,
  ArrowRight,
  Sparkles,
  ShieldAlert,
  Store,
  CheckCircle2,
  Play,
  FileCheck,
  ChevronRight,
  Flame,
  BadgeIndianRupee,
} from 'lucide-react';

export default function LandingPage() {
  const router = useRouter();

  const handleStart = () => {
    router.push('/intake');
  };

  const handleTryDemo = (presetQuery?: string) => {
    if (presetQuery) {
      router.push(`/intake?demo=true&text=${encodeURIComponent(presetQuery)}`);
    } else {
      router.push('/intake?demo=true');
    }
  };

  return (
    <div className="w-full flex flex-col space-y-4 pb-8">
      {/* Signature Warm Peach Feature Card (Matching Reference Screen Hero) */}
      <div className="w-full bg-[#F8C39B] rounded-[30px] p-6 text-[#201B3B] shadow-lg relative overflow-hidden flex flex-col justify-between space-y-4">
        {/* Subtle decorative background circle */}
        <div className="absolute -right-8 -bottom-8 w-36 h-36 rounded-full bg-[#EAA879]/30 pointer-events-none blur-xl" />

        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#6B5542]">
              FSSAI Street Compliance
            </span>
            <h1 className="text-2xl font-black tracking-tight text-[#201B3B] mt-0.5">
              Vendor Pass AI
            </h1>
          </div>

          {/* Avatar stack matching the reference image */}
          <div className="flex -space-x-2 items-center bg-[#201B3B]/10 p-1.5 rounded-full backdrop-blur-xs">
            <div className="w-7 h-7 rounded-full bg-[#352D5C] text-white flex items-center justify-center text-xs font-bold ring-2 ring-[#F8C39B]">
              ☕
            </div>
            <div className="w-7 h-7 rounded-full bg-[#201B3B] text-white flex items-center justify-center text-xs font-bold ring-2 ring-[#F8C39B]">
              🥘
            </div>
            <div className="w-7 h-7 rounded-full bg-[#7B6CF6] text-white flex items-center justify-center text-[10px] font-black ring-2 ring-[#F8C39B]">
              +4
            </div>
          </div>
        </div>

        <p className="text-xs font-medium text-[#4A3D2F] leading-relaxed">
          Speak in Hindi, Hinglish, or English. Get categorized, complete your hygiene audit, and receive your digital QR pass in minutes.
        </p>

        {/* Action Button Strip */}
        <div className="flex items-center space-x-2 pt-1">
          <button
            onClick={handleStart}
            className="flex-1 bg-[#201B3B] hover:bg-[#2F2754] text-[#F8C39B] font-black py-3.5 px-5 rounded-2xl text-xs flex items-center justify-center space-x-2 shadow-md transition-all active:scale-95 cursor-pointer"
          >
            <Mic className="w-4 h-4 text-[#F8C39B]" />
            <span>Speak Now</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1 opacity-70" />
          </button>

          <button
            onClick={() => handleTryDemo()}
            className="bg-[#E7A97D]/50 hover:bg-[#E7A97D]/70 text-[#201B3B] font-bold py-3.5 px-4 rounded-2xl text-xs flex items-center justify-center space-x-1.5 transition-colors active:scale-95 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-[#201B3B]" />
            <span>Demo</span>
          </button>
        </div>
      </div>

      {/* Quick Stalls Avatar Row (Matching "Nearby Friends / Recently Split" in reference) */}
      <div className="bg-[#2D2750] rounded-[24px] p-4 border border-[#3E3668] space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-white tracking-wide flex items-center space-x-1.5">
            <span>Popular Stall Presets</span>
            <span className="text-[10px] bg-[#3B3363] text-[#F8C39B] px-1.5 py-0.5 rounded-md">Quick</span>
          </span>
          <span className="text-[10px] font-semibold text-[#9E97C2]">Tap to test</span>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-1">
          {/* Preset 1 */}
          <button
            onClick={() => handleTryDemo('Main chai aur samosa ka stall lagata hoon')}
            className="bg-[#221C42] hover:bg-[#382E66] border border-[#3E3668] rounded-2xl p-2.5 flex flex-col items-center space-y-1.5 transition-all text-center group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-full bg-[#3B3264] group-hover:bg-[#F8C39B] group-hover:text-[#201B3B] text-white flex items-center justify-center text-lg transition-colors">
              ☕
            </div>
            <span className="text-[11px] font-bold text-white leading-tight">Chai Stall</span>
            <span className="text-[9px] text-[#9E97C2]">₹100 Basic</span>
          </button>

          {/* Preset 2 */}
          <button
            onClick={() => handleTryDemo('Hum chaat, golgappe aur bhel ka thela chalate hain')}
            className="bg-[#221C42] hover:bg-[#382E66] border border-[#3E3668] rounded-2xl p-2.5 flex flex-col items-center space-y-1.5 transition-all text-center group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-full bg-[#3B3264] group-hover:bg-[#F8C39B] group-hover:text-[#201B3B] text-white flex items-center justify-center text-lg transition-colors">
              🍲
            </div>
            <span className="text-[11px] font-bold text-white leading-tight">Chaat Cart</span>
            <span className="text-[9px] text-[#9E97C2]">Street Food</span>
          </button>

          {/* Preset 3 */}
          <button
            onClick={() => handleTryDemo('I make homemade tiffin meals and packed lunch boxes')}
            className="bg-[#221C42] hover:bg-[#382E66] border border-[#3E3668] rounded-2xl p-2.5 flex flex-col items-center space-y-1.5 transition-all text-center group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-full bg-[#3B3264] group-hover:bg-[#F8C39B] group-hover:text-[#201B3B] text-white flex items-center justify-center text-lg transition-colors">
              🍱
            </div>
            <span className="text-[11px] font-bold text-white leading-tight">Home Tiffin</span>
            <span className="text-[9px] text-[#9E97C2]">Schedule 4</span>
          </button>
        </div>
      </div>

      {/* Guided 3-Step Ticket Flow Cards */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#9E97C2]">
            Compliance Journey
          </span>
          <span className="text-[11px] font-bold text-[#F8C39B]">4 Steps</span>
        </div>

        {/* Step 1 */}
        <div className="bg-[#2D2750] border border-[#3E3668] rounded-2xl p-3.5 flex items-center space-x-3.5 hover:border-[#F8C39B]/40 transition-colors">
          <div className="w-10 h-10 rounded-xl bg-[#221C42] text-[#F8C39B] flex items-center justify-center font-black text-sm border border-[#3E3668] shrink-0">
            01
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-xs font-bold text-white flex items-center space-x-1.5">
              <span>Voice Business Intake</span>
              <Mic className="w-3 h-3 text-[#F8C39B]" />
            </h3>
            <p className="text-[11px] text-[#9E97C2] truncate">
              Speak naturally in Hindi or English to classify your stall
            </p>
          </div>
          <ChevronRight className="w-4 h-4 text-[#9E97C2] shrink-0" />
        </div>

        {/* Step 2 */}
        <div className="bg-[#2D2750] border border-[#3E3668] rounded-2xl p-3.5 flex items-center space-x-3.5 hover:border-[#F8C39B]/40 transition-colors">
          <div className="w-10 h-10 rounded-xl bg-[#221C42] text-[#66E5B6] flex items-center justify-center font-black text-sm border border-[#3E3668] shrink-0">
            02
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-xs font-bold text-white flex items-center space-x-1.5">
              <span>Schedule 4 Hygiene Audit</span>
              <ShieldCheck className="w-3 h-3 text-[#66E5B6]" />
            </h3>
            <p className="text-[11px] text-[#9E97C2] truncate">
              6-point food safety and water cleanliness check
            </p>
          </div>
          <ChevronRight className="w-4 h-4 text-[#9E97C2] shrink-0" />
        </div>

        {/* Step 3 */}
        <div className="bg-[#2D2750] border border-[#3E3668] rounded-2xl p-3.5 flex items-center space-x-3.5 hover:border-[#F8C39B]/40 transition-colors">
          <div className="w-10 h-10 rounded-xl bg-[#221C42] text-[#F8C39B] flex items-center justify-center font-black text-sm border border-[#3E3668] shrink-0">
            03
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-xs font-bold text-white flex items-center space-x-1.5">
              <span>Digital QR Vendor Pass</span>
              <QrCode className="w-3 h-3 text-[#F8C39B]" />
            </h3>
            <p className="text-[11px] text-[#9E97C2] truncate">
              Instant scannable mobile pass with synthetic verification
            </p>
          </div>
          <ChevronRight className="w-4 h-4 text-[#9E97C2] shrink-0" />
        </div>
      </div>

      {/* Prototype Civic Disclaimer Card */}
      <div className="bg-[#231E40] border border-[#38305F] rounded-2xl p-3.5 text-xs text-[#9E97C2] space-y-1">
        <div className="flex items-center space-x-1.5 font-bold text-[#F8C39B]">
          <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
          <span className="text-[11px] uppercase tracking-wider">Independent Civic UX Prototype</span>
        </div>
        <p className="text-[10px] leading-relaxed text-[#9E97C2]">
          Built for the hackathon to simplify citizen registration journeys. Does not issue official FSSAI certificates.
        </p>
      </div>
    </div>
  );
}