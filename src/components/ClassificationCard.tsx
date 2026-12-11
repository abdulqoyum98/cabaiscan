import React from 'react';
import { AlertTriangle, Leaf, Loader2, ShieldAlert } from 'lucide-react';
import type { PredictResponse } from '../types';
import { StatusBadge } from './StatusBadge';

interface ClassificationCardProps {
  result: PredictResponse | null;
  isAnalyzing: boolean;
  error: string | null;
}

const PROBABILITY_PALETTE = [
  '#168A4B',
  '#19A65A',
  '#D97706',
  '#2563EB',
  '#7C3AED',
  '#0D9488',
  '#D92F35',
];

export const ClassificationCard: React.FC<ClassificationCardProps> = ({
  result,
  isAnalyzing,
  error,
}) => {
  return (
    <div className="bg-white border border-[#E2ECE5] rounded-3xl p-5 sm:p-6 shadow-[0_10px_30px_rgba(21,91,56,0.06)]">
      <div className="flex items-center justify-between gap-2 mb-4">
        <h2 className="text-[16px] font-bold text-[#12231A]">Hasil Klasifikasi CNN</h2>
        {result?.cnn && (
          <StatusBadge
            variant={
              result.cnn.low_confidence
                ? 'ragu'
                : result.cnn.display_name.toLowerCase().includes('sehat')
                  ? 'healthy'
                  : 'ok'
            }
            label={
              result.cnn.low_confidence
                ? 'Perlu Pemeriksaan'
                : result.cnn.display_name.toLowerCase().includes('sehat')
                  ? 'Daun Sehat'
                  : 'Terdeteksi Penyakit'
            }
          />
        )}
      </div>

      {isAnalyzing ? (
        <div className="py-12 flex flex-col items-center justify-center text-center">
          <Loader2 className="w-8 h-8 text-[#168A4B] animate-spin mb-3" />
          <p className="text-sm font-semibold text-[#17251D]">
            Memproses validasi CLIP dan klasifikasi CNN...
          </p>
          <p className="text-xs text-[#78847D] mt-1">
            Menunggu respons model MobileNetV2 dari backend Google Colab
          </p>
        </div>
      ) : error ? (
        <div className="rounded-xl bg-[#FDECEC] border border-[#F8C6C8] p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-[#D92F35] shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-[#991B1B]">Analisis Gagal</p>
            <p className="text-xs text-[#B91C1C] mt-1 leading-relaxed">{error}</p>
          </div>
        </div>
      ) : !result ? (
        <div className="py-10 px-4 rounded-xl bg-[#F1F5F2]/70 border border-dashed border-[#E0E8E2] text-center">
          <div className="w-11 h-11 rounded-full bg-white border border-[#E0E8E2] flex items-center justify-center mx-auto mb-3 text-[#168A4B]">
            <Leaf className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-[#17251D]">
            Belum ada hasil klasifikasi
          </p>
          <p className="text-xs text-[#78847D] mt-1 max-w-md mx-auto">
            Unggah foto daun cabai lalu klik <b>Analisis Sekarang</b> untuk melihat hasil prediksi
            MobileNetV2 dan distribusi probabilitas seluruh kelas.
          </p>
        </div>
      ) : result.status === 'ditolak' || !result.cnn ? (
        <div className="rounded-xl bg-[#FDECEC] border border-[#F8C6C8] p-5 flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-white border border-[#F8C6C8] flex items-center justify-center shrink-0 text-[#D92F35]">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#991B1B]">
              Klasifikasi CNN Dihentikan — Gambar Ditolak CLIP
            </p>
            <p className="text-xs text-[#B91C1C] mt-1 leading-relaxed">
              {result.message ||
                'Gambar tidak terdeteksi sebagai daun cabai atau tidak memenuhi kriteria ambang batas CLIP. Silakan unggah foto daun cabai yang lebih jelas.'}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
          {/* Left Panel: Main CNN Prediction */}
          <div
            className={`md:col-span-5 rounded-2xl p-4 sm:p-5 border flex flex-col justify-between ${
              result.cnn.low_confidence
                ? 'bg-[#FEF6E6]/60 border-[#FDE2A7]'
                : result.cnn.display_name.toLowerCase().includes('sehat')
                  ? 'bg-[#E9F6EE]/70 border-[#BEE5CE]'
                  : 'bg-[#F8FAF8] border-[#E0E8E2]'
            }`}
          >
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#78847D]">
                {result.cnn.display_name.toLowerCase().includes('sehat')
                  ? 'Kondisi Daun'
                  : 'Prediksi Penyakit'}
              </span>
              <h3 className="mt-1.5 text-xl font-bold text-[#17251D] leading-snug">
                {result.cnn.display_name}
              </h3>
            </div>

            <div className="mt-5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-medium text-[#78847D]">Confidence Score</span>
                <span className="text-3xl font-extrabold text-[#17251D] tracking-tight">
                  {result.cnn.confidence.toFixed(2)}%
                </span>
              </div>

              <div className="mt-2.5 h-2.5 w-full rounded-full bg-[#E0E8E2] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    result.cnn.low_confidence
                      ? 'bg-[#D97706]'
                      : result.cnn.display_name.toLowerCase().includes('sehat')
                        ? 'bg-[#19A65A]'
                        : 'bg-[#168A4B]'
                  }`}
                  style={{ width: `${Math.min(100, Math.max(0, result.cnn.confidence))}%` }}
                />
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 text-[11px] text-[#78847D]">
                <span>Ambang batas CNN: {result.cnn.confidence_threshold.toFixed(0)}%</span>
                {result.cnn.low_confidence && (
                  <span className="font-semibold text-[#B45309]">Keyakinan rendah</span>
                )}
              </div>
            </div>
          </div>

          {/* Right Panel: Probability Distribution Bars */}
          <div className="md:col-span-7 flex flex-col justify-center">
            <div className="text-xs font-semibold text-[#78847D] uppercase tracking-wider mb-3">
              Distribusi Probabilitas Kelas
            </div>
            <div className="space-y-2.5">
              {[...result.cnn.probabilities]
                .sort((a, b) => b.probability - a.probability)
                .map((item, idx) => {
                  const isTop = idx === 0;
                  const barColor = isTop
                    ? '#168A4B'
                    : PROBABILITY_PALETTE[(idx + 1) % PROBABILITY_PALETTE.length];

                  return (
                    <div key={item.class_name} className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span
                          className={`truncate ${
                            isTop ? 'font-bold text-[#17251D]' : 'font-medium text-[#47554C]'
                          }`}
                        >
                          {item.display_name}
                        </span>
                        <span
                          className={`tabular-nums shrink-0 ${
                            isTop ? 'font-bold text-[#155B38]' : 'font-semibold text-[#78847D]'
                          }`}
                        >
                          {item.probability.toFixed(2)}%
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#F1F5F2] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${Math.max(item.probability, item.probability > 0 ? 1.2 : 0)}%`,
                            backgroundColor: barColor,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
