import React, { useRef, useState } from 'react';
import { HIDDEN_PAGES } from '../types';
import {
  AlertCircle,
  Camera,
  ImagePlus,
  Lightbulb,
  Loader2,
  RefreshCw,
  ScanLine,
  UploadCloud,
} from 'lucide-react';

interface UploadCardProps {
  selectedFile: File | null;
  previewUrl: string | null;
  isAnalyzing: boolean;
  backendConnected: boolean;
  onFileSelected: (file: File) => void;
  onAnalyze: () => void;
}

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];
const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const UploadCard: React.FC<UploadCardProps> = ({
  selectedFile,
  previewUrl,
  isAnalyzing,
  backendConnected,
  onFileSelected,
  onAnalyze,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const validateAndAccept = (file: File | undefined) => {
    if (!file) return;
    setValidationError(null);

    const lowerName = file.name.toLowerCase();
    const hasValidExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
    const hasValidMime = ALLOWED_TYPES.includes(file.type);

    if (!hasValidMime && !hasValidExt) {
      setValidationError('Format file tidak didukung. Gunakan JPG, PNG, atau WEBP.');
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setValidationError('Ukuran file melebihi batas maksimal 10 MB.');
      return;
    }

    onFileSelected(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    validateAndAccept(file);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const triggerFilePicker = () => {
    if (isAnalyzing) return;
    inputRef.current?.click();
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#E0E8E2] rounded-2xl p-5 shadow-card">
        {/* Card Header */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <h2 className="text-[15px] font-bold text-[#17251D]">Unggah Gambar</h2>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E9F6EE] text-[#155B38] border border-[#C6E6D2]">
            Langkah 1
          </span>
        </div>

        {/* Drag & Drop / Preview Area */}
        <div
          role="button"
          tabIndex={0}
          onClick={triggerFilePicker}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              triggerFilePicker();
            }
          }}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`relative rounded-2xl border-2 border-dashed transition-all cursor-pointer p-4 sm:p-5 flex flex-col items-center justify-center text-center min-h-[270px] ${
            isDragging
              ? 'border-[#168A4B] bg-[#E9F6EE]'
              : 'border-[#168A4B]/45 bg-[#E9F6EE]/45 hover:bg-[#E9F6EE]/70 hover:border-[#168A4B]'
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              validateAndAccept(file);
              e.target.value = '';
            }}
          />

          {previewUrl ? (
            <div className="w-full flex flex-col items-center">
              <div className="w-full overflow-hidden rounded-xl bg-white/80 border border-[#E0E8E2] shadow-sm">
                <img
                  src={previewUrl}
                  alt={selectedFile?.name || 'Pratinjau gambar daun cabai'}
                  className="w-full max-h-[250px] object-contain mx-auto rounded-xl"
                />
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-[#78847D]">
                <span className="font-medium text-[#17251D] truncate max-w-[220px]">
                  {selectedFile?.name}
                </span>
                {selectedFile && (
                  <span>• {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB</span>
                )}
              </div>
              <p className="mt-1 text-[11px] text-[#78847D]">
                Klik atau seret gambar lain untuk mengganti
              </p>
            </div>
          ) : (
            <div className="py-4 px-2 flex flex-col items-center">
              <div className="w-14 h-14 rounded-2xl bg-white border border-[#C6E6D2] shadow-sm flex items-center justify-center text-[#168A4B] mb-3.5">
                <UploadCloud className="w-7 h-7" />
              </div>
              <p className="text-sm font-semibold text-[#17251D]">
                Seret &amp; lepas gambar daun cabai di sini
              </p>
              <p className="mt-1.5 text-xs text-[#78847D]">
                atau klik untuk memilih • JPG, PNG, WEBP • maks 10 MB
              </p>
            </div>
          )}
        </div>

        {/* Validation Error */}
        {validationError && (
          <div className="mt-3 flex items-start gap-2 rounded-xl bg-[#FDECEC] border border-[#F8C6C8] px-3.5 py-2.5 text-xs text-[#B91C1C]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#D92F35]" />
            <span>{validationError}</span>
          </div>
        )}

        {/* Backend offline hint */}
        {!backendConnected && (
          <div className="mt-3 flex items-start gap-2 rounded-xl bg-[#FEF6E6] border border-[#FDE2A7] px-3.5 py-2.5 text-xs text-[#92400E]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#D97706]" />
            <span>
              {HIDDEN_PAGES.includes('settings') ? (
                <>
                  Backend Google Colab belum terhubung. Pastikan server FastAPI di Google Colab
                  sedang aktif sebelum menganalisis.
                </>
              ) : (
                <>
                  Backend Google Colab belum terhubung. Atur URL API di menu <b>Pengaturan</b>{' '}
                  atau <code>VITE_API_BASE_URL</code> sebelum menganalisis.
                </>
              )}
            </span>
          </div>
        )}

        {/* Action Buttons (aligned with reference screenshot composition) */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={triggerFilePicker}
            disabled={isAnalyzing}
            className="h-11 px-4 rounded-xl border border-[#C6E6D2] bg-[#E9F6EE]/70 hover:bg-[#E9F6EE] text-[#155B38] font-semibold text-[13.5px] inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {previewUrl ? (
              <>
                <RefreshCw className="w-4 h-4" />
                <span>Ganti Gambar</span>
              </>
            ) : (
              <>
                <ImagePlus className="w-4 h-4" />
                <span>Pilih Gambar</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onAnalyze}
            disabled={!selectedFile || isAnalyzing}
            className="h-11 px-4 rounded-xl bg-gradient-to-r from-[#168A4B] to-[#19A65A] hover:from-[#155B38] hover:to-[#168A4B] text-white font-semibold text-[13.5px] inline-flex items-center justify-center gap-2 shadow-sm hover:shadow transition-all disabled:from-[#A6CBB4] disabled:to-[#A6CBB4] disabled:cursor-not-allowed"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Menganalisis...</span>
              </>
            ) : (
              <>
                <ScanLine className="w-4 h-4" />
                <span>Analisis Sekarang</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Photography Tips Card (mirrors subtle bottom-left helper card from reference layout) */}
      <div className="bg-white border border-[#E0E8E2] rounded-2xl p-4 shadow-card">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#E9F6EE] text-[#168A4B] flex items-center justify-center shrink-0">
              <Lightbulb className="w-4 h-4" />
            </div>
            <h3 className="text-[13px] font-bold text-[#17251D]">Tips Foto Daun Cabai</h3>
          </div>
          <span className="text-[10.5px] font-semibold text-[#168A4B] bg-[#E9F6EE] px-2 py-0.5 rounded-full">
            Akurasi Optimal
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#78847D]">
          <div className="rounded-xl bg-[#F1F5F2]/80 border border-[#E0E8E2] px-3 py-2 flex items-start gap-2">
            <Camera className="w-3.5 h-3.5 text-[#19A65A] shrink-0 mt-0.5" />
            <span>Fokus pada 1 helai daun cabai yang jelas dan tidak buram.</span>
          </div>
          <div className="rounded-xl bg-[#F1F5F2]/80 border border-[#E0E8E2] px-3 py-2 flex items-start gap-2">
            <Camera className="w-3.5 h-3.5 text-[#19A65A] shrink-0 mt-0.5" />
            <span>Cahaya cukup dengan latar sederhana agar lolos CLIP.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
