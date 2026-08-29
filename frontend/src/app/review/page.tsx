'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch } from '../../lib/api';
import { 
  CheckCircle2, 
  Edit3, 
  ArrowRight, 
  ShieldAlert, 
  Sparkles, 
  AlertCircle, 
  FileText,
  BadgeIndianRupee,
  RefreshCw,
  Info,
  ChevronLeft,
  Store,
  Receipt
} from 'lucide-react';

interface BusinessData {
  kind_of_business: string;
  food_categories: string[];
  business_description?: string;
  language?: string;
  missing_information?: string[];
}

interface EligibilityData {
  path: string;
  fee: number;
  currency: string;
  isPrototype: boolean;
  message?: string;
}

const BUSINESS_TYPE_OPTIONS = [
  { value: 'tea_stall', label: 'Tea Stall / Chai Point', icon: '☕' },
  { value: 'street_food_vendor', label: 'Street Food Vendor (Thela/Cart)', icon: '🍲' },
  { value: 'hawker', label: 'Mobile Hawker / Peddler', icon: '🛒' },
  { value: 'home_kitchen', label: 'Home Kitchen / Tiffin', icon: '🍱' },
  { value: 'petty_food_retailer', label: 'Petty Food Retailer', icon: '🏪' },
  { value: 'unknown', label: 'Other Food Vendor', icon: '🍽️' },
];

const DEFAULT_BUSINESS: BusinessData = {
  kind_of_business: 'street_food_vendor',
  food_categories: ['Prepared Street Food'],
  business_description: '',
  language: 'Hindi / Hinglish',
  missing_information: [
    'Designated municipal vending zone / street address',
    'Water source declaration (Potable / Municipal tap)',
    'Waste disposal arrangement',
  ],
};

export default function BusinessReviewPage() {
  const router = useRouter();
  const [applicationId, setApplicationId] = useState<string>('demo-app-101');
  const [business, setBusiness] = useState<BusinessData>(DEFAULT_BUSINESS);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [editBusinessType, setEditBusinessType] = useState<string>(DEFAULT_BUSINESS.kind_of_business);
  const [editCategories, setEditCategories] = useState<string>(DEFAULT_BUSINESS.food_categories.join(', '));
  const [editDescription, setEditDescription] = useState<string>(DEFAULT_BUSINESS.business_description || '');

  const [step, setStep] = useState<'review' | 'submitting' | 'eligibility'>('review');
  const [eligibility, setEligibility] = useState<EligibilityData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const initReview = async () => {
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        const appIdParam = params.get('applicationId') || localStorage.getItem('activeApplicationId');
        if (appIdParam) {
          setApplicationId(appIdParam);
        }

        const cachedBusiness =
          localStorage.getItem('extractedBusinessData') || localStorage.getItem('extractedBusiness');
        if (cachedBusiness) {
          try {
            const parsed = JSON.parse(cachedBusiness);
            if (parsed.kind_of_business || parsed.food_categories) {
              setBusiness(parsed);
              setEditBusinessType(parsed.kind_of_business || 'street_food_vendor');
              setEditCategories(parsed.food_categories?.join(', ') || '');
              setEditDescription(parsed.business_description || '');
            }
          } catch (e) {}
        }

        if (appIdParam && !appIdParam.startsWith('app-demo-')) {
          try {
            const res = await apiFetch(`/applications/${appIdParam}`);
            if (res.success && res.data?.businessDetails) {
              const app = res.data;
              const loaded: BusinessData = {
                kind_of_business: app.businessDetails.stallType || 'street_food_vendor',
                food_categories: app.businessDetails.foodCategory || ['Prepared Street Food'],
                business_description: app.businessDetails.description || '',
                language: app.voiceIntake?.detectedLanguage || 'Hindi / Hinglish',
                missing_information: DEFAULT_BUSINESS.missing_information,
              };
              setBusiness(loaded);
              setEditBusinessType(loaded.kind_of_business);
              setEditCategories(loaded.food_categories.join(', '));
              setEditDescription(loaded.business_description || '');
            }
          } catch (e) {}
        }
      }
    };

    initReview();
  }, []);

  const getBusinessMeta = (type: string) => {
    return BUSINESS_TYPE_OPTIONS.find((b) => b.value === type) || {
      value: type,
      label: type.replace(/_/g, ' ').toUpperCase(),
      icon: '🍲',
    };
  };

  const handleSaveEdit = () => {
    const splitCats = editCategories
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);

    setBusiness({
      ...business,
      kind_of_business: editBusinessType,
      food_categories: splitCats.length > 0 ? splitCats : ['Prepared Food Items'],
      business_description: editDescription,
    });
    setIsEditing(false);
  };

  const handleConfirmAndContinue = async () => {
    setStep('submitting');
    setErrorMsg(null);

    try {
      await apiFetch(`/applications/${applicationId}`, {
        method: 'PATCH',
        body: JSON.stringify({
          kind_of_business: business.kind_of_business,
          food_categories: business.food_categories,
          business_description: business.business_description,
        }),
      });

      const eligRes = await apiFetch(`/applications/${applicationId}/check-eligibility`, {
        method: 'POST',
      });

      if (eligRes.success && eligRes.data?.eligibility) {
        setEligibility(eligRes.data.eligibility);
      } else {
        setEligibility({
          path: 'basic_registration',
          fee: 100,
          currency: 'INR',
          isPrototype: true,
          message: 'Prototype Basic Registration pathway',
        });
      }

      setStep('eligibility');
    } catch (err: any) {
      setEligibility({
        path: 'basic_registration',
        fee: 100,
        currency: 'INR',
        isPrototype: true,
        message: 'Prototype Basic Registration pathway',
      });
      setStep('eligibility');
    }
  };

  const currentMeta = getBusinessMeta(business.kind_of_business);

  return (
    <div className="w-full flex flex-col space-y-4 pb-8">
      {/* Top Breadcrumb */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.push('/intake')}
          className="w-8 h-8 rounded-full bg-[#2D2750] border border-[#3E3668] flex items-center justify-center text-[#F8C39B] hover:bg-[#382E66] transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center space-x-1.5 text-xs">
          <span className="text-[#9E97C2]">Step 2 / 4:</span>
          <span className="font-bold text-[#F8C39B]">
            {step === 'eligibility' ? 'Eligibility' : 'Profile Review'}
          </span>
        </div>

        <div className="w-8" />
      </div>

      {errorMsg && (
        <div className="p-3 bg-[#3D2036] border border-[#F67B92]/40 rounded-2xl text-[#FCE2CD] text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 text-[#F67B92] shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {step !== 'eligibility' ? (
        <div className="space-y-4">
          {/* Signature Warm Peach Feature Voucher (Matching Reference Ticket) */}
          <div className="w-full bg-[#F8C39B] rounded-[30px] p-5 text-[#201B3B] shadow-lg relative overflow-hidden flex flex-col space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#6B5542]">
                Extracted Business Profile
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#201B3B]/10 text-[#201B3B] text-[10px] font-bold">
                ✓ AI Classified
              </span>
            </div>

            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-2xl bg-[#201B3B] text-2xl flex items-center justify-center text-white shadow-sm">
                  {currentMeta.icon}
                </div>
                <div>
                  <h2 className="text-base font-black text-[#201B3B] leading-tight">
                    {currentMeta.label}
                  </h2>
                  <p className="text-[11px] font-semibold text-[#5B4838]">
                    {business.language || 'Hindi / Hinglish'} Voice Intake
                  </p>
                </div>
              </div>

              {!isEditing && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="px-3 py-1.5 rounded-xl bg-[#201B3B] hover:bg-[#342A5E] text-[#F8C39B] text-xs font-bold flex items-center space-x-1 transition-colors cursor-pointer"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>Edit</span>
                </button>
              )}
            </div>
          </div>

          {/* Details Card */}
          <div className="bg-[#2D2750] rounded-[26px] p-4 border border-[#3E3668] space-y-3.5">
            {!isEditing ? (
              <>
                {/* Food Categories */}
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#9E97C2]">
                    Food Categories Identified
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {business.food_categories.map((cat, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center text-xs font-bold bg-[#221C42] text-[#FCE2CD] px-3 py-1 rounded-xl border border-[#3E3668]"
                      >
                        {cat}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Summary Transcript */}
                {business.business_description && (
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#9E97C2]">
                      Transcribed Context
                    </span>
                    <p className="text-xs text-[#E3E0F3] bg-[#221C42] p-3 rounded-2xl border border-[#3E3668] italic">
                      &ldquo;{business.business_description}&rdquo;
                    </p>
                  </div>
                )}

                {/* Confirmation Action */}
                <div className="pt-2">
                  <button
                    onClick={handleConfirmAndContinue}
                    disabled={step === 'submitting'}
                    className="w-full bg-[#F8C39B] hover:bg-[#FCE2CD] text-[#201B3B] font-black py-3.5 px-4 rounded-2xl text-xs shadow-md flex items-center justify-center space-x-2 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
                  >
                    {step === 'submitting' ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-[#201B3B]" />
                        <span>Evaluating Deterministic Rules...</span>
                      </>
                    ) : (
                      <>
                        <span>Confirm Profile &amp; Check Rules</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#201B3B]" />
                      </>
                    )}
                  </button>
                </div>
              </>
            ) : (
              /* Inline Edit Mode */
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-white mb-1">
                    Business Kind
                  </label>
                  <select
                    value={editBusinessType}
                    onChange={(e) => setEditBusinessType(e.target.value)}
                    className="w-full p-3 bg-[#221C42] border border-[#3E3668] rounded-xl text-xs font-bold text-white focus:outline-none focus:ring-1 focus:ring-[#F8C39B]"
                  >
                    {BUSINESS_TYPE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value} className="bg-[#221C42] text-white">
                        {opt.icon} {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-white mb-1">
                    Food Items (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={editCategories}
                    onChange={(e) => setEditCategories(e.target.value)}
                    className="w-full p-3 bg-[#221C42] border border-[#3E3668] rounded-xl text-xs font-bold text-white focus:outline-none focus:ring-1 focus:ring-[#F8C39B]"
                    placeholder="e.g. Tea & Chai, Samosa, Snacks"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-white mb-1">
                    Business Description
                  </label>
                  <textarea
                    rows={2}
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    className="w-full p-3 bg-[#221C42] border border-[#3E3668] rounded-xl text-xs font-bold text-white focus:outline-none focus:ring-1 focus:ring-[#F8C39B] resize-none"
                    placeholder="Describe your setup..."
                  />
                </div>

                <div className="flex items-center space-x-2 pt-1">
                  <button
                    onClick={() => setIsEditing(false)}
                    className="flex-1 py-3 px-3 bg-[#221C42] hover:bg-[#342B5C] border border-[#3E3668] rounded-xl text-xs font-bold text-[#9E97C2]"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveEdit}
                    className="flex-1 py-3 px-3 bg-[#F8C39B] hover:bg-[#FCE2CD] text-[#201B3B] font-black rounded-xl text-xs shadow-xs"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Step: ELIGIBILITY TICKET UI (Matching Receipt Cutout from Screenshot!) */
        <div className="space-y-4">
          <div className="w-full bg-[#F8C39B] rounded-[30px] p-6 text-[#201B3B] shadow-xl relative overflow-hidden flex flex-col space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#6B5542]">
                Statutory Evaluation
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#201B3B] text-[#F8C39B] text-[10px] font-black">
                ₹{eligibility?.fee ?? 100} / Year
              </span>
            </div>

            <div>
              <span className="text-xs font-bold text-[#5B4838]">Determined Regulatory Pathway</span>
              <h2 className="text-2xl font-black text-[#201B3B] tracking-tight mt-0.5">
                Basic Registration
              </h2>
            </div>

            <div className="bg-[#201B3B]/10 rounded-2xl p-3.5 space-y-2 text-xs text-[#201B3B]">
              <div className="flex justify-between font-bold">
                <span className="text-[#5B4838]">Turnover Tier:</span>
                <span>Petty FBO (&le; ₹12L / yr)</span>
              </div>
              <div className="flex justify-between font-bold">
                <span className="text-[#5B4838]">Official Form:</span>
                <span>Schedule 4 Form A</span>
              </div>
              <div className="flex justify-between font-bold">
                <span className="text-[#5B4838]">Category:</span>
                <span className="capitalize">{business.kind_of_business.replace(/_/g, ' ')}</span>
              </div>
            </div>

            <button
              onClick={() => router.push(`/hygiene?applicationId=${applicationId}`)}
              className="w-full bg-[#201B3B] hover:bg-[#342B5C] text-[#F8C39B] font-black py-3.5 px-4 rounded-2xl text-xs shadow-md flex items-center justify-center space-x-2 transition-all cursor-pointer active:scale-95"
            >
              <span>Next: Schedule 4 Hygiene Checklist</span>
              <ArrowRight className="w-4 h-4 text-[#F8C39B]" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}