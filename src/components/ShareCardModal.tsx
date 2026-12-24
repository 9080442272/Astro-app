import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Share2, X } from 'lucide-react';
import type { Language } from '@/types/astrology';
import { t } from '@/lib/i18n';

export interface ShareCardPayload {
  kind: 'kundli' | 'compatibility';
  title: string;
  subtitle: string;
  symbol: string;
  badge: string;
  primaryStatLabel: string;
  primaryStatValue: string;
  rows: Array<{ label: string; value: string }>;
  footerNote: string;
  copyText: string;
}

interface ShareCardModalProps {
  payload: ShareCardPayload;
  language: Language;
  onClose: () => void;
}

export const ShareCardModal: React.FC<ShareCardModalProps> = ({
  payload,
  language,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 720;
    const H = 1280;
    canvas.width = W;
    canvas.height = H;

    // Rich cosmic background gradient
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#08090a');
    bg.addColorStop(0.5, '#101413');
    bg.addColorStop(1, '#101114');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle radial gold glow
    const glow = ctx.createRadialGradient(W / 2, 340, 20, W / 2, 340, 320);
    glow.addColorStop(0, 'rgba(52,211,153,0.28)');
    glow.addColorStop(1, 'rgba(52,211,153,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Deterministic delicate stars
    let seed = 9182;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 90; i++) {
      ctx.beginPath();
      ctx.arc(rand() * W, rand() * H, 0.8 + rand() * 1.8, 0, Math.PI * 2);
      ctx.fillStyle = i % 7 === 0 ? 'rgba(110,231,183,0.75)' : 'rgba(255,255,255,0.45)';
      ctx.fill();
    }

    // Outer double gold frame
    ctx.strokeStyle = 'rgba(52,211,153,0.45)';
    ctx.lineWidth = 3;
    ctx.strokeRect(36, 36, W - 72, H - 72);
    ctx.strokeStyle = 'rgba(157,163,174,0.22)';
    ctx.lineWidth = 1;
    ctx.strokeRect(50, 50, W - 100, H - 100);

    // Brand Header
    ctx.textAlign = 'center';
    ctx.fillStyle = '#34d399';
    ctx.font = '600 26px Inter, sans-serif';
    ctx.fillText('✦  ASTROGLOW  ✦', W / 2, 122);

    ctx.fillStyle = 'rgba(157,163,174,0.85)';
    ctx.font = '500 18px Inter, sans-serif';
    ctx.fillText(payload.badge.toUpperCase(), W / 2, 162);

    // Center Emblem Circle
    ctx.beginPath();
    ctx.arc(W / 2, 340, 118, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(16,17,20,0.82)';
    ctx.fill();
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(W / 2, 340, 134, 0, Math.PI * 2);
    ctx.setLineDash([6, 8]);
    ctx.strokeStyle = 'rgba(157,163,174,0.45)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#6ee7b7';
    ctx.font = '700 104px Georgia, serif';
    ctx.textBaseline = 'middle';
    ctx.fillText(payload.symbol, W / 2, 346);
    ctx.textBaseline = 'alphabetic';

    // Title & Subtitle
    ctx.fillStyle = '#f7f8f8';
    ctx.font = '700 44px Georgia, serif';
    ctx.fillText(payload.title.slice(0, 28), W / 2, 540);

    ctx.fillStyle = '#CFC2EA';
    ctx.font = '400 22px Inter, sans-serif';
    ctx.fillText(payload.subtitle.slice(0, 48), W / 2, 586);

    // Highlight Stat Pill
    ctx.fillStyle = 'rgba(52,211,153,0.16)';
    ctx.strokeStyle = 'rgba(52,211,153,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(140, 626, W - 280, 96, 22);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(110,231,183,0.85)';
    ctx.font = '600 16px Inter, sans-serif';
    ctx.fillText(payload.primaryStatLabel.toUpperCase(), W / 2, 660);

    ctx.fillStyle = '#a7f3d0';
    ctx.font = '700 38px Georgia, serif';
    ctx.fillText(payload.primaryStatValue, W / 2, 704);

    // Key Details List
    let y = 786;
    for (const row of payload.rows.slice(0, 5)) {
      ctx.fillStyle = 'rgba(16,17,20,0.72)';
      ctx.strokeStyle = 'rgba(157,163,174,0.18)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(84, y - 34, W - 168, 62, 14);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#34d399';
      ctx.font = '500 20px Inter, sans-serif';
      ctx.fillText(row.label, 110, y + 4);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#f7f8f8';
      ctx.font = '600 21px Inter, sans-serif';
      ctx.fillText(row.value.slice(0, 26), W - 110, y + 4);
      y += 78;
    }

    // Footer
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(52,211,153,0.8)';
    ctx.font = '500 18px Inter, sans-serif';
    ctx.fillText('astroglow.app  ·  Lahiri Sidereal Ephemeris', W / 2, 1168);

    ctx.fillStyle = 'rgba(157,163,174,0.65)';
    ctx.font = '400 14px Inter, sans-serif';
    ctx.fillText(payload.footerNote.slice(0, 68), W / 2, 1204);
  }, [payload]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `astroglow-${payload.kind}-card.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(payload.copyText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="glass-panel-gold relative w-full max-w-md rounded-3xl p-5 sm:p-6 animate-fade-in-up space-y-4">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-1.5 text-[#9da3ae] hover:bg-white/10 transition cursor-pointer"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2 text-lg font-display font-bold text-[#f7f8f8]">
          <Share2 className="h-5 w-5 text-[#34d399]" />
          <span>{t(language, 'பகிரக்கூடிய அட்டை (9:16)', 'Shareable Cosmic Story Card')}</span>
        </div>

        <div className="mx-auto w-[230px] sm:w-[250px] overflow-hidden rounded-2xl border border-[#34d399]/35 shadow-2xl">
          <canvas ref={canvasRef} className="w-full h-auto block" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleDownload}
            className="gold-button inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            {t(language, 'PNG பதிவிறக்கம்', 'Download PNG')}
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#9da3ae]/30 bg-white/5 hover:bg-white/10 py-2.5 text-xs font-medium text-[#f7f8f8] transition cursor-pointer"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5 text-[#34d399]" />}
            {copied ? t(language, 'நகலெடுக்கப்பட்டது!', 'Copied!') : t(language, 'உரை நகலெடு', 'Copy Text')}
          </button>
        </div>

        <p className="text-[11px] text-center text-[#9da3ae]/75">
          {t(language, 'Instagram Stories / WhatsApp Status-க்கு ஏற்ற 9:16 அளவு', 'Ready for WhatsApp Status & Instagram Stories (720×1280)')}
        </p>
      </div>
    </div>
  );
};
