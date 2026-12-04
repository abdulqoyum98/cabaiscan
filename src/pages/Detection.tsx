import React from 'react';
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
      {/* Main 40% / 60% Two-Column Detection Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column (~40% -> 5 of 12 cols on lg, exact 40/60 on xl via custom grid or 5/7) */}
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

        {/* Right Column (~60% -> 7 of 12 cols) */}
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
