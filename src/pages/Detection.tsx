import React from 'react';
import { Leaf } from 'lucide-react';
import { UploadCard } from '../components/UploadCard';
import { DetectionProgress } from '../components/DetectionProgress';
import { ClassificationCard } from '../components/ClassificationCard';
import { ClipValidationCard } from '../components/ClipValidationCard';
import { DiseaseInfoCards } from '../components/DiseaseInfoCards';
import type {
  DetectionStepsState,
  DisplaySettings,
  HealthResponse,
  PredictResponse,
} from '../types';

interface DetectionPageProps {
  selectedFile: File | null;
  previewUrl: string | null;
  isAnalyzing: boolean;
  steps: DetectionStepsState;
  result: PredictResponse | null;
  error: string | null;
  health: HealthResponse | null;
  displaySettings: DisplaySettings;
  onFileSelected: (file: File) => void;
  onAnalyze: () => void;
}

export const DetectionPage: React.FC<DetectionPageProps> = ({
  selectedFile,
  previewUrl,
  isAnalyzing,
  steps,
  result,
  error,
  health,
  displaySettings,
  onFileSelected,
  onAnalyze,
}) => {
  return (
    <div className="space-y-6">
      {/* Page Intro Banner (matches reference soft-mint & pill style) */}
      <div className="rounded-[28px] bg-gradient-to-r from-[#EBF6EF] via-[#F4FBF6] to-[#E9F6EE] border border-[#D4ECDD] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#C6E6D2] text-[#155B38] text-[11.5px] font-semibold mb-2">
            <Leaf className="w-3.5 h-3.5 text-[#168A4B]" />
            <span>Diagnosis AI · CLIP Zero-Shot + MobileNetV2</span>
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#12231A] tracking-tight">
            Deteksi Penyakit Daun Cabai
          </h1>
          <p className="text-xs sm:text-sm text-[#5F7066] mt-1">
            Unggah foto daun &rarr; validasi CLIP &rarr; klasifikasi CNN &rarr; rekomendasi penanganan
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 text-xs">
          <span className="px-3 py-1.5 rounded-full bg-white border border-[#D4ECDD] font-semibold text-[#155B38]">
            JPG / PNG / WEBP &bull; Maks 10 MB
          </span>
        </div>
      </div>

      {/* Main 40% / 60% Two-Column Detection Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (~40%) */}
        <div className="lg:col-span-5">
          <UploadCard
            selectedFile={selectedFile}
            previewUrl={previewUrl}
            isAnalyzing={isAnalyzing}
            backendConnected={Boolean(health)}
            onFileSelected={onFileSelected}
            onAnalyze={onAnalyze}
          />
        </div>

        {/* Right Column (~60%) */}
        <div className="lg:col-span-7 space-y-5">
          <DetectionProgress steps={steps} />

          <ClassificationCard
            result={result}
            isAnalyzing={isAnalyzing}
            error={error}
          />

          {displaySettings.showClipDetails && (
            <ClipValidationCard
              clip={result?.clip ?? null}
              lowConfidence={Boolean(result?.cnn?.low_confidence)}
              defaultThresholds={health?.thresholds ?? null}
            />
          )}
        </div>
      </div>

      {/* Full-width Disease Knowledge Cards */}
      <DiseaseInfoCards
        diseaseInfo={result?.disease_info ?? null}
        diseaseTitle={result?.cnn?.display_name ?? null}
        resultStatus={result?.status ?? null}
        confidence={result?.cnn?.confidence ?? null}
        confidenceThreshold={
          result?.cnn?.confidence_threshold ?? health?.thresholds?.cnn_confidence ?? 60
        }
      />
    </div>
  );
};
