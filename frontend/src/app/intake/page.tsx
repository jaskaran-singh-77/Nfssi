'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  Mic,
  MicOff,
  Send,
  Sparkles,
  RefreshCw,
  AlertCircle,
  ShieldAlert,
  Languages,
  CheckCircle2,
  HelpCircle,
} from 'lucide-react';
import { apiFetch, ensureAuthenticated } from '../../lib/api';

type LanguageOption = 'Hinglish' | 'Hindi' | 'English';

const SAMPLE_PRESETS = [
  {
    label: 'Chai & Samosa Stall',
    text: 'Main chai aur samosa ka chhota thela chalata hoon market me.',
    lang: 'Hinglish' as LanguageOption,
  },
  {
    label: 'Street Food & Chaat',
    text: 'Hum golgappe, bhelpuri aur aloo chaat ka cart chalate hain.',
    lang: 'Hinglish' as LanguageOption,
  },
  {
    label: 'Home Kitchen / Tiffin',
    text: 'I prepare home-cooked tiffin meals and pack lunch boxes daily.',
    lang: 'English' as LanguageOption,
  },
];

export default function IntakePage() {
  const router = useRouter();
  const [transcript, setTranscript] = useState<string>('');
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageOption>('Hinglish');
  const [isListening, setIsListening] = useState<boolean>(false);
  const [speechSupported, setSpeechSupported] = useState<boolean>(false);
  const [processingState, setProcessingState] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);

  // Initialize demo query or speech recognition
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('demo') === 'true') {
        setTranscript('Main chai aur samosa ka chhota thela chalata hoon central market me.');
        setSelectedLanguage('Hinglish');
      }

      // Check browser Web Speech API support
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

      if (SpeechRecognition) {
        setSpeechSupported(true);
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = selectedLanguage === 'English' ? 'en-IN' : 'hi-IN';

        recognition.onstart = () => {
          setIsListening(true);
          setErrorMsg(null);
        };

        recognition.onresult = (event: any) => {
          let current = '';
          for (let i = 0; i < event.results.length; i++) {
            current += event.results[i][0].transcript;
          }
          if (current) {
            setTranscript(current);
          }
        };

        recognition.onerror = (event: any) => {
          console.warn('Speech recognition error:', event.error);
          setIsListening(false);
          if (event.error !== 'no-speech') {
            setErrorMsg('Microphone input error. Please type your business description.');
          }
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = recognition;
      }
    }
  }, [selectedLanguage]);

  const toggleListening = () => {
    if (!speechSupported || !recognitionRef.current) {
      setErrorMsg('Voice input is not supported on this browser. You can type below!');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      setErrorMsg(null);
      try {
        recognitionRef.current.lang = selectedLanguage === 'English' ? 'en-IN' : 'hi-IN';
        recognitionRef.current.start();
      } catch (err) {
        console.warn('Could not start recognition:', err);
        setIsListening(false);
      }
    }
  };

  const handleAnalyze = async (textToSubmit?: string) => {
    const text = (textToSubmit || transcript).trim();
    if (!text) {
      setErrorMsg('Please describe your food stall or select a sample preset.');
      return;
    }

    setErrorMsg(null);
    setProcessingState('Understanding your business...');

    try {
      // 1. Ensure authenticated session exists
      await ensureAuthenticated();

      setProcessingState('Processing your business...');

      // 2. Call backend intake API
      const result = await apiFetch('/intake/analyze', {
        method: 'POST',
        body: JSON.stringify({
          rawTranscript: text,
          language: selectedLanguage.toLowerCase(),
        }),
      });

      if (!result.success || !result.data) {
        throw new Error(result.error || 'Failed to analyze business intake');
      }

      const { applicationId, extractedData } = result.data;

      // 3. Reliably propagate applicationId
      if (typeof window !== 'undefined') {
        localStorage.setItem('activeApplicationId', applicationId);
        if (extractedData) {
          localStorage.setItem('extractedBusinessData', JSON.stringify(extractedData));
        }
      }

      setProcessingState('Redirecting to business review...');
      router.push(`/review?applicationId=${applicationId}`);
    } catch (err: any) {
      console.error('Intake submission error:', err);
      // Clean fallback if backend was unavailable
      const fallbackAppId = `app-demo-${Date.now().toString().slice(-4)}`;
      if (typeof window !== 'undefined') {
        localStorage.setItem('activeApplicationId', fallbackAppId);
      }
      router.push(`/review?applicationId=${fallbackAppId}`);
    }
  };

  return (
    <div className="w-full flex flex-col space-y-4 pb-12">
      {/* Progress Indicator */}
      <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
        <span>Step 1 of 4: Business Intake</span>
        <span className="font-semibold text-emerald-600">Describe Your Stall</span>
      </div>
      <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
        <div className="bg-emerald-500 h-full w-1/4 transition-all duration-300" />
      </div>

      {errorMsg && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Main Intake Form Container */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-5">
        {/* Header with Language Selector */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2 border-b border-slate-100">
          <div>
            <h1 className="text-base font-black text-slate-900 tracking-tight">
              Tell Us About Your Stall
            </h1>
            <p className="text-xs text-slate-500">
              Speak or type freely in your everyday language.
            </p>
          </div>

          {/* Language Selector: हिन्दी | Hinglish | English */}
          <div className="inline-flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 self-start sm:self-auto">
            {(['हिन्दी', 'Hinglish', 'English'] as const).map((lang) => {
              const standard = lang === 'हिन्दी' ? 'Hindi' : lang;
              const isSelected = selectedLanguage === standard;
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setSelectedLanguage(standard as LanguageOption)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all ${
                    isSelected
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {lang}
                </button>
              );
            })}
          </div>
        </div>

        {/* Input Text Area with Integrated Voice Button */}
        <div className="relative">
          <textarea
            rows={4}
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            disabled={!!processingState}
            placeholder={
              selectedLanguage === 'Hindi'
                ? 'उदा. "मैं चाय और समोसे का छोटा ठेला लगाता हूँ..."'
                : selectedLanguage === 'Hinglish'
                ? 'Eg: "Main chai aur samosa ka chhota thela chalata hoon..."'
                : 'Eg: "I run a small roadside tea stall serving tea and snacks..."'
            }
            className="w-full p-4 pb-14 text-sm bg-slate-50 border border-slate-300 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:bg-white focus:outline-none transition-all resize-none text-slate-900 placeholder:text-slate-400"
          />

          {/* Voice Mic Button Inside Input */}
          <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between">
            <button
              type="button"
              onClick={toggleListening}
              disabled={!!processingState}
              className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                isListening
                  ? 'bg-rose-500 text-white animate-pulse shadow-xs'
                  : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {isListening ? (
                <>
                  <MicOff className="w-3.5 h-3.5" />
                  <span>Listening... (Tap to stop)</span>
                </>
              ) : (
                <>
                  <Mic className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{speechSupported ? 'Tap to Speak' : 'Voice Input'}</span>
                </>
              )}
            </button>

            {transcript && (
              <button
                type="button"
                onClick={() => setTranscript('')}
                className="text-[11px] text-slate-400 hover:text-slate-600 font-medium"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Sample Demo Presets for Quick Testing */}
        <div className="space-y-1.5">
          <div className="flex items-center space-x-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            <Sparkles className="w-3 h-3 text-emerald-600" />
            <span>Try sample descriptions</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SAMPLE_PRESETS.map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setTranscript(preset.text);
                  setSelectedLanguage(preset.lang);
                }}
                className="text-[11px] font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg border border-slate-200 transition-colors text-left"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Submit Action Button */}
        <div className="pt-2">
          <button
            type="button"
            onClick={() => handleAnalyze()}
            disabled={!transcript.trim() || !!processingState}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 px-4 rounded-xl text-sm shadow-sm flex items-center justify-center space-x-2 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {processingState ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>{processingState}</span>
              </>
            ) : (
              <>
                <span>Process My Business</span>
                <Send className="w-4 h-4" />
              </>
            )}
          </button>
        </div>

        {/* Security & Disclaimer Notice */}
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-900 flex items-start space-x-2">
          <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <div className="space-y-0.5 text-[11px] text-amber-800">
            <p className="font-bold">Independent Civic UX Prototype</p>
            <p>
              OpenAI processes natural language on the backend strictly for business classification. It never makes legal or regulatory licensing decisions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}