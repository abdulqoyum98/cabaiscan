import React, { useMemo, useState } from 'react';
import {
  Activity,
  BookOpen,
  Bug,
  Pill,
  Search,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import type { DiseaseInfo } from '../types';

interface KnowledgeBasePageProps {
  items: DiseaseInfo[];
  loading: boolean;
  error: string | null;
  globalSearch: string;
}

type CategoryFilter = 'all' | 'disease' | 'healthy';

export const KnowledgeBasePage: React.FC<KnowledgeBasePageProps> = ({
  items,
  loading,
  error,
  globalSearch,
}) => {
  const [localSearch, setLocalSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const effectiveQuery = (localSearch || globalSearch).trim().toLowerCase();

  const filtered = useMemo(() => {
    return items.filter((d) => {
      const isHealthy = d.label.toLowerCase().includes('sehat');
      if (categoryFilter === 'healthy' && !isHealthy) return false;
      if (categoryFilter === 'disease' && isHealthy) return false;
      if (!effectiveQuery) return true;
      return `${d.id} ${d.label} ${d.penyebab} ${d.gejala} ${d.solusi_pengobatan} ${d.rekomendasi_obat} ${d.pencegahan}`
        .toLowerCase()
        .includes(effectiveQuery);
    });
  }, [items, effectiveQuery, categoryFilter]);

  return (
    <div className="space-y-6">
      {/* Page Intro Banner */}
      <div className="rounded-[28px] bg-gradient-to-r from-[#EBF6EF] via-[#F4FBF6] to-[#E9F6EE] border border-[#D4ECDD] p-5 sm:p-6">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#C6E6D2] text-[#155B38] text-[11.5px] font-semibold mb-2">
          <BookOpen className="w-3.5 h-3.5 text-[#168A4B]" />
          <span>Referensi Dataset.csv</span>
        </span>
        <h1 className="text-xl sm:text-2xl font-extrabold text-[#12231A] tracking-tight">
          Basis Pengetahuan Penyakit Daun Cabai
        </h1>
        <p className="text-xs sm:text-sm text-[#5F7066] mt-1">
          Kumpulan penyebab, gejala, solusi pengobatan, rekomendasi obat, dan pencegahan tiap kategori daun
        </p>
      </div>

      {/* Search, Filter Pills & Header Bar */}
      <div className="bg-white border border-[#E2ECE5] rounded-3xl p-4 shadow-card flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#78847D] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Cari penyakit, penyebab, gejala, atau rekomendasi obat..."
            className="w-full h-10 pl-10 pr-4 rounded-full bg-[#F4FBF6] border border-[#DCEADF] text-xs text-[#17251D] focus:bg-white focus:outline-none focus:border-[#168A4B] focus:ring-2 focus:ring-[#168A4B]/15 transition-all"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { key: 'all' as const, label: 'Semua' },
            { key: 'disease' as const, label: 'Penyakit / Hama' },
            { key: 'healthy' as const, label: 'Daun Sehat' },
          ].map((tab) => {
            const active = categoryFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setCategoryFilter(tab.key)}
                className={`h-9 px-4 rounded-full text-xs font-semibold transition-all ${
                  active
                    ? 'bg-[#168A4B] text-white shadow-sm'
                    : 'bg-[#F4FBF6] text-[#5F7066] hover:text-[#12231A] border border-[#DCEADF]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}

          <div className="inline-flex items-center gap-2 text-xs text-[#78847D] px-3 h-9 rounded-xl bg-[#E9F6EE]/70 border border-[#C6E6D2] shrink-0">
            <BookOpen className="w-4 h-4 text-[#168A4B]" />
            <span>
              <b className="text-[#155B38]">{filtered.length}</b> / {items.length} kelas
            </span>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-[#FDECEC] border border-[#F8C6C8] px-4 py-3 text-xs text-[#B91C1C]">
          {error}
        </div>
      )}

      {loading && items.length === 0 ? (
        <div className="bg-white border border-[#E0E8E2] rounded-2xl p-10 text-center text-xs text-[#78847D]">
          Memuat basis pengetahuan dari Google Colab...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-[#E0E8E2] rounded-2xl p-10 text-center text-xs text-[#78847D]">
          {items.length === 0
            ? 'Basis pengetahuan belum tersedia. Hubungkan backend Google Colab untuk memuat Dataset.csv.'
            : 'Tidak ada penyakit yang cocok dengan filter atau kata kunci pencarian.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {filtered.map((disease) => {
            const isHealthy = disease.label.toLowerCase().includes('sehat');
            return (
              <article
                key={disease.id || disease.label}
                className="bg-white border border-[#E2ECE5] rounded-3xl overflow-hidden shadow-[0_10px_28px_rgba(21,91,56,0.06)] transition-all duration-200 hover:shadow-soft hover:border-[#C6E6D2]"
              >
                <div
                  className={`h-1.5 w-full ${isHealthy ? 'bg-[#19A65A]' : 'bg-[#D92F35]/85'}`}
                />
                <div className="p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3 border-b border-[#E0E8E2] pb-3.5">
                    <div>
                      <span className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#E9F6EE] text-[#155B38] border border-[#C6E6D2] mb-1.5">
                        ID: {disease.id}
                      </span>
                      <h2 className="text-base font-bold text-[#17251D]">{disease.label}</h2>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border shrink-0 ${
                        isHealthy
                          ? 'bg-[#E9F6EE] text-[#155B38] border-[#BEE5CE]'
                          : 'bg-[#FDECEC] text-[#D92F35] border-[#F8C6C8]'
                      }`}
                    >
                      {isHealthy ? 'Kondisi Sehat' : 'Penyakit / Hama'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs leading-relaxed">
                    <div className="rounded-xl bg-[#FDEEDD]/45 border border-[#F7D9B8] p-3">
                      <div className="font-bold text-[#8B3A1E] mb-1 inline-flex items-center gap-1.5">
                        <Bug className="w-3.5 h-3.5" />
                        <span>Penyebab</span>
                      </div>
                      <p className="text-[#4A5A50]">{disease.penyebab}</p>
                    </div>
                    <div className="rounded-xl bg-[#FDE4E6]/45 border border-[#F8C6C8] p-3">
                      <div className="font-bold text-[#D92F35] mb-1 inline-flex items-center gap-1.5">
                        <Activity className="w-3.5 h-3.5" />
                        <span>Gejala</span>
                      </div>
                      <p className="text-[#4A5A50]">{disease.gejala}</p>
                    </div>
                    <div className="rounded-xl bg-[#E0ECFD]/45 border border-[#C3DAFB] p-3">
                      <div className="font-bold text-[#1D5FD8] mb-1 inline-flex items-center gap-1.5">
                        <Stethoscope className="w-3.5 h-3.5" />
                        <span>Solusi Pengobatan</span>
                      </div>
                      <p className="text-[#4A5A50]">{disease.solusi_pengobatan}</p>
                    </div>
                    <div className="rounded-xl bg-[#EFE6FB]/45 border border-[#DCC7F6] p-3">
                      <div className="font-bold text-[#7B3FC4] mb-1 inline-flex items-center gap-1.5">
                        <Pill className="w-3.5 h-3.5" />
                        <span>Rekomendasi Obat</span>
                      </div>
                      <p className="text-[#4A5A50]">{disease.rekomendasi_obat}</p>
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#E9F6EE]/65 border border-[#C6E6D2] p-3 text-xs leading-relaxed">
                    <div className="font-bold text-[#168A4B] mb-1 inline-flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Pencegahan</span>
                    </div>
                    <p className="text-[#4A5A50]">{disease.pencegahan}</p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
