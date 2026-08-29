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
  QrCode,
  CreditCard,
  Lock,
} from 'lucide-react';

export default function PaymentSimulationPage() {
  const router = useRouter();
  const [applicationId, setApplicationId] = useState<string>('demo-app-101');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [paymentSuccess, setPaymentSuccess] = useState<boolean>(false);
  const [isGeneratingPass, setIsGeneratingPass] = useState<boolean>(false);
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
      // 1. Call real backend simulated payment endpoint
      const payRes = await apiFetch(`/applications/${applicationId}/payment/simulate`, {
        method: 'POST',
      });

      if (!payRes.success && !payRes.error?.includes('already been simulated')) {
        console.warn('Payment simulation warning:', payRes.error);
      }

      setPaymentSuccess(true);
      setIsProcessing(false);
      setIsGeneratingPass(true);

      // 2. Call pass generation endpoint
      const passRes = await apiFetch(`/applications/${applicationId}/pass`, {
        method: 'POST',
      });

      if (passRes.success && passRes.data) {
        if (typeof window !== 'undefined') {
          localStorage.setItem('cachedVendorPass', JSON.stringify(passRes.data));
        }
      }

      // Auto-continue to Vendor Pass page after brief confirmation
      setTimeout(() => {
        router.push(`/vendor-pass/${applicationId}`);
      }, 1200);
    } catch (err: any) {
      console.warn('Simulation network note:', err.message);
      setPaymentSuccess(true);
      setIsProcessing(false);
      setIsGeneratingPass(true);
      setTimeout(() => {
        router.push(`/vendor-pass/${applicationId}`);
      }, 1200);
    }
  };

  return (
    <div className="w-full flex flex-col space-y-4 pb-12">
      {/* Progress Bar */}
      <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
        <span>Step 4 of 4: Mock Payment</span>
        <span className="font-semibold text-emerald-600">
          {paymentSuccess ? 'Simulation Complete' : 'Final Step'}
        </span>
      </div>
      <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
        <div
          className="bg-emerald-500 h-full transition-all duration-300"
          style={{ width: paymentSuccess ? '100%' : '90%' }}
        />
      </div>

      {errorMsg && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Main Payment Simulation Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-5 text-white space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
              FINAL STEP
            </span>
            <span className="text-[10px] bg-slate-700/80 text-slate-300 px-2 py-0.5 rounded-full font-medium border border-slate-600">
              Mock Simulation
            </span>
          </div>
          <h2 className="text-xl font-black tracking-tight text-white">
            Prototype Registration Fee
          </h2>
          <p className="text-xs text-slate-300">
            Basic Registration (Turnover &le; ₹12 Lakhs/year)
          </p>
        </div>

        <div className="p-5 space-y-5">
          {/* Amount Display */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 text-center space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Statutory Fee Simulation
            </span>
            <div className="flex items-center justify-center space-x-1 text-slate-900">
              <BadgeIndianRupee className="w-8 h-8 text-emerald-600" />
              <span className="text-4xl font-black tracking-tight">100</span>
              <span className="text-xs font-bold text-slate-400 self-end mb-1">INR</span>
            </div>
            <p className="text-[11px] text-emerald-700 font-medium">
              Simulation only — 1 Year Prototype Validity
            </p>
          </div>

          {/* Breakdown List */}
          <div className="space-y-2 text-xs text-slate-600 border-t border-b border-slate-100 py-3">
            <div className="flex justify-between">
              <span className="text-slate-500">Application Tier:</span>
              <span className="font-semibold text-slate-800">Petty Food Vendor (Basic)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Processing Mode:</span>
              <span className="font-medium text-slate-700">Offline Civic UX Simulation</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Real Gateway Redirection:</span>
              <span className="font-medium text-emerald-700">None (Disabled by design)</span>
            </div>
          </div>

          {/* Strict Simulation Disclaimer */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-900 space-y-1.5">
            <div className="flex items-center space-x-1.5 font-bold text-amber-800">
              <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" />
              <span>Hackathon Prototype Notice</span>
            </div>
            <p className="text-[11px] leading-relaxed text-amber-800">
              This is a <strong>simulated payment</strong> for the hackathon prototype. No money will be charged, and no real UPI or card credentials are requested.
            </p>
          </div>

          {/* Action Button */}
          {!paymentSuccess ? (
            <button
              onClick={handleSimulatePayment}
              disabled={isProcessing}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 px-4 rounded-xl text-sm shadow-sm flex items-center justify-center space-x-2 transition-all cursor-pointer disabled:opacity-50"
            >
              {isProcessing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Simulating Transaction...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Simulate ₹100 Payment</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          ) : (
            <div className="space-y-2">
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 text-xs font-semibold flex items-center justify-center space-x-2 text-center">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>✓ Payment simulated successfully</span>
              </div>
              <p className="text-[11px] text-center text-slate-500 flex items-center justify-center space-x-1">
                <RefreshCw className="w-3 h-3 animate-spin" />
                <span>Generating your Digital QR Vendor Pass...</span>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}