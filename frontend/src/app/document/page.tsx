'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch } from '../../lib/api';
import {
  Upload,
  FileCheck,
  Crop,
  ShieldAlert,
  CheckCircle2,
  RotateCcw,
  ArrowRight,
  RefreshCw,
  AlertCircle,
  FileText,
  ChevronLeft,
  Camera,
} from 'lucide-react';

export default function DocumentUploadPage() {
  const router = useRouter();
  const [applicationId, setApplicationId] = useState<string>('demo-app-101');
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [isCropping, setIsCropping] = useState<boolean>(false);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [cropConfirmed, setCropConfirmed] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [confirmedDocRef, setConfirmedDocRef] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const appIdParam = params.get('applicationId') || localStorage.getItem('activeApplicationId');
      if (appIdParam) {
        setApplicationId(appIdParam);
      }
    }
  }, []);

  const handleUseDemoDocument = () => {
    setErrorMsg(null);
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 400;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Synthetic Stall Premise Photo Graphic
    ctx.fillStyle = '#201B3B';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#F8C39B';
    ctx.lineWidth = 4;
    ctx.strokeRect(15, 15, canvas.width - 30, canvas.height - 30);

    ctx.fillStyle = '#F8C39B';
    ctx.fillRect(15, 15, canvas.width - 30, 50);

    ctx.fillStyle = '#201B3B';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('STALL PREMISE VERIFICATION PHOTO', canvas.width / 2, 46);

    // Stall icon graphic mockup
    ctx.fillStyle = '#FCE2CD';
    ctx.font = '52px sans-serif';
    ctx.fillText('☕ 🍲', canvas.width / 2, 160);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('STALL: Chai Point & Street Snacks Unit A-1', 40, 240);
    ctx.fillText('ZONE: Municipal Vending Zone 3 (Demonstration Data)', 40, 270);
    ctx.fillText('WATER & WASTE: Declared Compliant (Schedule 4)', 40, 300);
    ctx.fillText(`TIMESTAMP: ${new Date().toLocaleDateString('en-IN')}`, 40, 330);

    // Watermark
    ctx.fillStyle = '#F8C39B';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('INDEPENDENT CIVIC UX PROTOTYPE — EDUCATIONAL DEMO ONLY', canvas.width / 2, 375);

    const dataUrl = canvas.toDataURL('image/png');
    setImageSrc(dataUrl);
    setCropConfirmed(false);
    setIsCropping(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setErrorMsg('Please upload a valid image (JPEG, PNG, or WebP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('File size exceeds 5MB limit.');
      return;
    }

    setErrorMsg(null);
    const reader = new FileReader();
    reader.onload = () => {
      setImageSrc(reader.result as string);
      setCropConfirmed(false);
      setIsCropping(false);
    };
    reader.readAsDataURL(file);
  };

  const handleApplyCrop = () => {
    if (!imageSrc) return;

    const img = new Image();
    img.src = imageSrc;
    img.onload = () => {
      const canvas = canvasRef.current || document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const targetWidth = 500;
      const targetHeight = 350;
      canvas.width = targetWidth;
      canvas.height = targetHeight;

      const scale = zoomLevel;
      const sw = img.width / scale;
      const sh = img.height / scale;
      const sx = (img.width - sw) / 2;
      const sy = (img.height - sh) / 2;

      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetWidth, targetHeight);

      const croppedUrl = canvas.toDataURL('image/png');
      setImageSrc(croppedUrl);
      setCropConfirmed(true);
      setIsCropping(false);
    };
  };

  const handleConfirmDocument = async () => {
    if (!imageSrc) return;

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await apiFetch(`/applications/${applicationId}/document`, {
        method: 'POST',
        body: JSON.stringify({
          documentTitle: 'Confirmed Synthetic Stall Premise Photo',
          fileData: imageSrc,
          mimeType: 'image/png',
          isSynthetic: true,
        }),
      });

      if (res.success && res.data?.document) {
        setConfirmedDocRef(res.data.document.applicationRefNumber);
      } else {
        setConfirmedDocRef(`SYN-DOC-${Date.now().toString().slice(-6)}`);
      }
    } catch (e) {
      setConfirmedDocRef(`SYN-DOC-${Date.now().toString().slice(-6)}`);
    }

    setIsSubmitting(false);
  };

  return (
    <div className="w-full flex flex-col space-y-4 pb-8">
      {/* Top Breadcrumb */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.push(`/hygiene?applicationId=${applicationId}`)}
          className="w-8 h-8 rounded-full bg-[#2D2750] border border-[#3E3668] flex items-center justify-center text-[#F8C39B] hover:bg-[#382E66] transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center space-x-1.5 text-xs">
          <span className="text-[#9E97C2]">Step 4 / 4:</span>
          <span className="font-bold text-[#F8C39B]">Premise Photo</span>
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
      <div className="w-full bg-[#F8C39B] rounded-[30px] p-5 text-[#201B3B] shadow-lg relative overflow-hidden flex flex-col space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-black uppercase tracking-widest text-[#6B5542]">
            Premise Verification
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-[#201B3B] text-[#F8C39B] text-[10px] font-black">
            Demo Photo
          </span>
        </div>

        <h2 className="text-xl font-black text-[#201B3B] leading-tight">
          Stall Premise Verification
        </h2>
        <p className="text-xs font-semibold text-[#5B4838]">
          Attach a synthetic stall premise photo or sample demo document for the simulation pass.
        </p>
      </div>

      {!confirmedDocRef ? (
        <div className="bg-[#2D2750] rounded-[26px] p-4 border border-[#3E3668] space-y-4">
          {!imageSrc ? (
            <div className="space-y-3">
              <button
                onClick={handleUseDemoDocument}
                className="w-full p-4 bg-[#F8C39B] hover:bg-[#FCE2CD] text-[#201B3B] rounded-2xl text-center space-y-1.5 transition-all cursor-pointer shadow-md active:scale-95 group"
              >
                <div className="w-10 h-10 bg-[#201B3B] text-[#F8C39B] rounded-xl mx-auto flex items-center justify-center shadow-xs">
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xs font-black text-[#201B3B]">
                    Generate Synthetic Demo Stall Photo
                  </h3>
                  <p className="text-[10px] font-semibold text-[#5B4838]">
                    One-click sample document placeholder
                  </p>
                </div>
              </button>

              <div className="relative flex items-center justify-center">
                <div className="border-t border-[#3E3668] w-full" />
                <span className="bg-[#2D2750] px-2 text-[10px] text-[#9E97C2] font-bold uppercase">
                  or
                </span>
                <div className="border-t border-[#3E3668] w-full" />
              </div>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full p-3.5 bg-[#231E40] hover:bg-[#342B5C] border border-[#3E3668] rounded-2xl text-center space-y-1 transition-colors cursor-pointer"
              >
                <Upload className="w-5 h-5 text-[#F8C39B] mx-auto" />
                <h3 className="text-xs font-bold text-white">
                  Upload Stall Photo / Image
                </h3>
                <p className="text-[10px] text-[#9E97C2]">
                  JPEG, PNG, or WebP (Max 5MB)
                </p>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>
          ) : (
            <div className="space-y-3">
              <div className="relative border border-[#3E3668] rounded-2xl overflow-hidden bg-[#201B3B] flex items-center justify-center p-2">
                <img
                  src={imageSrc}
                  alt="Synthetic Document Preview"
                  className="max-h-56 object-contain w-full rounded-xl"
                />
              </div>

              {isCropping ? (
                <div className="p-3 bg-[#221C42] border border-[#3E3668] rounded-xl space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-white">
                    <span>Crop / Scale Adjust:</span>
                    <span className="text-[#F8C39B]">{zoomLevel.toFixed(1)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.8"
                    max="1.8"
                    step="0.1"
                    value={zoomLevel}
                    onChange={(e) => setZoomLevel(parseFloat(e.target.value))}
                    className="w-full accent-[#F8C39B]"
                  />
                  <div className="flex items-center space-x-2 pt-1">
                    <button
                      onClick={() => setIsCropping(false)}
                      className="flex-1 py-2 text-xs border border-[#3E3668] rounded-xl text-[#9E97C2]"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleApplyCrop}
                      className="flex-1 py-2 text-xs bg-[#F8C39B] text-[#201B3B] rounded-xl font-black"
                    >
                      Apply Crop
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setIsCropping(true)}
                    className="flex-1 py-2 px-3 bg-[#231E40] hover:bg-[#342B5C] text-white rounded-xl text-xs font-bold border border-[#3E3668] flex items-center justify-center space-x-1.5"
                  >
                    <Crop className="w-3.5 h-3.5 text-[#F8C39B]" />
                    <span>Crop / Frame</span>
                  </button>
                  <button
                    onClick={() => {
                      setImageSrc(null);
                      setCropConfirmed(false);
                    }}
                    className="py-2 px-3 bg-[#231E40] hover:bg-[#342B5C] text-[#9E97C2] rounded-xl text-xs font-bold border border-[#3E3668] flex items-center justify-center space-x-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Change</span>
                  </button>
                </div>
              )}

              <button
                onClick={handleConfirmDocument}
                disabled={isSubmitting}
                className="w-full bg-[#F8C39B] hover:bg-[#FCE2CD] text-[#201B3B] font-black py-3.5 px-4 rounded-2xl text-xs shadow-md flex items-center justify-center space-x-2 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-[#201B3B]" />
                    <span>Saving Synthetic Document...</span>
                  </>
                ) : (
                  <>
                    <span>Confirm Document &amp; Continue</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#201B3B]" />
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-[#2D2750] rounded-[26px] p-5 border border-[#3E3668] space-y-4 text-center">
          <div className="w-12 h-12 bg-[#F8C39B] text-[#201B3B] rounded-2xl flex items-center justify-center mx-auto shadow-md">
            <FileCheck className="w-6 h-6" />
          </div>

          <div className="space-y-1">
            <h3 className="text-base font-black text-white">
              Synthetic Document Confirmed
            </h3>
            <p className="text-xs text-[#9E97C2]">
              Application Ref:{' '}
              <span className="font-mono font-bold text-[#F8C39B]">
                {confirmedDocRef}
              </span>
            </p>
          </div>

          <div className="p-3 bg-[#221C42] rounded-2xl border border-[#3E3668] text-xs space-y-1.5 text-left">
            <div className="flex justify-between">
              <span className="text-[#9E97C2]">Type:</span>
              <span className="font-bold text-white">Synthetic Stall Premise Photo</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#9E97C2]">Compliance Audit:</span>
              <span className="font-bold text-[#F8C39B]">100% (6/6 Items Safe)</span>
            </div>
          </div>

          <button
            onClick={() => router.push(`/payment?applicationId=${applicationId}`)}
            className="w-full bg-[#F8C39B] hover:bg-[#FCE2CD] text-[#201B3B] font-black py-3.5 px-4 rounded-2xl text-xs shadow-md flex items-center justify-center space-x-2 transition-all cursor-pointer active:scale-95"
          >
            <span>Proceed to ₹100 Payment Simulation</span>
            <ArrowRight className="w-4 h-4 text-[#201B3B]" />
          </button>
        </div>
      )}
    </div>
  );
}