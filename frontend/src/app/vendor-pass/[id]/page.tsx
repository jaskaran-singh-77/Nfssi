'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { QRCodeSVG } from 'qrcode.react';
import { apiFetch } from '../../../lib/api';
import {
  ExternalLink,
  Download,
  Share2,
  Sparkles,
  ChevronLeft,
  CheckCircle2,
  QrCode,
  ShieldCheck,
} from 'lucide-react';

interface VendorPassData {
  passId: string;
  syntheticReferenceId: string;
  businessType: string;
  foodCategories: string[];
  issueDate?: string | Date;
  validUntil?: string | Date;
  prototypeStatus: string;
  isPrototype: boolean;
  disclaimer: string;
  qrPayload: {
    type: string;
    passId: string;
    applicationId: string;
    status: string;
  };
}

export default function VendorPassDetailPage() {
  const params = useParams();
  const router = useRouter();
  const applicationId = (params?.id as string) || 'demo-app-101';

  const [passData, setPassData] = useState<VendorPassData>({
    passId: 'VPR-2026-8F72K',
    syntheticReferenceId: 'SYN-FSSAI-7K92P',
    businessType: 'tea_stall',
    foodCategories: ['Tea & Hot Beverages', 'Prepared Snacks / Samosa'],
    issueDate: new Date(),
    validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
    prototypeStatus: 'PROTOTYPE',
    isPrototype: true,
    disclaimer:
      'Independent Civic UX Prototype — NOT AN OFFICIAL FSSAI REGISTRATION — NOT A GOVERNMENT-ISSUED DOCUMENT',
    qrPayload: {
      type: 'DEMO_VENDOR_PASS',
      passId: 'VPR-2026-8F72K',
      applicationId: applicationId,
      status: 'PROTOTYPE',
    },
  });

  useEffect(() => {
    const fetchPass = async () => {
      try {
        const res = await apiFetch(`/applications/${applicationId}/pass`);
        if (res.success && res.data) {
          setPassData(res.data);
        } else {
          const cached = localStorage.getItem('cachedVendorPass');
          if (cached) {
            setPassData(JSON.parse(cached));
          }
        }
      } catch (err) {
        const cached = localStorage.getItem('cachedVendorPass');
        if (cached) {
          try {
            setPassData(JSON.parse(cached));
          } catch (e) {}
        }
      }
    };

    fetchPass();
  }, [applicationId]);

  const qrString = JSON.stringify(passData.qrPayload);

  return (
    <div className="w-full flex flex-col space-y-4 pb-8">
      {/* Top Breadcrumb */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.push('/')}
          className="w-8 h-8 rounded-full bg-[#2D2750] border border-[#3E3668] flex items-center justify-center text-[#F8C39B] hover:bg-[#382E66] transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center space-x-1.5 text-xs">
          <span className="font-bold text-[#F8C39B]">Digital Vendor Pass</span>
        </div>

        <button
          onClick={() => window.print()}
          className="w-8 h-8 rounded-full bg-[#2D2750] border border-[#3E3668] flex items-center justify-center text-[#F8C39B] hover:bg-[#382E66] transition-colors cursor-pointer"
        >
          <Download className="w-4 h-4" />
        </button>
      </div>

      {/* Signature Warm Peach Digital Vendor Pass Ticket (Matching Reference Screen!) */}
      <div className="w-full bg-[#F8C39B] rounded-[32px] p-6 text-[#201B3B] shadow-xl relative overflow-hidden flex flex-col space-y-4">
        {/* Pass Top Banner */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1.5">
            <ShieldCheck className="w-4 h-4 text-[#201B3B]" />
            <span className="text-[10px] font-black uppercase tracking-widest text-[#6B5542]">
              Civic Pass Prototype
            </span>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-[#201B3B] text-[#F8C39B] text-[10px] font-black">
            Active Verified
          </span>
        </div>

        {/* Header Title */}
        <div>
          <h1 className="text-2xl font-black text-[#201B3B] tracking-tight leading-tight">
            Digital Vendor Pass
          </h1>
          <p className="text-xs font-semibold text-[#5B4838]">
            Schedule 4 Basic Registration Simulation
          </p>
        </div>

        {/* QR Code Container */}
        <div className="p-5 bg-white rounded-3xl shadow-sm border border-[#201B3B]/10 flex flex-col items-center justify-center space-y-2">
          <QRCodeSVG
            value={qrString}
            size={160}
            level="M"
            includeMargin={false}
          />
          <span className="text-[10px] font-mono text-[#201B3B]/70 font-bold">
            Scan to simulate civic verification
          </span>
        </div>

        {/* Pass Details */}
        <div className="bg-[#201B3B]/10 rounded-2xl p-4 space-y-2 text-xs font-bold text-[#201B3B]">
          <div className="flex justify-between items-center">
            <span className="text-[#5B4838]">Pass ID:</span>
            <span className="font-mono bg-[#201B3B] text-[#F8C39B] px-2 py-0.5 rounded-lg text-[11px]">
              {passData.passId}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#5B4838]">Business:</span>
            <span className="capitalize">{(passData.businessType || 'street_food_vendor').replace(/_/g, ' ')}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#5B4838]">Reference:</span>
            <span className="font-mono text-xs">{passData.syntheticReferenceId || 'SYN-FSSAI-7K92P'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#5B4838]">Validity:</span>
            <span>1 Year (Prototype)</span>
          </div>
        </div>

        {/* Action Button inside Ticket */}
        <button
          onClick={() => router.push(`/verify-pass/${passData.passId}`)}
          className="w-full bg-[#201B3B] hover:bg-[#342B5C] text-[#F8C39B] font-black py-4 px-4 rounded-2xl text-xs shadow-md flex items-center justify-center space-x-2 transition-all cursor-pointer active:scale-95"
        >
          <ExternalLink className="w-4 h-4 text-[#F8C39B]" />
          <span>Launch Verification Inspector View</span>
        </button>
      </div>

      {/* Strict Prototype Civic Disclaimer */}
      <div className="bg-[#2D2750] border border-[#3E3668] rounded-2xl p-3.5 text-center space-y-1">
        <p className="text-[10px] font-bold text-[#F8C39B] uppercase tracking-wider">
          Independent Civic UX Demonstration
        </p>
        <p className="text-[10px] text-[#9E97C2]">
          This is an educational prototype and is NOT an official government registration.
        </p>
      </div>
    </div>
  );
}