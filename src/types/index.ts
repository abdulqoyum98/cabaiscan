export type PageKey =
  | 'dashboard'
  | 'detection'
  | 'history'
  | 'knowledge'
  | 'about'
  | 'settings';

export const HIDDEN_PAGES: readonly PageKey[] = ['history', 'about'];

export type StepStatus = 'waiting' | 'processing' | 'done' | 'failed';

export interface DetectionStepsState {
  upload: StepStatus;
  clip: StepStatus;
  cnn: StepStatus;
  info: StepStatus;
}

export interface ThresholdConfig {
  leaf_score: number;
  leaf_margin: number;
  chili_margin: number;
  cnn_confidence: number;
}

export interface HealthResponse {
  status: string;
  cnn_active: boolean;
  cnn_model_name: string;
  clip_active: boolean;
  clip_model_name: string;
  clip_device: string;
  csv_active: boolean;
  csv_labels_count: number;
  csv_filename: string;
  classes: string[];
  thresholds: ThresholdConfig;
}

export interface ClipValidationResult {
  accepted: boolean;
  leaf_score: number;
  nonleaf_score: number;
  leaf_margin: number;
  chili_score: number;
  otherplant_score: number;
  chili_margin: number;
  thresholds?: {
    leaf_score: number;
    leaf_margin: number;
    chili_margin: number;
  };
}

export interface ClassProbability {
  class_name: string;
  display_name: string;
  probability: number;
}

export interface DiseaseInfo {
  id: string;
  label: string;
  penyebab: string;
  gejala: string;
  solusi_pengobatan: string;
  rekomendasi_obat: string;
  pencegahan: string;
  source?: string;
}

export interface CnnPredictionResult {
  predicted_class: string;
  display_name: string;
  confidence: number;
  confidence_threshold: number;
  low_confidence: boolean;
  probabilities: ClassProbability[];
}

export interface PredictResponse {
  id: number;
  filename: string;
  waktu: string;
  tgl: string;
  thumb: string;
  status: 'ok' | 'ragu' | 'ditolak';
  message: string;
  clip: ClipValidationResult;
  cnn: CnnPredictionResult | null;
  disease_info: DiseaseInfo | null;
}

export interface HistoryItem {
  id: number;
  nama: string;
  waktu: string;
  tgl: string;
  thumb: string;
  status: 'ok' | 'ragu' | 'ditolak';
  hasil: string;
  kelas: string | null;
  conf: number | null;
  clip_chili_score: number | null;
  clip_data: ClipValidationResult;
  probabilities: ClassProbability[] | null;
  disease_info: DiseaseInfo | null;
}

export interface ClassDistributionItem {
  class_name: string;
  display_name: string;
  count: number;
  train: number;
  val: number;
  test: number;
}

export interface ActivityPoint {
  label: string;
  total: number;
  valid: number;
  rejected: number;
}

export interface PerClassMetric {
  class_name: string;
  display_name: string;
  precision: number;
  recall: number;
  f1_score: number;
  support: number;
}

export interface ModelPerformanceData {
  accuracy: number | null;
  loss: number | null;
  train_loss: number | null;
  val_loss: number | null;
  macro_precision: number | null;
  macro_recall: number | null;
  macro_f1: number | null;
  weighted_precision: number | null;
  weighted_recall: number | null;
  weighted_f1: number | null;
  per_class: PerClassMetric[];
  confusion_matrix: number[][] | null;
  classes: string[];
  model_info: {
    architecture: string;
    mode: string;
    img_size: number[];
    total_train: number;
    total_val: number;
    total_test: number;
    epochs_trained: number | null;
    best_val_accuracy: number | null;
  };
}

export interface DashboardStatsResponse {
  model_accuracy: number | null;
  total_dataset: number;
  num_classes: number;
  total_detections: number;
  accepted_detections: number;
  rejected_detections: number;
  class_distribution: ClassDistributionItem[];
  recent_activity: HistoryItem[];
  activity_timeline: ActivityPoint[];
  knowledge_base: DiseaseInfo[];
  model_performance: ModelPerformanceData;
}

export interface DisplaySettings {
  compactTable: boolean;
  showClipDetails: boolean;
  autoRefreshHealth: boolean;
}
