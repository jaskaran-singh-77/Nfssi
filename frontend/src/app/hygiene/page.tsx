'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch } from '../../lib/api';
import {
  ShieldCheck,
  Sparkles,
  Hand,
  Droplets,
  Trash2,
  Layers,
  ArrowRight,
  ShieldAlert,
  CheckCircle2,
  RefreshCw,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';

interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  iconName: string;
  mandatory: boolean;
}

const CHECKLIST_ITEMS: ChecklistItem[] = [
  {
    id: 'HY001',
    title: 'Food Protection',
    description: 'Keep all cooked food, chutneys, and tea ingredients in covered food-grade containers away from flies and roadside dust.',
    iconName: 'ShieldCheck',
    mandatory: true,
  },
  {
    id: 'HY002',
    title: 'Clean Preparation Area',
    description: 'Wipe countertops, cutting surfaces, spoons, and cooking utensils with clean sanitized cloths frequently.',
    iconName: 'Sparkles',
    mandatory: true,
  },
  {
    id: 'HY003',
    title: 'Personal & Hand Hygiene',
    description: 'Wear a clean apron, keep fingernails trimmed, and wash hands with soap and water before handling food.',
    iconName: 'Hand',
    mandatory: true,
  },
  {
    id: 'HY004',
    title: 'Safe Potable Water',
    description: 'Use only verified potable municipal tap water or sealed commercial water jars for cooking, beverages, and washing.',
    iconName: 'Droplets',
    mandatory: true,
  },
  {
    id: 'HY005',
    title: 'Covered Waste Management',
    description: 'Provide a pedal or lid-covered waste bin lined with garbage bags for customers and kitchen scraps, emptied daily.',
    iconName: 'Trash2',
    mandatory: true,
  },
  {
    id: 'HY006',
    title: 'Protection from Contamination',
    description: 'Keep raw vegetables and non-food cleaning chemicals completely isolated from cooked food items.',
    iconName: 'Layers',
    mandatory: true,
  },
];

export default function HygieneChecklistPage() {
  const router = useRouter();
  const [applicationId, setApplicationId] = useState<string>('demo-app-101');
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set(['HY001', 'HY004']));
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const initHygiene = async () => {
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        const appIdParam = params.get('applicationId') || localStorage.getItem('activeApplicationId');
        if (appIdParam) {
          setApplicationId(appIdParam);

          // Fetch actual checklist from backend
          const res = await apiFetch(`/applications/${appIdParam}/hygiene`);
          if (res.success && res.data?.items) {
            // Preselect any previously completed or default items
            const done = new Set<string>();
            res.data.items.forEach((item: any) => {
              if (item.completed) done.add(item.id);
            });
            if (done.size > 0) setCompletedIds(done);
          }
        }
      }
    };

    initHygiene();
  }, []);

  const toggleItem = (id: string) => {
    setCompletedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const selectAll = () => {
    setCompletedIds(new Set(CHECKLIST_ITEMS.map((item) => item.id)));
  };

  const handleContinue = async () => {
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await apiFetch(`/applications/${applicationId}/hygiene`, {
        method: 'PATCH',
        body: JSON.stringify({
          completedItemIds: Array.from(completedIds),
        }),
      });

      if (!res.success) {
        console.warn('Hygiene save warning:', res.error);
      }
    } catch (e) {
      console.warn('Using local fallback state for offline prototype flow');
    }

    setIsSubmitting(false);
    router.push(`/document?applicationId=${applicationId}`);
  };

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'ShieldCheck':
        return <ShieldCheck className="w-5 h-5 text-emerald-600" />;
      case 'Sparkles':
        return <Sparkles className="w-5 h-5 text-teal-600" />;
      case 'Hand':
        return <Hand className="w-5 h-5 text-blue-600" />;
      case 'Droplets':
        return <Droplets className="w-5 h-5 text-cyan-600" />;
      case 'Trash2':
        return <Trash2 className="w-5 h-5 text-amber-600" />;
      case 'Layers':
        return <Layers className="w-5 h-5 text-indigo-600" />;
      default:
        return <ShieldCheck className="w-5 h-5 text-emerald-600" />;
    }
  };

  const completedCount = completedIds.size;
  const totalCount = CHECKLIST_ITEMS.length;
  const allCompleted = completedCount === totalCount;
  const progressPercent = Math.round((completedCount / totalCount) * 100);

  return (
    <div className="w-full flex flex-col space-y-4 pb-12">
      {/* Progress Bar */}
      <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
        <span>Step 3 of 4: Hygiene Compliance</span>
        <span className="font-semibold text-emerald-600">
          {completedCount} / {totalCount} Completed ({progressPercent}%)
        </span>
      </div>
      <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
        <div
          className="bg-emerald-500 h-full transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {errorMsg && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Header Section */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-1.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-black uppercase tracking-wider text-slate-900">
            YOUR HYGIENE CHECKLIST
          </h2>
          <button
            onClick={selectAll}
            className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-2 py-1 rounded-md transition-colors"
          >
            Mark All Safe
          </button>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          Simple steps to prepare your food business safely. Confirm baseline cleanliness measures for your daily stall operations.
        </p>
      </div>

      {/* Checklist Cards */}
      <div className="space-y-2.5">
        {CHECKLIST_ITEMS.map((item) => {
          const isChecked = completedIds.has(item.id);
          return (
            <div
              key={item.id}
              onClick={() => toggleItem(item.id)}
              className={`p-3.5 rounded-xl border transition-all cursor-pointer select-none flex items-start space-x-3 ${
                isChecked
                  ? 'bg-white border-emerald-300 shadow-xs ring-1 ring-emerald-200'
                  : 'bg-white/80 border-slate-200 hover:border-slate-300'
              }`}
            >
              {/* Checkbox */}
              <div className="pt-0.5 shrink-0">
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => {}} // handled by parent onClick
                  className="w-5 h-5 rounded text-emerald-600 focus:ring-emerald-500 border-slate-300 cursor-pointer"
                />
              </div>

              {/* Content */}
              <div className="flex-1 space-y-0.5">
                <div className="flex items-center space-x-1.5">
                  {getIcon(item.iconName)}
                  <h3
                    className={`text-xs font-bold ${
                      isChecked ? 'text-emerald-950' : 'text-slate-800'
                    }`}
                  >
                    {item.title}
                  </h3>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Strict Civic UX Prototype Notice */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-900 flex items-start space-x-2">
        <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <div className="space-y-0.5 text-[11px] text-amber-800">
          <p className="font-bold">Independent Civic UX Prototype</p>
          <p>
            This self-audit checklist is for demonstration and guidance purposes. Completing this does not constitute official regulatory FSSAI certification.
          </p>
        </div>
      </div>

      {/* Continue Button */}
      <div className="pt-2">
        <button
          onClick={handleContinue}
          disabled={!allCompleted || isSubmitting}
          className={`w-full py-3.5 px-4 rounded-xl font-semibold text-sm shadow-sm flex items-center justify-center space-x-2 transition-all ${
            allCompleted
              ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-200 cursor-pointer'
              : 'bg-slate-200 text-slate-400 cursor-not-allowed opacity-75'
          }`}
        >
          {isSubmitting ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Saving Checklist...</span>
            </>
          ) : (
            <>
              <span>Continue ({completedCount}/{totalCount})</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>

        {!allCompleted && (
          <p className="text-[11px] text-center text-slate-500 mt-2">
            Please check all {totalCount} hygiene practices to continue
          </p>
        )}
      </div>
    </div>
  );
}