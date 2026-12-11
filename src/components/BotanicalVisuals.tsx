import React from 'react';
import { CheckCircle2, Cpu, FileText, ShieldCheck, Sprout } from 'lucide-react';
import type { HealthResponse } from '../types';

interface HeroLeafVisualProps {
  accuracy: number | null | undefined;
  numClasses: number | undefined;
  health: HealthResponse | null;
}

export const HeroLeafVisual: React.FC<HeroLeafVisualProps> = ({
  accuracy,
  numClasses,
  health,
}) => {
  return (
    <div className="relative mx-auto w-full max-w-[440px] pt-2 pb-6 sm:pb-8">
      {/* Soft ambient green halo */}
      <div
        className="absolute -inset-4 rounded-full bg-gradient-to-tr from-[#19A65A]/20 via-[#86EFAC]/25 to-[#E9F6EE]/40 blur-2xl pointer-events-none"
        aria-hidden="true"
      />

      {/* Tilted Scanner Card */}
      <div className="relative mx-auto w-[86%] sm:w-[82%] rounded-[28px] bg-gradient-to-br from-[#237A48] via-[#1B693D] to-[#124A2B] p-3.5 shadow-[0_20px_50px_rgba(21,91,56,0.22)] border-4 border-white rotate-[-2deg] transition-transform duration-300 hover:rotate-0">
        <div className="relative overflow-hidden rounded-[20px] bg-gradient-to-br from-[#2D8B52] via-[#1F7041] to-[#144B2C] aspect-[4/3] flex items-center justify-center">
          {/* Botanical sunlit leaf SVG illustration */}
          <svg
            viewBox="0 0 320 240"
            className="w-full h-full"
            role="img"
            aria-label="Ilustrasi pemindaian daun cabai"
          >
            <defs>
              <radialGradient id="sunGlow" cx="72%" cy="22%" r="65%">
                <stop offset="0%" stopColor="#BEF264" stopOpacity="0.45" />
                <stop offset="55%" stopColor="#22C55E" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#14532D" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="leafMain" x1="15%" y1="10%" x2="85%" y2="90%">
                <stop offset="0%" stopColor="#65D678" />
                <stop offset="55%" stopColor="#2FA858" />
                <stop offset="100%" stopColor="#186A3B" />
              </linearGradient>
              <linearGradient id="leafBack" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#48B863" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#14532D" stopOpacity="0.85" />
              </linearGradient>
            </defs>

            {/* Background bokeh circles */}
            <rect width="320" height="240" fill="url(#sunGlow)" />
            <circle cx="52" cy="48" r="28" fill="#86EFAC" opacity="0.14" />
            <circle cx="272" cy="182" r="36" fill="#4ADE80" opacity="0.12" />
            <circle cx="250" cy="45" r="18" fill="#D9F99D" opacity="0.2" />

            {/* Secondary background leaves */}
            <path
              d="M25 185 C35 120, 88 92, 130 108 C115 152, 72 190, 25 185 Z"
              fill="url(#leafBack)"
            />
            <path
              d="M295 85 C255 60, 210 75, 190 112 C226 134, 270 120, 295 85 Z"
              fill="url(#leafBack)"
            />

            {/* Main centered chili leaf */}
            <path
              d="M162 28 C210 68, 224 134, 160 198 C96 134, 110 68, 162 28 Z"
              fill="url(#leafMain)"
              stroke="#A7F3D0"
              strokeOpacity="0.45"
              strokeWidth="1.5"
            />
            {/* Stem & veins */}
            <path
              d="M162 34 C161 95, 160 154, 160 218"
              stroke="#DCFCE7"
              strokeOpacity="0.7"
              strokeWidth="2.5"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M161 72 Q185 88 196 104 M161 98 Q188 116 198 134 M161 128 Q184 144 190 160 M161 76 Q137 92 126 108 M161 104 Q134 122 125 140 M161 134 Q138 150 132 164"
              stroke="#DCFCE7"
              strokeOpacity="0.45"
              strokeWidth="1.5"
              strokeLinecap="round"
              fill="none"
            />

            {/* Subtle diagnostic spot markers */}
            <circle cx="138" cy="112" r="5" fill="#FDE047" opacity="0.85" />
            <circle cx="138" cy="112" r="9" stroke="#FEF08A" strokeOpacity="0.5" strokeWidth="1.5" fill="none" />
            <circle cx="182" cy="134" r="4.5" fill="#FDE047" opacity="0.85" />
          </svg>

          {/* AI Scanner Corner Brackets */}
          <span className="absolute top-4 left-4 w-6 h-6 border-t-[3px] border-l-[3px] border-white/90 rounded-tl-lg" />
          <span className="absolute top-4 right-4 w-6 h-6 border-t-[3px] border-r-[3px] border-white/90 rounded-tr-lg" />
          <span className="absolute bottom-4 left-4 w-6 h-6 border-b-[3px] border-l-[3px] border-white/90 rounded-bl-lg" />
          <span className="absolute bottom-4 right-4 w-6 h-6 border-b-[3px] border-r-[3px] border-white/90 rounded-br-lg" />
        </div>
      </div>

      {/* Floating Detection / Model Status Card (mirrors reference floating white card) */}
      <div className="relative z-10 -mt-14 ml-auto mr-1 sm:mr-0 w-[240px] sm:w-[258px] rounded-2xl bg-white/95 backdrop-blur-md border border-[#E2ECE5] p-4 shadow-[0_14px_34px_rgba(21,91,56,0.16)]">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#168A4B]">
          <CheckCircle2 className="w-4 h-4 text-[#19A65A] shrink-0" />
          <span>{health ? 'Model AI Siap' : 'Validasi CLIP + CNN'}</span>
        </div>

        <div className="mt-1.5 text-[18px] font-extrabold text-[#12231A] leading-tight">
          MobileNetV2
        </div>
        <div className="text-[11.5px] text-[#5F7066] italic">
          {numClasses ? `${numClasses} Kelas Kondisi Daun` : 'Deteksi Penyakit Cabai'}
        </div>

        <div className="mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E9F6EE] text-[#155B38] text-[11px] font-bold">
          <span>
            {accuracy !== null && accuracy !== undefined
              ? `Akurasi Uji: ${accuracy.toFixed(2)}%`
              : 'CLIP ViT-B/32 + CNN'}
          </span>
        </div>
      </div>
    </div>
  );
};

export const AboutChiliVisual: React.FC<{ health: HealthResponse | null }> = ({ health }) => {
  return (
    <div className="relative rounded-[28px] overflow-hidden bg-gradient-to-br from-[#195E38] via-[#1C7A47] to-[#249456] p-6 sm:p-7 text-white shadow-[0_16px_40px_rgba(21,91,56,0.14)]">
      {/* Decorative botanical circles */}
      <div
        className="pointer-events-none absolute -right-10 -top-10 w-44 h-44 rounded-full bg-[#86EFAC]/20 blur-xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -left-8 -bottom-10 w-40 h-40 rounded-full bg-black/15 blur-xl"
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col sm:flex-row items-center gap-5">
        {/* Stylized chili & zoom scanner lens graphic */}
        <div className="relative w-36 h-36 shrink-0 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center backdrop-blur-sm">
          <svg viewBox="0 0 120 120" className="w-28 h-28" aria-hidden="true">
            <path
              d="M60 18 C82 36, 86 72, 60 100 C34 72, 38 36, 60 18 Z"
              fill="#4ADE80"
              opacity="0.9"
            />
            <path
              d="M60 22 L60 104"
              stroke="#ECFDF5"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {/* Chili fruit accent */}
            <path
              d="M84 44 C94 56, 94 78, 82 94 C76 80, 74 60, 84 44 Z"
              fill="#EF4444"
            />
            <path d="M84 44 C85 37, 89 34, 93 34" stroke="#BBF7D0" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            {/* Scanner focus box */}
            <rect
              x="28"
              y="32"
              width="48"
              height="48"
              rx="10"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeDasharray="6 4"
            />
          </svg>
        </div>

        {/* 3 Pipeline Status Cards */}
        <div className="flex-1 w-full space-y-2.5">
          <div className="rounded-xl bg-white/12 border border-white/20 px-3.5 py-2.5 flex items-center justify-between gap-2 backdrop-blur-sm">
            <div className="flex items-center gap-2.5 min-w-0">
              <ShieldCheck className="w-4 h-4 text-[#86EFAC] shrink-0" />
              <span className="text-xs font-semibold truncate">Validasi CLIP ViT-B/32</span>
            </div>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white/15 text-[#DCFCE7] shrink-0">
              {health?.clip_active ? 'Aktif' : 'Siap'}
            </span>
          </div>

          <div className="rounded-xl bg-white/12 border border-white/20 px-3.5 py-2.5 flex items-center justify-between gap-2 backdrop-blur-sm">
            <div className="flex items-center gap-2.5 min-w-0">
              <Cpu className="w-4 h-4 text-[#86EFAC] shrink-0" />
              <span className="text-xs font-semibold truncate">CNN MobileNetV2</span>
            </div>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white/15 text-[#DCFCE7] shrink-0">
              {health?.cnn_active ? 'Aktif' : 'Siap'}
            </span>
          </div>

          <div className="rounded-xl bg-white/12 border border-white/20 px-3.5 py-2.5 flex items-center justify-between gap-2 backdrop-blur-sm">
            <div className="flex items-center gap-2.5 min-w-0">
              <FileText className="w-4 h-4 text-[#86EFAC] shrink-0" />
              <span className="text-xs font-semibold truncate">Basis Pengetahuan CSV</span>
            </div>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white/15 text-[#DCFCE7] shrink-0">
              {health?.csv_active ? `${health.csv_labels_count} Label` : '6 Label'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export const SproutCtaIcon: React.FC = () => (
  <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0 text-[#86EFAC]">
    <Sprout className="w-7 h-7" />
  </div>
);
