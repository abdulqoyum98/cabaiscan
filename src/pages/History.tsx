import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Eye,
  History as HistoryIcon,
  Pencil,
  Search,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { ClassificationCard } from '../components/ClassificationCard';
import { ClipValidationCard } from '../components/ClipValidationCard';
import { DiseaseInfoCards } from '../components/DiseaseInfoCards';
import { StatusBadge } from '../components/StatusBadge';
import type { DisplaySettings, HistoryItem, PredictResponse } from '../types';

interface HistoryPageProps {
  items: HistoryItem[];
  classes: string[];
  loading: boolean;
  error: string | null;
  globalSearch: string;
  selectedId: number | null;
  displaySettings: DisplaySettings;
  onSelect: (id: number | null) => void;
  onRename: (id: number, newName: string) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

export const HistoryPage: React.FC<HistoryPageProps> = ({
  items,
  classes,
  loading,
  error,
  globalSearch,
  selectedId,
  displaySettings,
  onSelect,
  onRename,
  onDelete,
}) => {
  const [localQuery, setLocalQuery] = useState('');
  const [classFilter, setClassFilter] = useState('Semua');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editValue, setEditValue] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const effectiveQuery = (localQuery || globalSearch).trim().toLowerCase();

  const classOptions = useMemo(() => {
    const fromHistory = Array.from(
      new Set(items.filter((i) => i.kelas).map((i) => i.hasil)),
    );
    const prettyClasses = classes.map((c) =>
      c
        .split(' ')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' '),
    );
    return ['Semua', ...Array.from(new Set([...prettyClasses, ...fromHistory]))];
  }, [items, classes]);

  const filteredItems = useMemo(() => {
    return [...items].reverse().filter((item) => {
      if (effectiveQuery) {
        const hay = `${item.nama} ${item.hasil} ${item.kelas || ''}`.toLowerCase();
        if (!hay.includes(effectiveQuery)) return false;
      }
      if (classFilter !== 'Semua' && item.hasil !== classFilter) {
        return false;
      }
      if (statusFilter === 'Valid' && item.status !== 'ok') return false;
      if (statusFilter === 'Perlu Pemeriksaan' && item.status !== 'ragu') return false;
      if (statusFilter === 'Ditolak' && item.status !== 'ditolak') return false;
      return true;
    });
  }, [items, effectiveQuery, classFilter, statusFilter]);

  const selectedItem = useMemo(
    () => items.find((i) => i.id === selectedId) ?? null,
    [items, selectedId],
  );

  const selectedAsPredict: PredictResponse | null = selectedItem
    ? {
        id: selectedItem.id,
        filename: selectedItem.nama,
        waktu: selectedItem.waktu,
        tgl: selectedItem.tgl,
        thumb: selectedItem.thumb,
        status: selectedItem.status,
        message:
          selectedItem.status === 'ditolak'
            ? 'Gambar ditolak oleh validasi CLIP.'
            : '',
        clip: selectedItem.clip_data,
        cnn:
          selectedItem.status !== 'ditolak' && selectedItem.kelas && selectedItem.probabilities
            ? {
                predicted_class: selectedItem.kelas,
                display_name: selectedItem.hasil,
                confidence: selectedItem.conf ?? 0,
                confidence_threshold: 60,
                low_confidence: selectedItem.status === 'ragu',
                probabilities: selectedItem.probabilities,
              }
            : null,
        disease_info: selectedItem.disease_info,
      }
    : null;

  const handleSaveRename = async (id: number) => {
    const trimmed = editValue.trim();
    if (!trimmed) return;
    setBusyId(id);
    try {
      await onRename(id, trimmed);
      setEditingId(null);
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async (id: number) => {
    setBusyId(id);
    try {
      await onDelete(id);
      setConfirmDeleteId(null);
    } finally {
      setBusyId(null);
    }
  };

  const summary = useMemo(() => {
    const validCount = items.filter((i) => i.status === 'ok').length;
    const reviewCount = items.filter((i) => i.status === 'ragu').length;
    const rejectedCount = items.filter((i) => i.status === 'ditolak').length;
    return { total: items.length, validCount, reviewCount, rejectedCount };
  }, [items]);

  return (
    <div className="space-y-6">
      {/* Page Intro Banner */}
      <div className="rounded-[28px] bg-gradient-to-r from-[#EBF6EF] via-[#F4FBF6] to-[#E9F6EE] border border-[#D4ECDD] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#C6E6D2] text-[#155B38] text-[11.5px] font-semibold mb-2">
            <HistoryIcon className="w-3.5 h-3.5 text-[#168A4B]" />
            <span>Arsip Pemindaian</span>
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#12231A] tracking-tight">
            Riwayat Deteksi Daun Cabai
          </h1>
          <p className="text-xs sm:text-sm text-[#5F7066] mt-1">
            Catatan hasil pemindaian, skor validasi CLIP, klasifikasi CNN, dan pengelolaan riwayat
          </p>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white border border-[#E0E8E2] rounded-2xl p-4 shadow-card flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold text-[#78847D]">Total Pindai</p>
            <p className="text-xl font-extrabold text-[#17251D] mt-0.5 tabular-nums">
              {summary.total}
            </p>
          </div>
          <div className="w-9 h-9 rounded-xl bg-[#E9F6EE] text-[#168A4B] flex items-center justify-center shrink-0">
            <HistoryIcon className="w-4 h-4" />
          </div>
        </div>
        <div className="bg-white border border-[#E0E8E2] rounded-2xl p-4 shadow-card flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold text-[#78847D]">Tervalidasi</p>
            <p className="text-xl font-extrabold text-[#168A4B] mt-0.5 tabular-nums">
              {summary.validCount}
            </p>
          </div>
          <div className="w-9 h-9 rounded-xl bg-[#E9F6EE] text-[#19A65A] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>
        <div className="bg-white border border-[#E0E8E2] rounded-2xl p-4 shadow-card flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold text-[#78847D]">Perlu Pemeriksaan</p>
            <p className="text-xl font-extrabold text-[#B45309] mt-0.5 tabular-nums">
              {summary.reviewCount}
            </p>
          </div>
          <div className="w-9 h-9 rounded-xl bg-[#FEF6E6] text-[#D97706] flex items-center justify-center shrink-0">
            <AlertTriangle className="w-4 h-4" />
          </div>
        </div>
        <div className="bg-white border border-[#E0E8E2] rounded-2xl p-4 shadow-card flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold text-[#78847D]">Ditolak CLIP</p>
            <p className="text-xl font-extrabold text-[#D92F35] mt-0.5 tabular-nums">
              {summary.rejectedCount}
            </p>
          </div>
          <div className="w-9 h-9 rounded-xl bg-[#FDECEC] text-[#D92F35] flex items-center justify-center shrink-0">
            <XCircle className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white border border-[#E2ECE5] rounded-3xl p-4 shadow-card flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#78847D] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={localQuery}
            onChange={(e) => setLocalQuery(e.target.value)}
            placeholder="Cari nama gambar atau kelas penyakit..."
            className="w-full h-10 pl-10 pr-4 rounded-full bg-[#F4FBF6] border border-[#DCEADF] text-xs text-[#17251D] focus:bg-white focus:outline-none focus:border-[#168A4B]"
          />
        </div>

        <div className="flex flex-wrap gap-2.5">
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="h-10 px-4 rounded-full bg-[#F4FBF6] border border-[#DCEADF] text-xs font-semibold text-[#17251D] focus:bg-white focus:outline-none focus:border-[#168A4B]"
          >
            {classOptions.map((opt) => (
              <option key={opt} value={opt}>
                Kelas: {opt}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 px-4 rounded-full bg-[#F4FBF6] border border-[#DCEADF] text-xs font-semibold text-[#17251D] focus:bg-white focus:outline-none focus:border-[#168A4B]"
          >
            <option value="Semua">Status: Semua</option>
            <option value="Valid">Status: Valid</option>
            <option value="Perlu Pemeriksaan">Status: Perlu Pemeriksaan</option>
            <option value="Ditolak">Status: Ditolak</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-[#FDECEC] border border-[#F8C6C8] px-4 py-3 text-xs text-[#B91C1C]">
          {error}
        </div>
      )}

      {/* History Table */}
      <div className="bg-white border border-[#E2ECE5] rounded-3xl shadow-[0_10px_30px_rgba(21,91,56,0.06)] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E0E8E2] flex items-center justify-between text-xs text-[#78847D]">
          <span>
            Menampilkan <b className="text-[#17251D]">{filteredItems.length}</b> dari{' '}
            <b className="text-[#17251D]">{items.length}</b> riwayat
          </span>
          <span>Klik baris atau tombol detail untuk melihat analisis lengkap</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="bg-[#F1F5F2]/80 border-b border-[#E0E8E2] text-[11.5px] font-semibold text-[#78847D]">
                <th className="px-4 py-3 w-12">No</th>
                <th className="px-4 py-3 w-16">Thumbnail</th>
                <th className="px-4 py-3">Nama Gambar</th>
                <th className="px-4 py-3">Hasil Prediksi</th>
                <th className="px-4 py-3">Confidence</th>
                <th className="px-4 py-3">Skor CLIP</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Waktu</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E0E8E2] text-xs">
              {loading && items.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-[#78847D]">
                    Memuat riwayat deteksi dari backend...
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-[#78847D]">
                    {items.length === 0
                      ? 'Belum ada riwayat deteksi pada sesi ini.'
                      : 'Tidak ada riwayat yang sesuai dengan filter pencarian.'}
                  </td>
                </tr>
              ) : (
                filteredItems.map((item, idx) => {
                  const isSelected = item.id === selectedId;
                  const isEditing = item.id === editingId;
                  const padY = displaySettings.compactTable ? 'py-2' : 'py-3';

                  return (
                    <tr
                      key={item.id}
                      onClick={() => onSelect(isSelected ? null : item.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-[#E9F6EE]/70' : 'hover:bg-[#F8FAF8]'
                      }`}
                    >
                      <td className={`px-4 ${padY} font-medium text-[#78847D]`}>{idx + 1}</td>
                      <td className={`px-4 ${padY}`}>
                        {item.thumb ? (
                          <img
                            src={item.thumb}
                            alt={item.nama}
                            className="w-10 h-10 rounded-lg object-cover border border-[#E0E8E2]"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-[#E9F6EE]" />
                        )}
                      </td>
                      <td
                        className={`px-4 ${padY} font-semibold text-[#17251D]`}
                        onClick={(e) => {
                          if (isEditing) e.stopPropagation();
                        }}
                      >
                        {isEditing ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={editValue}
                              onChange={(e) => setEditValue(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleSaveRename(item.id);
                                if (e.key === 'Escape') setEditingId(null);
                              }}
                              className="h-8 px-2.5 rounded-lg border border-[#168A4B] bg-white text-xs w-44 focus:outline-none"
                              autoFocus
                            />
                            <button
                              type="button"
                              disabled={busyId === item.id}
                              onClick={() => handleSaveRename(item.id)}
                              className="p-1.5 rounded-lg bg-[#168A4B] text-white hover:bg-[#155B38]"
                              title="Simpan"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="p-1.5 rounded-lg border border-[#E0E8E2] text-[#78847D] hover:bg-[#F1F5F2]"
                              title="Batal"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <span className="truncate block max-w-[200px]">{item.nama}</span>
                        )}
                      </td>
                      <td className={`px-4 ${padY} font-medium text-[#17251D]`}>{item.hasil}</td>
                      <td className={`px-4 ${padY} tabular-nums font-semibold text-[#17251D]`}>
                        {item.conf !== null ? `${item.conf.toFixed(2)}%` : '—'}
                      </td>
                      <td className={`px-4 ${padY} tabular-nums text-[#78847D]`}>
                        {item.clip_chili_score !== null
                          ? item.clip_chili_score.toFixed(4)
                          : '—'}
                      </td>
                      <td className={`px-4 ${padY}`}>
                        <StatusBadge
                          variant={
                            item.status === 'ditolak'
                              ? 'ditolak'
                              : item.status === 'ragu'
                                ? 'ragu'
                                : item.hasil.toLowerCase().includes('sehat')
                                  ? 'healthy'
                                  : 'ok'
                          }
                          label={
                            item.status === 'ditolak'
                              ? 'Ditolak'
                              : item.status === 'ragu'
                                ? 'Perlu Pemeriksaan'
                                : 'Valid'
                          }
                        />
                      </td>
                      <td className={`px-4 ${padY} text-[#78847D] whitespace-nowrap`}>
                        <div>{item.waktu}</div>
                        <div className="text-[10.5px]">{item.tgl}</div>
                      </td>
                      <td
                        className={`px-4 ${padY} text-right whitespace-nowrap`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onSelect(isSelected ? null : item.id)}
                            className="p-1.5 rounded-lg text-[#168A4B] hover:bg-[#E9F6EE]"
                            title="Lihat detail"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(item.id);
                              setEditValue(item.nama);
                            }}
                            className="p-1.5 rounded-lg text-[#78847D] hover:bg-[#F1F5F2] hover:text-[#17251D]"
                            title="Ubah nama gambar"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          {confirmDeleteId === item.id ? (
                            <button
                              type="button"
                              disabled={busyId === item.id}
                              onClick={() => handleConfirmDelete(item.id)}
                              className="px-2 py-1 rounded-lg bg-[#D92F35] text-white text-[11px] font-semibold"
                            >
                              Hapus?
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              className="p-1.5 rounded-lg text-[#D92F35] hover:bg-[#FDECEC]"
                              title="Hapus riwayat"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Selected History Detail View */}
      {selectedItem && selectedAsPredict && (
        <div className="space-y-5 pt-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[15px] font-bold text-[#17251D]">
              Detail Riwayat: {selectedItem.nama}
            </h3>
            <button
              type="button"
              onClick={() => onSelect(null)}
              className="text-xs font-semibold text-[#78847D] hover:text-[#17251D]"
            >
              Tutup Detail
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-4 bg-white border border-[#E0E8E2] rounded-2xl p-4 shadow-card">
              <p className="text-xs font-semibold text-[#78847D] mb-2.5">Gambar Terunggah</p>
              {selectedItem.thumb ? (
                <img
                  src={selectedItem.thumb}
                  alt={selectedItem.nama}
                  className="w-full max-h-[240px] object-contain rounded-xl bg-[#F1F5F2]"
                />
              ) : (
                <div className="h-44 rounded-xl bg-[#F1F5F2] flex items-center justify-center text-xs text-[#78847D]">
                  Thumbnail tidak tersedia
                </div>
              )}
              <div className="mt-3 text-xs text-[#78847D]">
                Waktu pemindaian: <b className="text-[#17251D]">{selectedItem.tgl} {selectedItem.waktu}</b>
              </div>
            </div>

            <div className="lg:col-span-8 space-y-5">
              <ClassificationCard result={selectedAsPredict} isAnalyzing={false} error={null} />
              <ClipValidationCard
                clip={selectedItem.clip_data}
                lowConfidence={selectedItem.status === 'ragu'}
              />
            </div>
          </div>

          <DiseaseInfoCards
            diseaseInfo={selectedItem.disease_info}
            diseaseTitle={selectedItem.hasil}
            resultStatus={selectedItem.status}
            confidence={selectedItem.conf}
          />
        </div>
      )}
    </div>
  );
};
