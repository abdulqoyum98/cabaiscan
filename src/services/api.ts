import axios, { AxiosError } from 'axios';
import type {
  DashboardStatsResponse,
  HealthResponse,
  HistoryItem,
  PredictResponse,
} from '../types';

const STORAGE_KEY_API_URL = 'cabaiscan_api_base_url';

export function getEnvApiBaseUrl(): string {
  return (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
}

export function getApiBaseUrl(): string {
  if (typeof window !== 'undefined') {
    const stored = window.localStorage.getItem(STORAGE_KEY_API_URL);
    if (stored && stored.trim()) {
      return stored.trim().replace(/\/+$/, '');
    }
  }
  return getEnvApiBaseUrl();
}

export function setApiBaseUrlOverride(url: string): void {
  if (typeof window === 'undefined') return;
  const cleaned = url.trim().replace(/\/+$/, '');
  if (!cleaned) {
    window.localStorage.removeItem(STORAGE_KEY_API_URL);
  } else {
    window.localStorage.setItem(STORAGE_KEY_API_URL, cleaned);
  }
}

export function clearApiBaseUrlOverride(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_KEY_API_URL);
}

function createClient() {
  const baseURL = getApiBaseUrl();
  const headers: Record<string, string> = {};
  if (baseURL.includes('ngrok')) {
    headers['ngrok-skip-browser-warning'] = 'true';
  }
  return axios.create({
    baseURL,
    timeout: 60000,
    headers,
  });
}

export function extractApiError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const axErr = error as AxiosError<{ detail?: string; message?: string }>;
    if (axErr.response?.data?.detail) return axErr.response.data.detail;
    if (axErr.response?.data?.message) return axErr.response.data.message;
    if (axErr.code === 'ECONNABORTED') {
      return 'Permintaan melebihi batas waktu. Periksa koneksi ke backend Google Colab.';
    }
    if (!axErr.response) {
      const target = getApiBaseUrl() || '(VITE_API_BASE_URL belum diatur)';
      return `Tidak dapat terhubung ke backend (${target}). Pastikan server FastAPI di Google Colab aktif.`;
    }
    return `Kesalahan server (${axErr.response.status}).`;
  }
  if (error instanceof Error) return error.message;
  return 'Terjadi kesalahan yang tidak diketahui.';
}

export async function fetchHealth(): Promise<HealthResponse> {
  const base = getApiBaseUrl();
  if (!base) {
    throw new Error('VITE_API_BASE_URL belum dikonfigurasi.');
  }
  const client = createClient();
  const { data } = await client.get<HealthResponse>('/api/health');
  return data;
}

export async function fetchDashboardStats(): Promise<DashboardStatsResponse> {
  const base = getApiBaseUrl();
  if (!base) {
    throw new Error('VITE_API_BASE_URL belum dikonfigurasi.');
  }
  const client = createClient();
  const { data } = await client.get<DashboardStatsResponse>('/api/dashboard/stats');
  return data;
}

export async function predictLeafImage(
  file: File,
  onUploadProgress?: (percent: number) => void,
): Promise<PredictResponse> {
  const base = getApiBaseUrl();
  if (!base) {
    throw new Error('VITE_API_BASE_URL belum dikonfigurasi.');
  }
  const client = createClient();
  const formData = new FormData();
  formData.append('file', file);

  const { data } = await client.post<PredictResponse>('/api/predict', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress: (evt) => {
      if (onUploadProgress && evt.total) {
        onUploadProgress(Math.round((evt.loaded / evt.total) * 100));
      }
    },
  });
  return data;
}

export async function fetchHistory(): Promise<HistoryItem[]> {
  const base = getApiBaseUrl();
  if (!base) {
    throw new Error('VITE_API_BASE_URL belum dikonfigurasi.');
  }
  const client = createClient();
  const { data } = await client.get<{ items: HistoryItem[] } | HistoryItem[]>('/api/history');
  return Array.isArray(data) ? data : data.items;
}

export async function renameHistoryItem(id: number, nama: string): Promise<HistoryItem> {
  const client = createClient();
  const { data } = await client.patch<HistoryItem>(`/api/history/${id}`, { nama });
  return data;
}

export async function deleteHistoryItem(id: number): Promise<void> {
  const client = createClient();
  await client.delete(`/api/history/${id}`);
}
