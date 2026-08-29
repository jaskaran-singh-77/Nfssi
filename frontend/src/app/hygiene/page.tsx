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
  ChevronLeft,
  Check,
} from 'lucide-react';

interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  mandatory: boolean;
}

const CHECKLIST_ITEMS: ChecklistItem[] = [
  {
    id: 'HY001',
    title: 'Food Protection',
    description: 'Keep all cooked food, tea leaves, and chutneys in covered containers.',
    icon: '🛡️',
    mandatory: true,
  },
  {
    id: 'HY002',
    title: 'Clean Preparation Area',
    description: 'Wipe countertops and wash utensils frequently with clean water.',
    icon: '✨',
    mandatory: true,
  },
  {
    id: 'HY003',
    title: 'Personal Hand Hygiene',
    description: 'Wash hands with soap before cooking and wear clean work apron.',
    icon: '🧼',
    mandatory: true,
  },
  {
    id: 'HY004',
    title: 'Safe Potable Water',
    description: 'Use verified potable water for cooking, tea, and washing cups.',
    icon: '💧',
    mandatory: true,
  },
  {
    id: 'HY005',
    title: 'Covered Waste Bin',
    description: 'Keep a covered trash bin for customers and food scraps.',
    icon: '🗑️',
    mandatory: true,
  },
  {
    id: 'HY006',
    title: 'Contamination Prevention',
    description: 'Store raw produce and detergents away from prepared food.',
    icon: '📦',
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

          const res = await apiFetch(`/applications/${appIdParam}/hygiene`);
          if (res.success && res.data?.items) {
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
      await apiFetch(`/applications/${applicationId}/hygiene`, {
        method: 'PATCH',
        body: JSON.stringify({
          completedItemIds: Array.from(completedIds),
        }),
      });
    } catch (e) {
      console.warn('Local fallback used for offline state');
    }

    setIsSubmitting(false);
    router.push(`/document?applicationId=${applicationId}`);
  };

  const completedCount = completedIds.size;
  const totalCount = CHECKLIST_ITEMS.length;
  const allCompleted = completedCount === totalCount;
  const progressPercent = Math.round((completedCount / totalCount) * 100);

  return (
    <div className="w-full flex flex-col space-y-4 pb-8">
      {/* Top Breadcrumb */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.push(`/review?applicationId=${applicationId}`)}
          className="w-8 h-8 rounded-full bg-[#2D2750] border border-[#3E3668] flex items-center justify-center text-[#F8C39B] hover:bg-[#382E66] transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center space-x-1.5 text-xs">
          <span className="text-[#9E97C2]">Step 3 / 4:</span>
          <span className="font-bold text-[#F8C39B]">Hygiene Audit</span>
        </div>

        <div className="w-8" />
      </div>

      {errorMsg && (
        <div className="p-3 bg-[#3D2036] border border-[#F67B92]/40 rounded-2xl text-[#FCE2CD] text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 text-[#F67B92] shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Signature Warm Peach Header Card */}
      <div className="w-full bg-[#F8C39B] rounded-[30px] p-5 text-[#201B3B] shadow-lg relative overflow-hidden flex flex-col space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-black uppercase tracking-widest text-[#6B5542]">
            Schedule 4 Cleanliness
          </span>
          <button
            onClick={selectAll}
            className="px-3 py-1 rounded-xl bg-[#201B3B] hover:bg-[#342A5E] text-[#F8C39B] text-[11px] font-black transition-colors cursor-pointer"
          >
            Mark All Safe
          </button>
        </div>

        <div className="flex items-end justify-between pt-1">
          <div>
            <h2 className="text-xl font-black text-[#201B3B] leading-tight">
              Self-Audit Checklist
            </h2>
            <p className="text-xs font-semibold text-[#5B4838]">
              {completedCount} of {totalCount} requirements satisfied
            </p>
          </div>

          <div className="text-right">
            <span className="text-2xl font-black text-[#201B3B]">{progressPercent}%</span>
          </div>
        </div>

        {/* Custom Progress Bar inside Peach Card */}
        <div className="w-full bg-[#201B3B]/15 h-2 rounded-full overflow-hidden">
          <div
            className="bg-[#201B3B] h-full transition-all duration-300 rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Checklist Interactive Tiles */}
      <div className="space-y-2">
        {CHECKLIST_ITEMS.map((item) => {
          const isChecked = completedIds.has(item.id);
          return (
            <div
              key={item.id}
              onClick={() => toggleItem(item.id)}
              className={`p-3.5 rounded-[22px] border transition-all cursor-pointer select-none flex items-center space-x-3 active:scale-[0.98] ${
                isChecked
                  ? 'bg-[#2D2750] border-[#F8C39B]/80 shadow-md ring-1 ring-[#F8C39B]/30'
                  : 'bg-[#231E40] border-[#38305F] opacity-85 hover:border-[#4B407A]'
              }`}
            >
              {/* Custom Animated Pill Slider Toggle (Matching Reference Sliders!) */}
              <div
                className={`w-12 h-6 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
                  isChecked ? 'bg-[#F8C39B] justify-end' : 'bg-[#38305F] justify-start'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full shadow-sm flex items-center justify-center transition-transform ${
                    isChecked ? 'bg-[#201B3B] text-[#F8C39B]' : 'bg-[#9E97C2] text-[#201B3B]'
                  }`}
                >
                  {isChecked ? <Check className="w-3 h-3 stroke-[3]" /> : null}
                </div>
              </div>

              {/* Title and details */}
              <div className="flex-1 min-w-0 space-y-0.5">
                <div className="flex items-center space-x-1.5">
                  <span className="text-sm">{item.icon}</span>
                  <h3 className={`text-xs font-bold ${isChecked ? 'text-white' : 'text-[#AFA7D4]'}`}>
                    {item.title}
                  </h3>
                </div>
                <p className="text-[10px] text-[#9E97C2] leading-tight">
                  {item.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Action Button */}
      <div className="pt-2">
        <button
          onClick={handleContinue}
          disabled={!allCompleted || isSubmitting}
          className={`w-full py-3.5 px-4 rounded-2xl font-black text-xs shadow-md flex items-center justify-center space-x-2 transition-all active:scale-95 ${
            allCompleted
              ? 'bg-[#F8C39B] hover:bg-[#FCE2CD] text-[#201B3B] cursor-pointer'
              : 'bg-[#2D2750] text-[#6E6696] cursor-not-allowed opacity-60'
          }`}
        >
          {isSubmitting ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin text-[#201B3B]" />
              <span>Saving Checklist...</span>
            </>
          ) : (
            <>
              <span>Continue to Stall Document ({completedCount}/{totalCount})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </>
          )}
        </button>

        {!allCompleted && (
          <p className="text-[10px] text-center text-[#9E97C2] mt-1.5">
            Please verify all {totalCount} hygiene points to continue
          </p>
        )}
      </div>
    </div>
  );
}