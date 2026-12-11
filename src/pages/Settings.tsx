import React, { useState } from 'react';
import { Check, RefreshCw, RotateCcw, Server, User } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import {
  clearApiBaseUrlOverride,
  getApiBaseUrl,
  getEnvApiBaseUrl,
  setApiBaseUrlOverride,
} from '../services/api';
import type { DisplaySettings, HealthResponse } from '../types';

interface SettingsPageProps {
  health: HealthResponse | null;
  healthLoading: boolean;
  healthError: string | null;
  displaySettings: DisplaySettings;
  onUpdateDisplaySettings: (next: DisplaySettings) => void;
  onRefreshConnection: () => Promise<void>;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  health,
  healthLoading,
  healthError,
  displaySettings,
  onUpdateDisplaySettings,
  onRefreshConnection,
}) => {
  const [apiUrlInput, setApiUrlInput] = useState(getApiBaseUrl());
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const envUrl = getEnvApiBaseUrl();

  const handleSaveApiUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiBaseUrlOverride(apiUrlInput);
    setSavedNotice('URL API diperbarui. Menguji koneksi ke backend...');
    await onRefreshConnection();
    setTimeout(() => setSavedNotice(null), 3500);
  };

  const handleResetApiUrl = async () => {
    clearApiBaseUrlOverride();
    setApiUrlInput(envUrl);
    setSavedNotice('URL API dikembalikan ke VITE_API_BASE_URL.');
    await onRefreshConnection();
    setTimeout(() => setSavedNotice(null), 3500);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left: API & Model Status */}
      <div className="lg:col-span-7 space-y-5">
        <div className="bg-white border border-[#E2ECE5] rounded-3xl p-5 sm:p-6 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <Server className="w-4 h-4 text-[#168A4B]" />
              <h2 className="text-[15px] font-bold text-[#17251D]">Koneksi Backend Google Colab</h2>
            </div>
            <StatusBadge
              variant={health ? 'connected' : 'disconnected'}
              label={health ? 'Terhubung' : 'Terputus'}
            />
          </div>

          <form onSubmit={handleSaveApiUrl} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[#17251D] mb-1.5">
                URL API Aktif (<code>VITE_API_BASE_URL</code>)
              </label>
              <input
                type="url"
                value={apiUrlInput}
                onChange={(e) => setApiUrlInput(e.target.value)}
                placeholder="https://xxxx.trycloudflare.com atau http://localhost:8000"
                className="w-full h-10 px-3.5 rounded-xl bg-[#F1F5F2] border border-[#E0E8E2] text-xs text-[#17251D] focus:bg-white focus:outline-none focus:border-[#168A4B]"
              />
              <p className="mt-1.5 text-[11px] text-[#78847D]">
                Nilai bawaan environment: <code>{envUrl || '(belum disetel)'}</code>
              </p>
            </div>

            {savedNotice && (
              <div className="text-xs text-[#155B38] bg-[#E9F6EE] border border-[#C6E6D2] rounded-xl px-3 py-2">
                {savedNotice}
              </div>
            )}

            {healthError && !health && (
              <div className="text-xs text-[#B91C1C] bg-[#FDECEC] border border-[#F8C6C8] rounded-xl px-3 py-2">
                {healthError}
              </div>
            )}

            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="submit"
                className="h-10 px-5 rounded-full bg-[#168A4B] hover:bg-[#155B38] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Simpan &amp; Uji Koneksi</span>
              </button>
              <button
                type="button"
                onClick={onRefreshConnection}
                disabled={healthLoading}
                className="h-10 px-4 rounded-full border border-[#E0E8E2] bg-white hover:bg-[#F4FBF6] text-xs font-semibold text-[#17251D] inline-flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${healthLoading ? 'animate-spin' : ''}`} />
                <span>Uji Ulang</span>
              </button>
              <button
                type="button"
                onClick={handleResetApiUrl}
                className="h-10 px-4 rounded-full border border-[#E0E8E2] bg-white hover:bg-[#F4FBF6] text-xs font-medium text-[#78847D] inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Env</span>
              </button>
            </div>
          </form>
        </div>

        {/* Model Status */}
        <div className="bg-white border border-[#E0E8E2] rounded-2xl p-5 shadow-card">
          <h2 className="text-[15px] font-bold text-[#17251D] mb-4">Status Model &amp; Pipeline</h2>
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between py-2 border-b border-[#E0E8E2]">
              <span className="text-[#78847D]">CNN Klasifikasi</span>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-[#17251D]">
                  {health?.cnn_model_name || 'MobileNetV2'}
                </span>
                <StatusBadge variant={health?.cnn_active ? 'connected' : 'disconnected'} />
              </div>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-[#E0E8E2]">
              <span className="text-[#78847D]">CLIP Validasi Visual</span>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-[#17251D]">
                  {health?.clip_model_name || 'openai/clip-vit-base-patch32'}
                </span>
                <StatusBadge variant={health?.clip_active ? 'connected' : 'disconnected'} />
              </div>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-[#78847D]">Basis Pengetahuan CSV</span>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-[#17251D]">
                  {health?.csv_active ? `${health.csv_labels_count} label` : 'Tidak tersedia'}
                </span>
                <StatusBadge variant={health?.csv_active ? 'connected' : 'disconnected'} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Profile, App Info, Display Settings */}
      <div className="lg:col-span-5 space-y-5">
        <div className="bg-white border border-[#E0E8E2] rounded-2xl p-5 shadow-card">
          <div className="flex items-center gap-2 mb-4">
            <User className="w-4 h-4 text-[#168A4B]" />
            <h2 className="text-[15px] font-bold text-[#17251D]">Profil Admin</h2>
          </div>
          <div className="flex items-center gap-3.5 p-3.5 rounded-xl bg-[#F1F5F2]/80 border border-[#E0E8E2]">
            <div className="w-12 h-12 rounded-full bg-[#E9F6EE] border border-[#C6E6D2] text-[#155B38] font-bold text-sm flex items-center justify-center shrink-0">
              AD
            </div>
            <div>
              <div className="text-sm font-bold text-[#17251D]">Admin</div>
              <div className="text-xs text-[#78847D]">Petani Cabai · Operator CabaiScan</div>
            </div>
          </div>
        </div>

        <div className="bg-white border border-[#E0E8E2] rounded-2xl p-5 shadow-card">
          <h2 className="text-[15px] font-bold text-[#17251D] mb-4">Pengaturan Tampilan</h2>
          <div className="space-y-3 text-xs">
            <label className="flex items-center justify-between gap-3 cursor-pointer p-2.5 rounded-xl hover:bg-[#F1F5F2]">
              <div>
                <div className="font-semibold text-[#17251D]">Tampilkan Detail Validasi CLIP</div>
                <div className="text-[11px] text-[#78847D]">
                  Menampilkan 4 metrik skor CLIP pada halaman Deteksi Penyakit
                </div>
              </div>
              <input
                type="checkbox"
                checked={displaySettings.showClipDetails}
                onChange={(e) =>
                  onUpdateDisplaySettings({
                    ...displaySettings,
                    showClipDetails: e.target.checked,
                  })
                }
                className="w-4 h-4 accent-[#168A4B]"
              />
            </label>

            <label className="flex items-center justify-between gap-3 cursor-pointer p-2.5 rounded-xl hover:bg-[#F1F5F2]">
              <div>
                <div className="font-semibold text-[#17251D]">Tabel Riwayat Ringkas</div>
                <div className="text-[11px] text-[#78847D]">
                  Mengurangi jarak vertikal baris tabel pada halaman Riwayat Deteksi
                </div>
              </div>
              <input
                type="checkbox"
                checked={displaySettings.compactTable}
                onChange={(e) =>
                  onUpdateDisplaySettings({
                    ...displaySettings,
                    compactTable: e.target.checked,
                  })
                }
                className="w-4 h-4 accent-[#168A4B]"
              />
            </label>

            <label className="flex items-center justify-between gap-3 cursor-pointer p-2.5 rounded-xl hover:bg-[#F1F5F2]">
              <div>
                <div className="font-semibold text-[#17251D]">Cek Status Otomatis</div>
                <div className="text-[11px] text-[#78847D]">
                  Memeriksa koneksi backend Colab secara berkala setiap 30 detik
                </div>
              </div>
              <input
                type="checkbox"
                checked={displaySettings.autoRefreshHealth}
                onChange={(e) =>
                  onUpdateDisplaySettings({
                    ...displaySettings,
                    autoRefreshHealth: e.target.checked,
                  })
                }
                className="w-4 h-4 accent-[#168A4B]"
              />
            </label>
          </div>
        </div>

        <div className="bg-white border border-[#E0E8E2] rounded-2xl p-5 shadow-card text-xs space-y-2">
          <h2 className="text-[15px] font-bold text-[#17251D] mb-2">Informasi Aplikasi</h2>
          <div className="flex justify-between py-1.5 border-b border-[#E0E8E2]">
            <span className="text-[#78847D]">Nama Aplikasi</span>
            <span className="font-semibold text-[#17251D]">CabaiScan v1.0</span>
          </div>
          <div className="flex justify-between py-1.5 border-b border-[#E0E8E2]">
            <span className="text-[#78847D]">Arsitektur</span>
            <span className="font-semibold text-[#17251D]">React + FastAPI Google Colab</span>
          </div>
          <div className="flex justify-between py-1.5">
            <span className="text-[#78847D]">Dataset Sumber</span>
            <span className="font-semibold text-[#17251D]">tokisak1/CabaiScan-Dataset</span>
          </div>
        </div>
      </div>
    </div>
  );
};
