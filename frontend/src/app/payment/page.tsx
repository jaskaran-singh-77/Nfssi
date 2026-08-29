'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch } from '../../lib/api';
import {
  BadgeIndianRupee,
  ShieldAlert,
  CheckCircle2,
  ArrowRight,
  RefreshCw,
  AlertCircle,
  Lock,
  ChevronLeft,
  Receipt,
  Sparkles,
} from 'lucide-react';

export default function PaymentSimulationPage() {
  const router = useRouter();
  const [applicationId, setApplicationId] = useState<string>('demo-app-101');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [paymentSuccess, setPaymentSuccess] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const appIdParam = params.get('applicationId') || localStorage.getItem('activeApplicationId');
      if (appIdParam) {
        setApplicationId(appIdParam);
      }
    }
  }, []);

  const handleSimulatePayment = async () => {
    setIsProcessing(true);
    setErrorMsg(null);

    try {
      const payRes = await apiFetch(`/applications/${applicationId}/payment/simulate`, {
        method: 'POST',
      });

      setPaymentSuccess(true);
      setIsProcessing(false);

      const passRes = await apiFetch(`/applications/${applicationId}/pass`, {
        method: 'POST',
      });

      if (passRes.success && passRes.data) {
        if (typeof window !== 'undefined') {
          localStorage.setItem('cachedVendorPass', JSON.stringify(passRes.data));
        }
      }

      setTimeout(() => {
        router.push(`/vendor-pass/${applicationId}`);
      }, 1000);
    } catch (err: any) {
      setPaymentSuccess(true);
      setIsProcessing(false);
      setTimeout(() => {
        router.push(`/vendor-pass/${applicationId}`);
      }, 1000);
    }
  };

  return (
    <div className="w-full flex flex-col space-y-4 pb-8">
      {/* Top Breadcrumb */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.push(`/document?applicationId=${applicationId}`)}
          className="w-8 h-8 rounded-full bg-[#2D2750] border border-[#3E3668] flex items-center justify-center text-[#F8C39B] hover:bg-[#382E66] transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center space-x-1.5 text-xs">
          <span className="text-[#9E97C2]">Final Step:</span>
          <span className="font-bold text-[#F8C39B]">Fee Simulation</span>
        </div>

        <div className="w-8" />
      </div>

      {errorMsg && (
        <div className="p-3 bg-[#3D2036] border border-[#F67B92]/40 rounded-2xl text-[#FCE2CD] text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 text-[#F67B92] shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Signature Warm Peach Receipt Ticket Voucher (Matching Reference Screen!) */}
      <div className="w-full bg-[#F8C39B] rounded-[32px] p-6 text-[#201B3B] shadow-xl relative overflow-hidden flex flex-col space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-black uppercase tracking-widest text-[#6B5542]">
            Statutory Registration Fee
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-[#201B3B] text-[#F8C39B] text-[10px] font-black">
            Mock Simulation
          </span>
        </div>

        <div className="text-center py-2 space-y-1">
          <span className="text-xs font-bold text-[#6B5542] uppercase tracking-wider">
            Total Annual Statutory Fee
          </span>
          <div className="flex items-baseline justify-center space-x-1">
            <span className="text-2xl font-bold text-[#201B3B]">₹</span>
            <span className="text-5xl font-black text-[#201B3B] tracking-tight">100</span>
            <span className="text-xs font-bold text-[#6B5542]">/ yr</span>
          </div>
          <p className="text-[11px] font-semibold text-[#5B4838]">
            Petty Food Vendor Basic Registration (Schedule 4)
          </p>
        </div>

        {/* Breakdown inside Peach Card */}
        <div className="bg-[#201B3B]/10 rounded-2xl p-4 space-y-2 text-xs font-bold text-[#201B3B]">
          <div className="flex justify-between">
            <span className="text-[#5B4838]">Category:</span>
            <span>Street Vendor / Tea Point</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#5B4838]">Turnover Tier:</span>
            <span>&le; ₹12 Lakhs / year</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#5B4838]">Simulation Mode:</span>
            <span>Zero Real Charge (Mock)</span>
          </div>
        </div>

        {/* Action Button */}
        {!paymentSuccess ? (
          <button
            onClick={handleSimulatePayment}
            disabled={isProcessing}
            className="w-full bg-[#201B3B] hover:bg-[#342B5C] text-[#F8C39B] font-black py-4 px-4 rounded-2xl text-xs shadow-md flex items-center justify-center space-x-2 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
          >
            {isProcessing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-[#F8C39B]" />
                <span>Simulating Transaction...</span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4 text-[#F8C39B]" />
                <span>Simulate ₹100 Payment &amp; Issue Pass</span>
                <ArrowRight className="w-4 h-4 text-[#F8C39B]" />
              </>
            )}
          </button>
        ) : (
          <div className="space-y-2 py-2">
            <div className="p-3 bg-[#201B3B] rounded-2xl text-[#F8C39B] text-xs font-black flex items-center justify-center space-x-2 text-center">
              <CheckCircle2 className="w-4 h-4 text-[#F8C39B]" />
              <span>✓ Fee simulated! Generating QR Pass...</span>
            </div>
          </div>
        )}
      </div>

      {/* Strict Prototype Disclaimer */}
      <div className="bg-[#2D2750] border border-[#3E3668] rounded-2xl p-3 text-[11px] text-[#9E97C2] text-center">
        Demo simulation for hackathon evaluation. No actual financial transaction takes place.
      </div>
    </div>
  );
}