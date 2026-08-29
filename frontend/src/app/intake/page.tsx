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
  ChevronLeft,
  Volume2,
  CheckCircle2,
  Flame,
} from 'lucide-react';
import { apiFetch, ensureAuthenticated } from '../../lib/api';

type LanguageOption = 'Hinglish' | 'Hindi' | 'English';

const SAMPLE_PRESETS = [
  {
    label: 'Chai & Samosa Stall',
    text: 'Main chai aur samosa ka thela chalata hoon market me.',
    lang: 'Hinglish' as LanguageOption,
    icon: '☕',
  },
  {
    label: 'Street Food & Chaat',
    text: 'Hum golgappe, bhelpuri aur aloo chaat ka cart chalate hain.',
    lang: 'Hinglish' as LanguageOption,
    icon: '🍲',
  },
  {
    label: 'Home Kitchen / Tiffin',
    text: 'I prepare home-cooked tiffin meals and pack lunch boxes daily.',
    lang: 'English' as LanguageOption,
    icon: '🍱',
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
      const textParam = params.get('text');
      if (params.get('demo') === 'true') {
        setTranscript(textParam || 'Main chai aur samosa ka chhota thela chalata hoon central market me.');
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
            setErrorMsg('Microphone input error. You can also type your business description.');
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
      setErrorMsg('Voice input is not supported in this preview. You can type or tap a sample below!');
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
      await ensureAuthenticated();
      setProcessingState('Categorizing food items...');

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

      if (typeof window !== 'undefined') {
        localStorage.setItem('activeApplicationId', applicationId);
        if (extractedData) {
          localStorage.setItem('extractedBusinessData', JSON.stringify(extractedData));
        }
      }

      setProcessingState('Redirecting to review...');
      router.push(`/review?applicationId=${applicationId}`);
    } catch (err: any) {
      console.error('Intake submission error:', err);
      const fallbackAppId = `app-demo-${Date.now().toString().slice(-4)}`;
      if (typeof window !== 'undefined') {
        localStorage.setItem('activeApplicationId', fallbackAppId);
      }
      router.push(`/review?applicationId=${fallbackAppId}`);
    }
  };

  return (
    <div className="w-full flex flex-col space-y-4 pb-8">
      {/* Top Breadcrumb & Step Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.push('/')}
          className="w-8 h-8 rounded-full bg-[#2D2750] border border-[#3E3668] flex items-center justify-center text-[#F8C39B] hover:bg-[#382E66] transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center space-x-1.5 text-xs">
          <span className="text-[#9E97C2]">Step 1 / 4:</span>
          <span className="font-bold text-[#F8C39B]">Voice Intake</span>
        </div>

        <div className="w-8" />
      </div>

      {errorMsg && (
        <div className="p-3 bg-[#3D2036] border border-[#F67B92]/40 rounded-2xl text-[#FCE2CD] text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 text-[#F67B92] shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Signature Warm Peach Voice Feature Card */}
      <div className="w-full bg-[#F8C39B] rounded-[30px] p-5 text-[#201B3B] shadow-lg relative overflow-hidden flex flex-col space-y-4">
        {/* Language Selector Pills inside Peach Card */}
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] font-black uppercase tracking-wider text-[#6B5542]">
              Select Language
            </span>
            <span className="text-xs font-bold text-[#201B3B]">
              {selectedLanguage === 'Hindi' ? 'हिन्दी मोड' : selectedLanguage === 'Hinglish' ? 'Hinglish Mode' : 'English Mode'}
            </span>
          </div>

          <div className="inline-flex bg-[#201B3B]/10 p-1 rounded-2xl backdrop-blur-xs">
            {(['हिन्दी', 'Hinglish', 'English'] as const).map((lang) => {
              const standard = lang === 'हिन्दी' ? 'Hindi' : lang;
              const isSelected = selectedLanguage === standard;
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setSelectedLanguage(standard as LanguageOption)}
                  className={`px-2.5 py-1 text-[11px] font-black rounded-xl transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#201B3B] text-[#F8C39B] shadow-sm'
                      : 'text-[#4A3D2F] hover:text-[#201B3B]'
                  }`}
                >
                  {lang}
                </button>
              );
            })}
          </div>
        </div>

        {/* Center Microphone Orb Button */}
        <div className="flex flex-col items-center justify-center py-2 space-y-3">
          <div className="relative">
            {isListening && (
              <span className="absolute -inset-3 rounded-full bg-[#E7A97D] animate-ping opacity-60 pointer-events-none" />
            )}
            <button
              type="button"
              onClick={toggleListening}
              disabled={!!processingState}
              className={`w-20 h-20 rounded-full flex items-center justify-center shadow-xl transition-all cursor-pointer active:scale-95 ${
                isListening
                  ? 'bg-rose-500 text-white scale-105 ring-4 ring-rose-300'
                  : 'bg-[#201B3B] text-[#F8C39B] hover:bg-[#2C2450]'
              }`}
            >
              {isListening ? (
                <MicOff className="w-8 h-8 animate-pulse" />
              ) : (
                <Mic className="w-8 h-8" />
              )}
            </button>
          </div>

          <div className="text-center">
            <p className="text-xs font-black text-[#201B3B]">
              {isListening ? 'Listening to your voice... (Tap to Stop)' : 'Tap Mic to Speak Stall Details'}
            </p>
            <p className="text-[11px] font-medium text-[#5E4D3C]">
              Mention your food items, cart type, or location
            </p>
          </div>
        </div>
      </div>

      {/* Structured Transcript Input Container */}
      <div className="bg-[#2D2750] rounded-[26px] p-4 border border-[#3E3668] space-y-3">
        <div className="flex items-center justify-between px-1">
          <label className="text-xs font-bold text-white flex items-center space-x-1.5">
            <span>Stall Description</span>
            <span className="text-[10px] text-[#9E97C2] font-normal">(Editable)</span>
          </label>
          {transcript && (
            <button
              type="button"
              onClick={() => setTranscript('')}
              className="text-[10px] font-bold text-[#F8C39B] hover:underline"
            >
              Clear
            </button>
          )}
        </div>

        <textarea
          rows={3}
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          disabled={!!processingState}
          placeholder={
            selectedLanguage === 'Hindi'
              ? 'उदा. "मैं चाय और समोसे का छोटा ठेला लगाता हूँ..."'
              : selectedLanguage === 'Hinglish'
              ? 'Eg: "Main chai aur samosa ka thela chalata hoon market me..."'
              : 'Eg: "I run a small tea and snack cart in the market..."'
          }
          className="w-full p-3.5 text-xs bg-[#221C42] border border-[#3E3668] rounded-2xl focus:ring-2 focus:ring-[#F8C39B] focus:outline-none transition-all resize-none text-white placeholder:text-[#6F6696]"
        />

        {/* Preset Chips */}
        <div className="space-y-1.5 pt-1">
          <span className="text-[10px] font-bold text-[#9E97C2] uppercase tracking-wider px-1">
            Quick Examples
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {SAMPLE_PRESETS.map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setTranscript(preset.text);
                  setSelectedLanguage(preset.lang);
                }}
                className="text-[10px] font-bold bg-[#221C42] hover:bg-[#382E66] text-[#E3E0F3] p-2 rounded-xl border border-[#3E3668] transition-all text-center flex flex-col items-center space-y-1 group cursor-pointer"
              >
                <span className="text-sm">{preset.icon}</span>
                <span className="truncate w-full">{preset.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-2">
          <button
            type="button"
            onClick={() => handleAnalyze()}
            disabled={!transcript.trim() || !!processingState}
            className="w-full bg-[#F8C39B] hover:bg-[#FCE2CD] text-[#201B3B] font-black py-3.5 px-4 rounded-2xl text-xs shadow-md flex items-center justify-center space-x-2 transition-all cursor-pointer active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {processingState ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-[#201B3B]" />
                <span>{processingState}</span>
              </>
            ) : (
              <>
                <span>Categorize &amp; Continue</span>
                <Send className="w-3.5 h-3.5 text-[#201B3B]" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}