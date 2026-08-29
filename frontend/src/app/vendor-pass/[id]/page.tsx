'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { QRCodeSVG } from 'qrcode.react';
import { apiFetch } from '../../../lib/api';
import {
  ShieldAlert,
  CheckCircle2,
  ExternalLink,
  Download,
  Share2,
  Store,
  Calendar,
  Layers,
  Sparkles,
  QrCode,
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

  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchPass = async () => {
      try {
        const res = await apiFetch(`/applications/${applicationId}/pass`);
        if (res.success && res.data) {
          setPassData(res.data);
        } else {
          // Check localStorage cache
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
      } finally {
        setLoading(false);
      }
    };

    fetchPass();
  }, [applicationId]);

  const qrString = JSON.stringify(passData.qrPayload);

  return (
    <div className="w-full flex flex-col space-y-4 pb-12">
      {/* Header Banner */}
      <div className="text-center space-y-1">
        <div className="inline-flex items-center space-x-1.5 bg-emerald-100 text-emerald-800 text-[11px] font-bold px-3 py-1 rounded-full">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          <span>PASS GENERATED SUCCESSFULLY</span>
        </div>
        <h2 className="text-lg font-black text-slate-900 tracking-tight">
          Your Digital Vendor Pass
        </h2>
        <p className="text-xs text-slate-500">
          Scannable civic UX prototype pass for mobile display
        </p>
      </div>

      {/* Main Digital Pass Card */}
      <div className="w-full bg-white rounded-3xl border-2 border-slate-800 shadow-xl overflow-hidden flex flex-col relative">
        {/* Pass Top Header */}
        <div className="bg-slate-900 text-white p-4 text-center space-y-0.5">
          <div className="flex items-center justify-between text-[10px] font-bold text-emerald-400 uppercase tracking-widest">
            <span>STREET SANITATION</span>
            <span>PROTOTYPE ONLY</span>
          </div>
          <h1 className="text-xl font-black tracking-tight text-white mt-1">
            VENDOR PASS
          </h1>
          <p className="text-[11px] text-slate-400 font-semibold tracking-wider">
            DEMO / PROTOTYPE
          </p>
        </div>

        {/* QR Code Section */}
        <div className="p-6 bg-slate-50 border-b border-dashed border-slate-300 flex flex-col items-center justify-center space-y-2">
          <div className="p-3.5 bg-white rounded-2xl shadow-sm border border-slate-200">
            <QRCodeSVG
              value={qrString}
              size={180}
              level="M"
              includeMargin={false}
            />
          </div>
          <span className="text-[10px] font-mono text-slate-500 font-medium">
            Scan to view prototype verification
          </span>
        </div>

        {/* Pass Details */}
        <div className="p-5 space-y-3.5 bg-white text-xs">
          {/* Pass ID */}
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <span className="text-slate-500 font-medium">Pass ID</span>
            <span className="font-mono font-black text-slate-900 text-sm bg-slate-100 px-2 py-0.5 rounded">
              {passData.passId}
            </span>
          </div>

          {/* Business Category */}
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <span className="text-slate-500 font-medium">Business</span>
            <span className="font-bold text-slate-800 capitalize">
              {(passData.businessType || 'street_food_vendor').replace(/_/g, ' ')}
            </span>
          </div>

          {/* Food Categories */}
          <div className="flex justify-between items-start pb-2 border-b border-slate-100">
            <span className="text-slate-500 font-medium">Food Category</span>
            <div className="text-right font-medium text-slate-800 space-y-0.5">
              {(Array.isArray(passData.foodCategories) ? passData.foodCategories : ['Cooked Food & Beverages']).map((cat, idx) => (
                <div key={idx} className="text-[11px]">
                  {cat}
                </div>
              ))}
            </div>
          </div>

          {/* Reference ID */}
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <span className="text-slate-500 font-medium">Reference</span>
            <span className="font-mono font-bold text-emerald-700 text-xs">
              {passData.syntheticReferenceId}
            </span>
          </div>

          {/* Status */}
          <div className="flex justify-between items-center">
            <span className="text-slate-500 font-medium">Status</span>
            <span className="inline-flex items-center space-x-1 text-[11px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
              <span>PROTOTYPE</span>
            </span>
          </div>
        </div>

        {/* Strict Civic Prototype Disclaimer Footer */}
        <div className="bg-amber-50 p-3.5 border-t border-amber-200 text-center space-y-1">
          <p className="text-[11px] font-bold text-amber-900 uppercase tracking-wider">
            Independent Civic UX Prototype
          </p>
          <p className="text-[10px] text-amber-800 leading-tight">
            NOT AN OFFICIAL FSSAI REGISTRATION &bull; NOT A GOVERNMENT-ISSUED DOCUMENT
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-2 pt-1">
        <button
          onClick={() => router.push(`/verify-pass/${passData.passId}`)}
          className="w-full bg-slate-900 hover:bg-black text-white font-bold py-3.5 px-4 rounded-xl text-sm shadow flex items-center justify-center space-x-2 transition-colors cursor-pointer"
        >
          <ExternalLink className="w-4 h-4" />
          <span>Verify Prototype Pass</span>
        </button>

        <button
          onClick={() => window.print()}
          className="w-full bg-white hover:bg-slate-50 text-slate-700 font-semibold py-2.5 px-4 rounded-xl text-xs border border-slate-300 flex items-center justify-center space-x-1.5 transition-colors"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Print / Save Pass</span>
        </button>
      </div>
    </div>
  );
}