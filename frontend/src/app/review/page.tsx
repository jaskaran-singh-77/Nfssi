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
  Info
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
  { value: 'home_kitchen', label: 'Home Kitchen / Tiffin', icon: '🍳' },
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

  // Step state: 'review' | 'submitting' | 'eligibility'
  const [step, setStep] = useState<'review' | 'submitting' | 'eligibility'>('review');
  const [eligibility, setEligibility] = useState<EligibilityData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Read URL params or localStorage for existing application ID and load data
  useEffect(() => {
    const initReview = async () => {
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        const appIdParam = params.get('applicationId') || localStorage.getItem('activeApplicationId');
        if (appIdParam) {
          setApplicationId(appIdParam);
        }

        // PRIORITY 1: Always load from localStorage first (works even when DB is offline)
        // This is set by the intake page immediately after AI extraction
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
          } catch (e) {
            // ignore parse errors, keep default
          }
        }

        // PRIORITY 2: Try to load fresher data from backend (only overrides if successful)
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
          } catch (e) {
            // backend offline — localStorage data is already loaded above, continue
          }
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
      // 1. Confirm business review
      await apiFetch(`/applications/${applicationId}`, {
        method: 'PATCH',
        body: JSON.stringify({
          kind_of_business: business.kind_of_business,
          food_categories: business.food_categories,
          business_description: business.business_description,
        }),
      });

      // 2. Call eligibility check endpoint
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
      console.warn('Review confirmation note:', err.message);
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
    <div className="w-full flex flex-col space-y-4 pb-12">
      {/* Progress Bar */}
      <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
        <span>Step 2 of 4: Business Review</span>
        <span className="font-semibold text-emerald-600">
          {step === 'eligibility' ? 'Eligibility Computed' : 'Verification'}
        </span>
      </div>
      <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
        <div 
          className="bg-emerald-500 h-full transition-all duration-300"
          style={{ width: step === 'eligibility' ? '66%' : '40%' }}
        />
      </div>

      {errorMsg && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Main Review Card */}
      {step !== 'eligibility' ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          {/* Card Header */}
          <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border-b border-emerald-100 p-4">
            <div className="flex items-center space-x-2 text-emerald-800">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <h2 className="text-xs font-bold uppercase tracking-wider">
                We Understood Your Business
              </h2>
            </div>
            <p className="text-slate-600 text-xs mt-1">
              AI converted your spoken words into structured business profile. Please verify before continuing.
            </p>
          </div>

          <div className="p-4 space-y-4">
            {!isEditing ? (
              <>
                {/* Visual Category Badge */}
                <div className="flex items-start justify-between bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                  <div className="flex items-center space-x-3">
                    <span className="text-3xl p-2 bg-white rounded-xl shadow-xs border border-slate-200">
                      {currentMeta.icon}
                    </span>
                    <div>
                      <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                        Business Category
                      </span>
                      <h3 className="text-base font-bold text-slate-800 leading-tight">
                        {currentMeta.label}
                      </h3>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1.5 rounded-lg border border-emerald-200 transition-colors flex items-center space-x-1"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                </div>

                {/* Food Categories */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Food & Items Served
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {business.food_categories.map((cat, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center text-xs font-medium bg-slate-100 text-slate-700 px-3 py-1 rounded-full border border-slate-200"
                      >
                        {cat}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Description */}
                {business.business_description && (
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Summary
                    </label>
                    <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100 italic">
                      &ldquo;{business.business_description}&rdquo;
                    </p>
                  </div>
                )}

                {/* Detected Language */}
                <div className="flex items-center justify-between text-xs py-2 border-t border-slate-100 text-slate-500">
                  <span>Input Language Detected:</span>
                  <span className="font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                    {business.language || 'Hindi / Hinglish'}
                  </span>
                </div>

                {/* Missing Info Hints */}
                {business.missing_information && business.missing_information.length > 0 && (
                  <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-3 text-xs text-amber-900 space-y-1">
                    <div className="flex items-center space-x-1.5 font-semibold text-amber-800">
                      <Info className="w-3.5 h-3.5" />
                      <span>Additional details for pass issuance:</span>
                    </div>
                    <ul className="list-disc list-inside space-y-0.5 text-[11px] text-amber-700">
                      {business.missing_information.map((info, idx) => (
                        <li key={idx}>{info}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="pt-2 flex flex-col space-y-2">
                  <button
                    onClick={handleConfirmAndContinue}
                    disabled={step === 'submitting'}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 px-4 rounded-xl shadow-sm hover:shadow transition-all flex items-center justify-center space-x-2 text-sm disabled:opacity-50"
                  >
                    {step === 'submitting' ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Evaluating Pathway...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Confirm & Continue</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="w-full py-2.5 text-xs text-slate-600 hover:text-slate-900 font-medium text-center"
                  >
                    Need to modify details? Click to Edit
                  </button>
                </div>
              </>
            ) : (
              /* Inline Edit Mode */
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Select Kind of Business
                  </label>
                  <select
                    value={editBusinessType}
                    onChange={(e) => setEditBusinessType(e.target.value)}
                    className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-medium text-slate-800 focus:outline-emerald-500"
                  >
                    {BUSINESS_TYPE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.icon} {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Food Categories (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={editCategories}
                    onChange={(e) => setEditCategories(e.target.value)}
                    className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-medium text-slate-800 focus:outline-emerald-500"
                    placeholder="e.g. Tea & Chai, Samosa, Snacks"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Business Summary
                  </label>
                  <textarea
                    rows={3}
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-medium text-slate-800 focus:outline-emerald-500"
                    placeholder="Describe your setup..."
                  />
                </div>

                <div className="flex items-center space-x-2 pt-2">
                  <button
                    onClick={() => setIsEditing(false)}
                    className="flex-1 py-2.5 px-3 border border-slate-300 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveEdit}
                    className="flex-1 py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-xs"
                  >
                    Save & Update
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Step 6: ELIGIBILITY UI */
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-5">
            <div className="flex items-center space-x-2 text-emerald-600">
              <CheckCircle2 className="w-5 h-5" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Deterministic Rule Evaluation
              </span>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500">Your prototype pathway</p>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight mt-0.5">
                Basic Registration
              </h2>
              <div className="mt-3 flex items-baseline space-x-2 bg-emerald-50 border border-emerald-200/80 p-3.5 rounded-xl">
                <BadgeIndianRupee className="w-6 h-6 text-emerald-700 self-center" />
                <span className="text-3xl font-black text-emerald-800">₹{eligibility?.fee ?? 100}</span>
                <span className="text-xs font-medium text-emerald-700">/ year (statutory fee simulation)</span>
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-600 border-t border-slate-100 pt-3">
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-500">Business Classification:</span>
                <span className="font-semibold text-slate-800 capitalize">
                  {business.kind_of_business.replace(/_/g, ' ')}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-500">Turnover Category:</span>
                <span className="font-semibold text-slate-800">Petty FBO (&lt; ₹12 Lakhs/year)</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Statutory Form:</span>
                <span className="font-semibold text-emerald-700">Form A (Basic Registration)</span>
              </div>
            </div>

            {/* Strict Prototype Civic Disclaimer Box */}
            <div className="bg-amber-50 border border-amber-300 rounded-xl p-3.5 text-xs text-amber-900 space-y-1.5">
              <div className="flex items-center space-x-1.5 font-bold text-amber-800">
                <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" />
                <span>Independent Civic UX Prototype</span>
              </div>
              <p className="text-[11px] leading-relaxed text-amber-800 font-medium">
                Prototype fee simulation. This is an educational demonstration prototype and is <strong>not an official FSSAI registration</strong> or government agency endorsement.
              </p>
            </div>

            <button
              onClick={() => router.push(`/hygiene?applicationId=${applicationId}`)}
              className="w-full bg-slate-900 hover:bg-black text-white font-semibold py-3 px-4 rounded-xl text-sm shadow flex items-center justify-center space-x-2 transition-colors cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              <span>Next: Hygiene Checklist & Document</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}