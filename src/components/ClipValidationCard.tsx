import React from 'react';
import { Info, ShieldCheck } from 'lucide-react';
import type { ClipValidationResult, ThresholdConfig } from '../types';
import { StatusBadge } from './StatusBadge';

interface ClipValidationCardProps {
  clip: ClipValidationResult | null;
  lowConfidence?: boolean;
  defaultThresholds?: ThresholdConfig | null;
}

export const ClipValidationCard: React.FC<ClipValidationCardProps> = ({
  clip,
  lowConfidence = false,
  defaultThresholds,
}) => {
  const leafThr = clip?.thresholds?.leaf_score ?? defaultThresholds?.leaf_score ?? 0.14;
  const leafMarginThr = clip?.thresholds?.leaf_margin ?? defaultThresholds?.leaf_margin ?? -0.02;
  const chiliMarginThr =
    clip?.thresholds?.chili_margin ?? defaultThresholds?.chili_margin ?? -0.08;

  const badge = !clip
    ? null
    : !clip.accepted
      ? { variant: 'ditolak' as const, label: 'Tidak Lolos Validasi' }
      : lowConfidence
        ? { variant: 'ragu' as const, label: 'Perlu Pemeriksaan' }
        : { variant: 'healthy' as const, label: 'Lolos Validasi' };

  const metrics = [
    {
      label: 'Skor Daun',
      value: clip ? clip.leaf_score.toFixed(4) : '—',
      sub: `Min ${leafThr.toFixed(2)}`,
    },
    {
      label: 'Skor Non-Daun',
      value: clip ? clip.nonleaf_score.toFixed(4) : '—',
      sub: clip ? `Margin daun ${clip.leaf_margin >= 0 ? '+' : ''}${clip.leaf_margin.toFixed(4)}` : 'Pembanding non-daun',
    },
    {
      label: 'Skor Cabai',
      value: clip ? clip.chili_score.toFixed(4) : '—',
      sub: clip ? `Tanaman lain ${clip.otherplant_score.toFixed(4)}` : 'Kemiripan daun cabai',
    },
    {
      label: 'Margin Cabai',
      value: clip ? `${clip.chili_margin >= 0 ? '+' : ''}${clip.chili_margin.toFixed(4)}` : '—',
      sub: `Min ${chiliMarginThr.toFixed(2)}`,
    },
  ];

  return (
    <div className="bg-white border border-[#E2ECE5] rounded-3xl p-5 sm:p-6 shadow-[0_10px_30px_rgba(21,91,56,0.06)]">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-[#E3F5EA] text-[#168A4B] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <h2 className="text-[16px] font-bold text-[#12231A]">
            Validasi Visual CLIP (Zero-Shot)
          </h2>
        </div>
        {badge && <StatusBadge variant={badge.variant} label={badge.label} />}
      </div>

      {/* 4 Metric Boxes */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {metrics.map((m) => (
          <div
            key={m.label}
            className="rounded-xl bg-[#F1F5F2]/80 border border-[#E0E8E2] px-3.5 py-3 transition-colors hover:border-[#C6E6D2] hover:bg-[#E9F6EE]/40"
          >
            <div className="text-[11px] font-medium text-[#78847D]">{m.label}</div>
            <div className="mt-1 text-lg font-bold text-[#17251D] tabular-nums">{m.value}</div>
            <div className="mt-0.5 text-[10.5px] text-[#78847D] truncate">{m.sub}</div>
          </div>
        ))}
      </div>

      {/* Rejection Notice when CLIP fails */}
      {clip && !clip.accepted && (
        <div className="mt-3 rounded-xl bg-[#FDECEC] border border-[#F8C6C8] px-3.5 py-2.5 text-xs text-[#B91C1C]">
          Gambar dinilai bukan daun cabai atau belum memenuhi ambang validasi CLIP sehingga proses
          klasifikasi CNN dihentikan.
        </div>
      )}

      {/* Notebook Threshold Info */}
      <div className="mt-3 flex items-start gap-2 rounded-xl bg-[#E9F6EE]/55 border border-[#D4ECDD] px-3.5 py-2.5 text-[11.5px] text-[#155B38]">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#168A4B]" />
        <span>
          Ambang batas notebook (<code>validate_chili_leaf</code>):{' '}
          <b>Skor Daun ≥ {leafThr.toFixed(2)}</b> ·{' '}
          <b>Margin Daun ≥ {leafMarginThr.toFixed(2)}</b> ·{' '}
          <b>Margin Cabai ≥ {chiliMarginThr.toFixed(2)}</b>
        </span>
      </div>
    </div>
  );
};
