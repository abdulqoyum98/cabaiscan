import React from 'react';
import { Check, Cpu, FileText, Loader2, ShieldCheck, Upload, X } from 'lucide-react';
import type { DetectionStepsState, StepStatus } from '../types';

interface DetectionProgressProps {
  steps: DetectionStepsState;
}

const STEP_META: {
  key: keyof DetectionStepsState;
  label: string;
  icon: React.ReactNode;
}[] = [
  { key: 'upload', label: 'Unggah Gambar', icon: <Upload className="w-4 h-4" /> },
  { key: 'clip', label: 'Validasi CLIP', icon: <ShieldCheck className="w-4 h-4" /> },
  { key: 'cnn', label: 'Klasifikasi CNN', icon: <Cpu className="w-4 h-4" /> },
  { key: 'info', label: 'Info Penyakit', icon: <FileText className="w-4 h-4" /> },
];

const STATUS_TEXT: Record<StepStatus, string> = {
  waiting: 'Menunggu',
  processing: 'Sedang diproses',
  done: 'Selesai',
  failed: 'Gagal',
};

export const DetectionProgress: React.FC<DetectionProgressProps> = ({ steps }) => {
  return (
    <div className="bg-white border border-[#E0E8E2] rounded-2xl p-4 sm:p-5 shadow-card">
      <div className="overflow-x-auto pb-1">
        <div className="min-w-[520px] flex items-start justify-between">
          {STEP_META.map((step, idx) => {
            const status = steps[step.key];
            const nextStatus =
              idx < STEP_META.length - 1 ? steps[STEP_META[idx + 1].key] : null;

            const circleClass =
              status === 'done'
                ? 'bg-[#19A65A] text-white border-[#19A65A]'
                : status === 'processing'
                  ? 'bg-[#E9F6EE] text-[#168A4B] border-[#168A4B] ring-4 ring-[#168A4B]/15'
                  : status === 'failed'
                    ? 'bg-[#D92F35] text-white border-[#D92F35]'
                    : 'bg-[#F1F5F2] text-[#78847D] border-[#E0E8E2]';

            const statusColor =
              status === 'done'
                ? 'text-[#168A4B]'
                : status === 'processing'
                  ? 'text-[#168A4B] font-semibold'
                  : status === 'failed'
                    ? 'text-[#D92F35] font-semibold'
                    : 'text-[#78847D]';

            const lineClass =
              status === 'done' && nextStatus !== 'waiting'
                ? nextStatus === 'failed'
                  ? 'bg-[#D92F35]'
                  : 'bg-[#19A65A]'
                : status === 'failed'
                  ? 'bg-[#F8C6C8]'
                  : 'bg-[#E0E8E2]';

            return (
              <React.Fragment key={step.key}>
                <div className="flex flex-col items-center text-center w-28 shrink-0">
                  <div
                    className={`w-9 h-9 rounded-full border-2 flex items-center justify-center transition-all ${circleClass}`}
                  >
                    {status === 'done' ? (
                      <Check className="w-4 h-4 stroke-[2.5]" />
                    ) : status === 'processing' ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : status === 'failed' ? (
                      <X className="w-4 h-4 stroke-[2.5]" />
                    ) : (
                      step.icon
                    )}
                  </div>
                  <div className="mt-2 text-xs font-semibold text-[#17251D] leading-tight">
                    {step.label}
                  </div>
                  <div className={`mt-0.5 text-[11px] ${statusColor}`}>
                    {STATUS_TEXT[status]}
                  </div>
                </div>

                {idx < STEP_META.length - 1 && (
                  <div className="flex-1 pt-[17px] px-1">
                    <div className={`h-[2px] w-full rounded-full transition-colors ${lineClass}`} />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
};
