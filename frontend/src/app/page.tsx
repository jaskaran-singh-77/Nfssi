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
} from 'lucide-react';

export default function LandingPage() {
  const router = useRouter();

  const handleStart = () => {
    router.push('/intake');
  };

  const handleTryDemo = () => {
    router.push('/intake?demo=true');
  };

  return (
    <div className="w-full flex flex-col space-y-6 pb-12">
      {/* Hero Header Section */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4 text-center">
        <div className="inline-flex items-center space-x-1.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold px-3 py-1 rounded-full">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          <span>CIVIC UX ACCESSIBILITY PROTOTYPE</span>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 leading-tight">
            Your Food Business. Simplified.
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
            Describe your business. We&apos;ll guide you through a simple civic compliance journey.
          </p>
        </div>

        {/* Primary and Secondary CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2 max-w-sm mx-auto w-full">
          <button
            onClick={handleStart}
            className="w-full sm:w-auto flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 px-5 rounded-xl text-sm shadow-sm flex items-center justify-center space-x-2 transition-all cursor-pointer"
          >
            <span>Start My Application</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={handleTryDemo}
            className="w-full sm:w-auto flex-1 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold py-3.5 px-5 rounded-xl text-sm border border-slate-200 flex items-center justify-center space-x-2 transition-colors cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 text-emerald-600 fill-emerald-600" />
            <span>Try Demo</span>
          </button>
        </div>
      </div>

      {/* 3 Simple Steps */}
      <div className="space-y-3">
        <div className="text-center">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            How It Works in 3 Steps
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {/* Step 1 */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-start space-x-3.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 font-black text-sm border border-emerald-100">
              1
            </div>
            <div className="space-y-1">
              <h3 className="text-xs font-bold text-slate-900 flex items-center space-x-1.5">
                <span>Tell us about your business</span>
                <Mic className="w-3.5 h-3.5 text-emerald-600" />
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Speak or type in Hindi, Hinglish, or English. AI structures your stall type, foods, and regulatory tier.
              </p>
            </div>
          </div>

          {/* Step 2 */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-start space-x-3.5">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0 font-black text-sm border border-teal-100">
              2
            </div>
            <div className="space-y-1">
              <h3 className="text-xs font-bold text-slate-900 flex items-center space-x-1.5">
                <span>Prepare your hygiene checklist</span>
                <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Complete a guided Schedule 4 self-audit checklist and attach a synthetic stall photo.
              </p>
            </div>
          </div>

          {/* Step 3 */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-start space-x-3.5">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0 font-black text-sm border border-blue-100">
              3
            </div>
            <div className="space-y-1">
              <h3 className="text-xs font-bold text-slate-900 flex items-center space-x-1.5">
                <span>Get your prototype vendor pass</span>
                <QrCode className="w-3.5 h-3.5 text-blue-600" />
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Simulate the prototype registration fee and receive a scannable digital QR Vendor Pass.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Strict Civic UX Prototype Notice */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900 space-y-1">
        <div className="flex items-center space-x-2 font-bold text-amber-800">
          <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" />
          <span>Independent Civic UX Prototype</span>
        </div>
        <p className="text-[11px] leading-relaxed text-amber-800">
          Not an official government service. This software is an educational prototype and does not issue legal FSSAI licenses or certificates. No real payments or government IDs are accepted.
        </p>
      </div>
    </div>
  );
}