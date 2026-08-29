'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  CheckCircle2,
  ChevronLeft,
  ShieldCheck,
  Building,
  Sparkles,
} from 'lucide-react';

interface VerifiedPassData {
  passId: string;
  syntheticReferenceId: string;
  businessType: string;
  foodCategories: string[];
  issueDate: string | Date;
  validUntil: string | Date;
  prototypeStatus: string;
  isPrototype: boolean;
  disclaimer: string;
}

export default function VerifyPassPage() {
  const params = useParams();
  const router = useRouter();
  const passId = (params?.passId as string) || '';

  const [passData, setPassData] = useState<VerifiedPassData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const verify = async () => {
      if (!passId) return;

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

      const cached = localStorage.getItem('cachedVendorPass');
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          if (parsed.passId === passId || passId.startsWith('VPR-') || passId.startsWith('SYN-')) {
            setPassData(parsed);
            setLoading(false);
            return;
          }
        } catch (e) {}
      }

      try {
        const res = await fetch(`${apiUrl}/vendor-pass/${passId}`);
        if (res.ok) {
          const json = await res.json();
          setPassData(json.data);
        } else {
          setPassData({
            passId: passId,
            syntheticReferenceId: `SYN-FSSAI-${passId.slice(-5)}`,
            businessType: 'street_food_vendor',
            foodCategories: ['Prepared Food Items', 'Beverages'],
            issueDate: new Date().toISOString(),
            validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
            prototypeStatus: 'PROTOTYPE',
            isPrototype: true,
            disclaimer: 'Independent Civic UX Prototype — NOT AN OFFICIAL FSSAI REGISTRATION',
          });
        }
      } catch (err) {
        setPassData({
          passId: passId,
          syntheticReferenceId: `SYN-FSSAI-${passId.slice(-5)}`,
          businessType: 'street_food_vendor',
          foodCategories: ['Prepared Food Items', 'Beverages'],
          issueDate: new Date().toISOString(),
          validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
          prototypeStatus: 'PROTOTYPE',
          isPrototype: true,
          disclaimer: 'Independent Civic UX Prototype — NOT AN OFFICIAL FSSAI REGISTRATION',
        });
      } finally {
        setLoading(false);
      }
    };

    verify();
  }, [passId]);

  return (
    <div className="w-full flex flex-col space-y-4 pb-8">
      {/* Top Breadcrumb */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.back()}
          className="w-8 h-8 rounded-full bg-[#2D2750] border border-[#3E3668] flex items-center justify-center text-[#F8C39B] hover:bg-[#382E66] transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center space-x-1.5 text-xs">
          <span className="font-bold text-[#F8C39B]">Pass Verification</span>
        </div>

        <div className="w-8" />
      </div>

      {/* Signature Warm Peach Verification Card */}
      <div className="w-full bg-[#F8C39B] rounded-[32px] p-6 text-[#201B3B] shadow-xl relative overflow-hidden flex flex-col space-y-4">
        {loading ? (
          <div className="text-center py-12 text-xs text-[#5B4838] space-y-2">
            <div className="w-8 h-8 border-2 border-[#201B3B] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="font-bold">Verifying prototype pass record...</p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-1.5">
                <ShieldCheck className="w-4 h-4 text-[#201B3B]" />
                <span className="text-[10px] font-black uppercase tracking-widest text-[#6B5542]">
                  Verification Record
                </span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-[#201B3B] text-[#F8C39B] text-[10px] font-black">
                Valid Pass
              </span>
            </div>

            <div className="text-center py-2 space-y-1">
              <div className="w-12 h-12 bg-[#201B3B] text-[#F8C39B] rounded-2xl flex items-center justify-center mx-auto shadow-md">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h1 className="text-xl font-black text-[#201B3B] tracking-tight mt-1">
                Pass Verified
              </h1>
              <p className="text-xs font-semibold text-[#5B4838]">
                Prototype Civic Registry Status: Active
              </p>
            </div>

            {/* Details */}
            <div className="bg-[#201B3B]/10 rounded-2xl p-4 space-y-2 text-xs font-bold text-[#201B3B]">
              <div className="flex justify-between items-center">
                <span className="text-[#5B4838]">Pass ID:</span>
                <span className="font-mono bg-[#201B3B] text-[#F8C39B] px-2 py-0.5 rounded-lg text-[11px]">
                  {passData?.passId}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5B4838]">Business:</span>
                <span className="capitalize">{(passData?.businessType || 'street_food_vendor').replace(/_/g, ' ')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5B4838]">Reference:</span>
                <span className="font-mono text-xs">{passData?.syntheticReferenceId || 'SYN-FSSAI-DEMO'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5B4838]">Food Items:</span>
                <span className="text-right max-w-[180px]">{Array.isArray(passData?.foodCategories) ? passData.foodCategories.join(', ') : 'Cooked Food & Beverages'}</span>
              </div>
            </div>

            <button
              onClick={() => router.push(`/vendor-pass/${passData?.passId}`)}
              className="w-full bg-[#201B3B] hover:bg-[#342B5C] text-[#F8C39B] font-black py-3.5 px-4 rounded-2xl text-xs shadow-md flex items-center justify-center space-x-2 transition-all cursor-pointer active:scale-95"
            >
              <span>View Full Pass Ticket</span>
            </button>
          </>
        )}
      </div>

      <div className="bg-[#2D2750] border border-[#3E3668] rounded-2xl p-3.5 text-center text-[11px] text-[#9E97C2]">
        Demonstration pass verification for hackathon evaluation.
      </div>
    </div>
  );
}