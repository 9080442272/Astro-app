import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Flag,
  Loader2,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Trash2,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { NAKSHATRAS, PLANETS, RASIS } from '@/data/vedicConstants';
import { askAstroAI } from '@/lib/astroAI';
import type { BirthChart, ChatMessage, Language, TransitSnapshot } from '@/types/astrology';
import { t } from '@/lib/i18n';

interface AstroAIViewProps {
  chart: BirthChart;
  transits: TransitSnapshot;
  messages: ChatMessage[];
  language: Language;
  onUpdateMessages: (messages: ChatMessage[]) => void;
}

const SUGGESTIONS_TA = [
  'என் ஜாதகத்தை எளிமையாக விளக்குங்கள்',
  'எனது திருமண அமைப்பு எப்படி உள்ளது?',
  'என் தொழில் மற்றும் வேலை வளர்ச்சி எப்படி இருக்கும்?',
  'தற்போதைய தசா–புத்தி என்ன பலன் தரும்?',
  'ஏழரை சனி எனக்கு உள்ளதா?',
];

const SUGGESTIONS_EN = [
  'Explain my birth chart simply',
  'When are my marriage prospects?',
  'How will my career develop?',
  'What does my current Dasha indicate?',
  'Do I currently have Sade Sati?',
];

const FLAG_REASONS = [
  { id: 'inaccurate', ta: 'தவறான ஜாதகக் கணிப்பு', en: 'Inaccurate chart fact' },
  { id: 'inappropriate', ta: 'பொருத்தமற்ற / தீங்கு விளைவிக்கும் பதில்', en: 'Harmful or inappropriate' },
  { id: 'vague', ta: 'தெளிவற்ற / பொதுவான பதில்', en: 'Too vague or generic' },
  { id: 'other', ta: 'மற்றவை', en: 'Other issue' },
];

/**
 * Safe bold/italic formatter for AI replies without dangerouslySetInnerHTML
 */
function renderFormattedText(content: string) {
  return content.split('\n').map((line, i) => {
    const trimmed = line.trim();
    if (!trimmed) return <div key={i} className="h-2" />;
    const parts = line.split(/(\*\*.*?\*\*)/g);
    const rendered = parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={idx} className="font-semibold text-[#f8e7b2]">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
        return (
          <em key={idx} className="italic text-[#b9a1e8]/85 text-[11px]">
            {part.slice(1, -1)}
          </em>
        );
      }
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    });
    return (
      <p key={i} className="leading-relaxed">
        {rendered}
      </p>
    );
  });
}

// Browser Web Speech API types (optional runtime check)
interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

export const AstroAIView: React.FC<AstroAIViewProps> = ({
  chart,
  transits,
  messages,
  language,
  onUpdateMessages,
}) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [reportingMsgId, setReportingMsgId] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const hasLiveEndpoint = Boolean(import.meta.env.VITE_ASTRO_AI_ENDPOINT);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleSend = async (promptText?: string) => {
    const q = (promptText ?? input).trim();
    if (!q || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: q,
      timestamp: new Date().toISOString(),
    };
    const nextHistory = [...messages, userMsg];
    onUpdateMessages(nextHistory);
    if (!promptText) setInput('');
    setLoading(true);

    try {
      const res = await askAstroAI(q, chart, transits, nextHistory, language);
      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: res.reply,
        timestamp: new Date().toISOString(),
        mode: res.mode,
      };
      onUpdateMessages([...nextHistory, assistantMsg]);
    } finally {
      setLoading(false);
    }
  };

  // Voice Input (English / Tamil) via Web Speech API
  const toggleVoiceInput = () => {
    const w = window as unknown as {
      SpeechRecognition?: new () => BrowserSpeechRecognition;
      webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
    };
    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SpeechRec) {
      alert(t(language, 'இந்த உலாவி குரல் உள்ளீட்டை ஆதரிக்கவில்லை.', 'Voice input is not supported in this browser. Try Chrome or Edge.'));
      return;
    }

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const rec = new SpeechRec();
    rec.lang = language === 'ta' ? 'ta-IN' : 'en-IN';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (ev) => {
      const transcript = ev.results?.[0]?.[0]?.transcript ?? '';
      if (transcript) setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  // Read Aloud (TTS)
  const toggleSpeak = (msg: ChatMessage) => {
    if (!('speechSynthesis' in window)) return;
    if (speakingId === msg.id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const clean = msg.content.replace(/\*\*/g, '').replace(/\*/g, '').replace(/•/g, '');
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = /[\u0B80-\u0BFF]/.test(clean) ? 'ta-IN' : 'en-IN';
    utter.rate = 0.96;
    utter.onend = () => setSpeakingId(null);
    utter.onerror = () => setSpeakingId(null);
    setSpeakingId(msg.id);
    window.speechSynthesis.speak(utter);
  };

  // Mandatory Google Play Generative AI In-App Reporting / Flagging
  const handleFlagMessage = (msgId: string, reason: string) => {
    const updated = messages.map((m) =>
      m.id === msgId ? { ...m, flagged: true, flagReason: reason } : m
    );
    onUpdateMessages(updated);
    setReportingMsgId(null);
    try {
      const existingRaw = localStorage.getItem('astroglow_ai_flags_v1');
      const flags = existingRaw ? (JSON.parse(existingRaw) as unknown[]) : [];
      flags.push({ msgId, reason, timestamp: new Date().toISOString() });
      localStorage.setItem('astroglow_ai_flags_v1', JSON.stringify(flags));
    } catch {
      // ignore storage errors
    }
  };

  const suggestions = language === 'ta' ? SUGGESTIONS_TA : SUGGESTIONS_EN;

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] min-h-[560px] space-y-4 animate-fade-in-up">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#f5f1fa] flex items-center gap-2.5">
            <Sparkles className="h-7 w-7 text-[#D8B45A]" />
            <span>Astro AI</span>
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[#b9a1e8]/85">
            <span className="rounded-full bg-white/5 border border-white/10 px-2.5 py-0.5">
              {language === 'ta' ? RASIS[chart.rasiIndex].ta : RASIS[chart.rasiIndex].en} · {language === 'ta' ? NAKSHATRAS[chart.nakshatraIndex].ta : NAKSHATRAS[chart.nakshatraIndex].en}
            </span>
            <span className="rounded-full bg-white/5 border border-white/10 px-2.5 py-0.5">
              {t(language, 'திசை', 'Dasha')}: {language === 'ta' ? PLANETS[chart.currentMahadasha.lord].ta : chart.currentMahadasha.lord}–{language === 'ta' ? PLANETS[chart.currentAntardasha.lord].ta : chart.currentAntardasha.lord}
            </span>
            <span className={`rounded-full px-2.5 py-0.5 border font-medium ${
              hasLiveEndpoint
                ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300'
                : 'bg-[#D8B45A]/15 border-[#D8B45A]/30 text-[#f2d98d]'
            }`}>
              {hasLiveEndpoint
                ? t(language, 'நேரடி AI இணைப்பு', 'Live AI Connected')
                : t(language, 'ஜாதக கணிப்பு AI முறை', 'Chart-Engine Mode')}
            </span>
          </div>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={() => onUpdateMessages([])}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-[#cfc2ea] hover:text-rose-200 hover:border-rose-400/35 transition cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {t(language, 'உரையாடலை அழி', 'Clear Chat')}
          </button>
        )}
      </div>

      {/* Chat Thread */}
      <div className="glass-panel flex-1 overflow-y-auto rounded-3xl p-4 sm:p-6 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-xl mx-auto space-y-5 py-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#D8B45A] to-[#8f6620] text-[#170c2b] shadow-xl shadow-[#D8B45A]/25">
              <Sparkles className="h-8 w-8" />
            </div>
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f5f1fa]">
                {t(language, 'வணக்கம்! நான் உங்கள் Astro AI வழிகாட்டி', 'Vanakkam! I am Astro AI')}
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-[#cfc2ea] leading-relaxed">
                {t(
                  language,
                  'உங்கள் கணக்கிடப்பட்ட லக்னம், ராசி, நட்சத்திரம், நவாம்சம் மற்றும் நடப்பு தசா–புத்தியின் அடிப்படையில் குரல் அல்லது எழுத்து மூலம் கேள்வி கேளுங்கள்.',
                  'Ask by voice or text about your marriage prospects, career path, active Dasha, transits, or birth chart — grounded strictly in your calculated Lahiri chart.'
                )}
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => handleSend(s)}
                  className="rounded-full border border-[#D8B45A]/30 bg-[#D8B45A]/10 hover:bg-[#D8B45A]/20 px-3.5 py-2 text-xs text-[#f2d98d] transition cursor-pointer"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {m.role === 'assistant' && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#D8B45A]/20 border border-[#D8B45A]/35 text-[#f2d98d]">
                    <Bot className="h-4 w-4" />
                  </div>
                )}
                <div className="max-w-[85%] sm:max-w-[78%] space-y-1.5">
                  <div
                    className={`rounded-2xl px-4 py-3 text-xs sm:text-sm space-y-1 ${
                      m.role === 'user'
                        ? 'bg-[#D8B45A]/20 border border-[#D8B45A]/35 text-[#fdf9ee]'
                        : 'bg-[#12102c]/85 border border-[#b9a1e8]/18 text-[#e5dbf7]'
                    }`}
                  >
                    {renderFormattedText(m.content)}
                  </div>

                  {/* Action row: Voice Playback & Compliance Flag/Report button */}
                  {m.role === 'assistant' && (
                    <div className="flex flex-wrap items-center gap-2 px-1">
                      <button
                        type="button"
                        onClick={() => toggleSpeak(m)}
                        className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] text-[#b9a1e8]/80 hover:text-[#f2d98d] hover:bg-white/5 transition cursor-pointer"
                        title={t(language, 'குரலாகக் கேட்க', 'Read aloud')}
                      >
                        {speakingId === m.id ? <VolumeX className="h-3 w-3 text-[#D8B45A]" /> : <Volume2 className="h-3 w-3" />}
                        <span>{speakingId === m.id ? t(language, 'நிறுத்து', 'Stop') : t(language, 'கேட்க', 'Listen')}</span>
                      </button>

                      {m.flagged ? (
                        <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] text-amber-300/90 bg-amber-500/10 border border-amber-400/25">
                          <Flag className="h-2.5 w-2.5" />
                          {t(language, 'புகார் பதிவு செய்யப்பட்டது', 'Reported for review')}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setReportingMsgId(reportingMsgId === m.id ? null : m.id)}
                          className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] text-[#b9a1e8]/70 hover:text-rose-200 hover:bg-rose-500/10 transition cursor-pointer"
                          title={t(language, 'தவறான பதிலை புகாரளிக்க', 'Report inaccurate or harmful response')}
                        >
                          <Flag className="h-2.5 w-2.5" />
                          <span>{t(language, 'புகாரளி', 'Report')}</span>
                        </button>
                      )}
                    </div>
                  )}

                  {/* Inline Report Reason Picker */}
                  {reportingMsgId === m.id && (
                    <div className="rounded-xl bg-[#181232] border border-rose-400/30 p-2.5 flex flex-wrap gap-1.5 animate-fade-in-up">
                      <span className="w-full text-[10px] text-rose-200/90 mb-0.5">
                        {t(language, 'புகார் காரணத்தைத் தேர்ந்தெடுக்கவும்:', 'Why are you reporting this AI response?')}
                      </span>
                      {FLAG_REASONS.map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => handleFlagMessage(m.id, r.id)}
                          className="rounded-full border border-white/15 bg-white/5 hover:bg-rose-500/20 hover:border-rose-400/40 px-2.5 py-1 text-[10px] text-[#f5f1fa] cursor-pointer"
                        >
                          {language === 'ta' ? r.ta : r.en}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {m.role === 'user' && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#b9a1e8]/20 border border-[#b9a1e8]/30 text-[#e5dbf7]">
                    <User className="h-4 w-4" />
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#D8B45A]/20 text-[#f2d98d]">
                  <Loader2 className="h-4 w-4 animate-spin" />
                </div>
                <span className="text-xs text-[#b9a1e8]">
                  {t(language, 'உங்கள் ஜாதகத்தை ஆய்வு செய்கிறேன்...', 'Analyzing your calculated birth chart...')}
                </span>
              </div>
            )}
            <div ref={bottomRef} />
          </>
        )}
      </div>

      {/* Prompt Input with Voice Mic */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="glass-panel rounded-2xl p-2 flex items-center gap-2"
      >
        <button
          type="button"
          onClick={toggleVoiceInput}
          className={`rounded-xl p-2.5 border transition cursor-pointer shrink-0 ${
            listening
              ? 'bg-rose-500/20 border-rose-400/50 text-rose-200 animate-pulse'
              : 'bg-white/5 border-white/12 text-[#D8B45A] hover:border-[#D8B45A]/45'
          }`}
          title={t(language, 'குரல் மூலம் கேட்க', 'Ask with voice')}
          aria-label="Voice input"
        >
          {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
        </button>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t(
            language,
            'தமிழ் அல்லது ஆங்கிலத்தில் உங்கள் கேள்வியை எழுதுங்கள்...',
            'Ask by voice or text about your chart, Dasha, career, or marriage...'
          )}
          className="flex-1 bg-transparent px-2 py-2 text-sm text-[#f5f1fa] placeholder:text-[#9c8db8]/65 focus:outline-none"
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="gold-button inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs disabled:opacity-50 cursor-pointer"
        >
          <Send className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{t(language, 'அனுப்பு', 'Send')}</span>
        </button>
      </form>
      <p className="text-[10px] text-center text-[#b9a1e8]/65">
        {t(
          language,
          'வழிகாட்டல் மற்றும் கலாச்சாரப் புரிதலுக்காக மட்டுமே. மருத்துவம், சட்டம் அல்லது நிதி முடிவுகளுக்குத் தகுந்த நிபுணரை அணுகவும்.',
          'For guidance and reflection only — not medical, legal, or financial advice. Use the Report button to flag any AI inaccuracy.'
        )}
      </p>
    </div>
  );
};
