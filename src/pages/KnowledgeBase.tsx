import React, { useMemo, useState } from 'react';
import { BookOpen, Search } from 'lucide-react';
import type { DiseaseInfo } from '../types';

interface KnowledgeBasePageProps {
  items: DiseaseInfo[];
  loading: boolean;
  error: string | null;
  globalSearch: string;
}

export const KnowledgeBasePage: React.FC<KnowledgeBasePageProps> = ({
  items,
  loading,
  error,
  globalSearch,
}) => {
  const [localSearch, setLocalSearch] = useState('');
  const effectiveQuery = (localSearch || globalSearch).trim().toLowerCase();

  const filtered = useMemo(() => {
    if (!effectiveQuery) return items;
    return items.filter((d) =>
      `${d.id} ${d.label} ${d.penyebab} ${d.gejala} ${d.solusi_pengobatan} ${d.rekomendasi_obat} ${d.pencegahan}`
        .toLowerCase()
        .includes(effectiveQuery),
    );
  }, [items, effectiveQuery]);

  return (
    <div className="space-y-5">
      {/* Search & Header Bar */}
      <div className="bg-white border border-[#E0E8E2] rounded-2xl p-4 shadow-card flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#78847D] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Cari penyakit, penyebab, gejala, atau rekomendasi obat..."
            className="w-full h-10 pl-10 pr-4 rounded-xl bg-[#F1F5F2] border border-[#E0E8E2] text-xs text-[#17251D] focus:bg-white focus:outline-none focus:border-[#168A4B]"
          />
        </div>
        <div className="inline-flex items-center gap-2 text-xs text-[#78847D] px-3 py-2 rounded-xl bg-[#E9F6EE]/60 border border-[#D4ECDD] shrink-0">
          <BookOpen className="w-4 h-4 text-[#168A4B]" />
          <span>
            <b className="text-[#155B38]">{filtered.length}</b> kelas dari{' '}
            <code>Dataset.csv</code>
          </span>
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
            : 'Tidak ada penyakit yang cocok dengan kata kunci pencarian.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {filtered.map((disease) => {
            const isHealthy = disease.label.toLowerCase().includes('sehat');
            return (
              <article
                key={disease.id || disease.label}
                className="bg-white border border-[#E0E8E2] rounded-2xl p-5 shadow-card space-y-4"
              >
                <div className="flex items-start justify-between gap-3 border-b border-[#E0E8E2] pb-3.5">
                  <div>
                    <span className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#E9F6EE] text-[#155B38] mb-1.5">
                      ID: {disease.id}
                    </span>
                    <h2 className="text-base font-bold text-[#17251D]">{disease.label}</h2>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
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
                    <div className="font-bold text-[#8B3A1E] mb-1">Penyebab</div>
                    <p className="text-[#4A5A50]">{disease.penyebab}</p>
                  </div>
                  <div className="rounded-xl bg-[#FDE4E6]/45 border border-[#F8C6C8] p-3">
                    <div className="font-bold text-[#D92F35] mb-1">Gejala</div>
                    <p className="text-[#4A5A50]">{disease.gejala}</p>
                  </div>
                  <div className="rounded-xl bg-[#E0ECFD]/45 border border-[#C3DAFB] p-3">
                    <div className="font-bold text-[#1D5FD8] mb-1">Solusi Pengobatan</div>
                    <p className="text-[#4A5A50]">{disease.solusi_pengobatan}</p>
                  </div>
                  <div className="rounded-xl bg-[#EFE6FB]/45 border border-[#DCC7F6] p-3">
                    <div className="font-bold text-[#7B3FC4] mb-1">Rekomendasi Obat</div>
                    <p className="text-[#4A5A50]">{disease.rekomendasi_obat}</p>
                  </div>
                </div>

                <div className="rounded-xl bg-[#E9F6EE]/60 border border-[#C6E6D2] p-3 text-xs leading-relaxed">
                  <div className="font-bold text-[#168A4B] mb-1">Pencegahan</div>
                  <p className="text-[#4A5A50]">{disease.pencegahan}</p>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
