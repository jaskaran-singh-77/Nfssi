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
  Image as ImageIcon,
  RotateCcw,
  ArrowRight,
  RefreshCw,
  AlertCircle,
  FileText,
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

  // Built-in synthetic demo document generator
  const handleUseDemoDocument = () => {
    setErrorMsg(null);
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 400;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clean government form synthetic background
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Border
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

    // Header bar
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(10, 10, canvas.width - 20, 50);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DEMO VENDOR DOCUMENT', canvas.width / 2, 42);

    // Watermark
    ctx.fillStyle = 'rgba(239, 68, 68, 0.12)';
    ctx.font = 'black 32px sans-serif';
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(-Math.PI / 8);
    ctx.fillText('NOT A GOVERNMENT ID', 0, -20);
    ctx.fillText('INDEPENDENT CIVIC UX PROTOTYPE', 0, 25);
    ctx.restore();

    // Body content
    ctx.fillStyle = '#334155';
    ctx.textAlign = 'left';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('DOCUMENT TYPE: Synthetic Stall Premise Photo Placeholder', 40, 110);
    ctx.font = '13px sans-serif';
    ctx.fillText('STALL REF: Chai Corner - Municipal Vending Stall A-1', 40, 140);
    ctx.fillText('LOCATION: Central Market, Zone 3 (Demonstration Data)', 40, 165);
    ctx.fillText('COMPLIANCE LEVEL: Basic Schedule 4 Self-Audit Completed', 40, 190);
    ctx.fillText(`TIMESTAMP: ${new Date().toLocaleString()}`, 40, 215);

    // Stamp mockup
    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 2;
    ctx.strokeRect(canvas.width - 180, 250, 140, 60);
    ctx.fillStyle = '#059669';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SYNTHETIC VERIFIED', canvas.width - 110, 275);
    ctx.fillText('CIVIC PROTOTYPE', canvas.width - 110, 295);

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

  // Perform simple client-side crop & zoom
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

      // Draw with zoom & crop centered
      const scale = zoomLevel;
      const sw = img.width / scale;
      const sh = img.height / scale;
      const sx = (img.width - sw) / 2;
      const sy = (img.height - sh) / 2;

      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetWidth, targetHeight);

      // Add prominent synthetic tag watermark
      ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
      ctx.fillRect(0, targetHeight - 24, targetWidth, 24);
      ctx.fillStyle = '#ffffff';
      ctx.font = '10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SYNTHETIC PROTOTYPE DOCUMENT — NOT AN OFFICIAL GOVERNMENT ID', targetWidth / 2, targetHeight - 8);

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
      console.warn('Network issue; using client-side synthetic reference');
      setConfirmedDocRef(`SYN-DOC-${Date.now().toString().slice(-6)}`);
    }

    setIsSubmitting(false);
  };

  return (
    <div className="w-full flex flex-col space-y-4 pb-12">
      {/* Progress Bar */}
      <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
        <span>Step 4 of 4: Synthetic Document</span>
        <span className="font-semibold text-emerald-600">
          {confirmedDocRef ? 'Document Confirmed' : 'Verification Photo'}
        </span>
      </div>
      <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
        <div
          className="bg-emerald-500 h-full transition-all duration-300"
          style={{ width: confirmedDocRef ? '100%' : '80%' }}
        />
      </div>

      {errorMsg && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-1.5">
        <h2 className="text-sm font-black uppercase tracking-wider text-slate-900">
          SYNTHETIC PREMISE VERIFICATION
        </h2>
        <p className="text-xs text-slate-600 leading-relaxed">
          Attach a synthetic stall premise photo or sample demo document for the simulation pass.
        </p>
      </div>

      {!confirmedDocRef ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-4">
          {/* Action selection */}
          {!imageSrc ? (
            <div className="space-y-3">
              <button
                onClick={handleUseDemoDocument}
                className="w-full p-4 bg-emerald-50 hover:bg-emerald-100/80 border-2 border-dashed border-emerald-300 rounded-2xl text-center space-y-2 transition-all group"
              >
                <div className="w-10 h-10 bg-emerald-500 text-white rounded-xl mx-auto flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-emerald-950">
                    Use Built-in Demo Document (Recommended)
                  </h3>
                  <p className="text-[11px] text-emerald-700 mt-0.5">
                    Instantly generates a watermarked synthetic premise document
                  </p>
                </div>
              </button>

              <div className="relative flex items-center justify-center">
                <div className="border-t border-slate-200 w-full" />
                <span className="bg-white px-2 text-[10px] text-slate-400 font-semibold uppercase">
                  or
                </span>
                <div className="border-t border-slate-200 w-full" />
              </div>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full p-4 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl text-center space-y-2 transition-colors"
              >
                <Upload className="w-6 h-6 text-slate-500 mx-auto" />
                <div>
                  <h3 className="text-xs font-semibold text-slate-800">
                    Upload Synthetic Photo / Image
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    JPEG, PNG, or WebP (Max 5MB)
                  </p>
                </div>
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
            /* Document Preview & Crop Flow */
            <div className="space-y-3">
              <div className="relative border border-slate-300 rounded-xl overflow-hidden bg-slate-100 flex items-center justify-center">
                <img
                  src={imageSrc}
                  alt="Synthetic Document Preview"
                  className="max-h-64 object-contain w-full"
                />
              </div>

              {/* Crop Controls */}
              {isCropping ? (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                  <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                    <span>Crop / Scale Adjust:</span>
                    <span>{zoomLevel.toFixed(1)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.8"
                    max="1.8"
                    step="0.1"
                    value={zoomLevel}
                    onChange={(e) => setZoomLevel(parseFloat(e.target.value))}
                    className="w-full accent-emerald-600"
                  />
                  <div className="flex items-center space-x-2 pt-1">
                    <button
                      onClick={() => setIsCropping(false)}
                      className="flex-1 py-2 text-xs border border-slate-300 rounded-lg text-slate-600 hover:bg-white"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleApplyCrop}
                      className="flex-1 py-2 text-xs bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700"
                    >
                      Apply Crop
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setIsCropping(true)}
                    className="flex-1 py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-medium border border-slate-200 flex items-center justify-center space-x-1.5"
                  >
                    <Crop className="w-3.5 h-3.5" />
                    <span>Crop / Frame</span>
                  </button>
                  <button
                    onClick={() => {
                      setImageSrc(null);
                      setCropConfirmed(false);
                    }}
                    className="py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-medium border border-slate-200 flex items-center justify-center space-x-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Change</span>
                  </button>
                </div>
              )}

              {/* Confirm Button */}
              <button
                onClick={handleConfirmDocument}
                disabled={isSubmitting}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 px-4 rounded-xl text-sm shadow-sm flex items-center justify-center space-x-2 transition-colors disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Saving Synthetic Document...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Confirm Document & Continue</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          )}

          {/* Strict Security Disclaimer */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-900 flex items-start space-x-2">
            <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-0.5 text-[11px] text-amber-800">
              <p className="font-bold">Independent Civic UX Prototype — Demo Use Only</p>
              <p>
                Do NOT upload real government IDs (Aadhaar/PAN). This prototype only accepts synthetic stall photos or demonstration placeholders.
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* Document Confirmed State */
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
          <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center mx-auto">
            <FileCheck className="w-6 h-6" />
          </div>

          <div className="text-center space-y-1">
            <h3 className="text-base font-bold text-slate-900">
              Synthetic Document Confirmed!
            </h3>
            <p className="text-xs text-slate-500">
              Application Ref:{' '}
              <span className="font-mono font-semibold text-slate-800">
                {confirmedDocRef}
              </span>
            </p>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-500">Document Type:</span>
              <span className="font-medium text-slate-800">Synthetic Stall Verification</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Status:</span>
              <span className="font-semibold text-emerald-700">HYGIENE_GENERATED</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Compliance Audit:</span>
              <span className="font-semibold text-emerald-700">100% (6/6 items)</span>
            </div>
          </div>

          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-900 text-center font-medium">
            ✅ Phase 4 Complete. All hygiene checks & premise data recorded.
          </div>

          <button
            onClick={() => router.push(`/payment?applicationId=${applicationId}`)}
            className="w-full bg-slate-900 hover:bg-black text-white font-semibold py-3.5 px-4 rounded-xl text-sm shadow flex items-center justify-center space-x-2 transition-colors cursor-pointer"
          >
            <span>Proceed to Mock Payment Simulation</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}