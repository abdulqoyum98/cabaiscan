import React, { useMemo, useState } from 'react';
import { Menu, Search, WifiOff } from 'lucide-react';
import { HIDDEN_PAGES, type DiseaseInfo, type HealthResponse, type HistoryItem, type PageKey } from '../types';

interface HeaderProps {
  activePage: PageKey;
  onOpenMobileMenu: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onNavigate: (page: PageKey) => void;
  historyItems: HistoryItem[];
  knowledgeBase: DiseaseInfo[];
  health: HealthResponse | null;
  onSelectHistoryItem?: (item: HistoryItem) => void;
}

const PAGE_TITLES: Record<PageKey, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Dashboard Ringkasan',
    subtitle: 'Statistik dataset, aktivitas deteksi, dan status model AI CabaiScan',
  },
  detection: {
    title: 'Deteksi Penyakit Daun Cabai',
    subtitle: 'Unggah foto daun → validasi CLIP → klasifikasi CNN → rekomendasi penanganan',
  },
  history: {
    title: 'Riwayat Deteksi',
    subtitle: 'Catatan pemindaian gambar daun cabai beserta skor validasi dan diagnosis',
  },
  knowledge: {
    title: 'Basis Pengetahuan Penyakit',
    subtitle: 'Referensi penyebab, gejala, pengobatan, dan pencegahan dari Dataset.csv',
  },
  about: {
    title: 'About',
    subtitle: 'Informasi proyek Deteksi Penyakit Daun Cabai dan profil anggota kelompok',
  },
  settings: {
    title: 'Pengaturan Sistem',
    subtitle: 'Konfigurasi koneksi backend Google Colab, status model, dan preferensi tampilan',
  },
};

export const Header: React.FC<HeaderProps> = ({
  activePage,
  onOpenMobileMenu,
  searchQuery,
  onSearchChange,
  onNavigate,
  historyItems,
  knowledgeBase,
  health,
  onSelectHistoryItem,
}) => {
  const [focused, setFocused] = useState(false);
  const meta = PAGE_TITLES[activePage];

  const quickResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { history: [], diseases: [] };
    const historyHidden = HIDDEN_PAGES.includes('history');
    return {
      history: historyHidden
        ? []
        : historyItems
            .filter((item) => `${item.nama} ${item.hasil}`.toLowerCase().includes(q))
            .slice(0, 4),
      diseases: knowledgeBase
        .filter((d) =>
          `${d.label} ${d.penyebab} ${d.gejala}`.toLowerCase().includes(q),
        )
        .slice(0, 4),
    };
  }, [searchQuery, historyItems, knowledgeBase]);

  const hasQuickResults =
    quickResults.history.length > 0 || quickResults.diseases.length > 0;

  return (
    <header className="sticky top-0 z-30 h-[72px] bg-white border-b border-[#E0E8E2] px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
      {/* Left: Hamburger + Page Title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-xl border border-[#E0E8E2] text-[#17251D] hover:bg-[#F1F5F2]"
          aria-label="Buka menu navigasi"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <h1 className="text-[17px] sm:text-[19px] font-bold text-[#17251D] truncate leading-tight">
              {meta.title}
            </h1>
            {!health && (
              <span className="hidden xl:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FDECEC] text-[#D92F35] text-[11px] font-semibold border border-[#F8C6C8]">
                <WifiOff className="w-3 h-3" />
                Backend Terputus
              </span>
            )}
          </div>
          <p className="hidden sm:block text-xs text-[#78847D] truncate mt-0.5">
            {meta.subtitle}
          </p>
        </div>
      </div>

      {/* Right: Search Bar + Admin Profile */}
      <div className="flex items-center gap-3 sm:gap-4 shrink-0">
        <div className="relative hidden md:block w-64 lg:w-72">
          <Search className="w-4 h-4 text-[#78847D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 180)}
            placeholder="Cari gambar / penyakit..."
            className="w-full h-10 pl-10 pr-4 rounded-xl bg-[#F1F5F2] border border-[#E0E8E2] text-[13px] text-[#17251D] placeholder:text-[#78847D] focus:outline-none focus:bg-white focus:border-[#168A4B] focus:ring-2 focus:ring-[#168A4B]/15 transition-all"
          />

          {/* Quick Search Dropdown */}
          {focused && searchQuery.trim().length > 0 && (
            <div className="absolute left-0 right-0 top-12 bg-white border border-[#E0E8E2] rounded-2xl shadow-soft p-2 z-50 max-h-80 overflow-y-auto">
              {!hasQuickResults ? (
                <div className="px-3 py-4 text-xs text-[#78847D] text-center">
                  Tidak ada riwayat atau penyakit yang cocok dengan &ldquo;{searchQuery}&rdquo;.
                </div>
              ) : (
                <>
                  {quickResults.history.length > 0 && (
                    <div className="mb-1">
                      <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#78847D]">
                        Riwayat Deteksi
                      </div>
                      {quickResults.history.map((h) => (
                        <button
                          key={h.id}
                          type="button"
                          onMouseDown={() => {
                            if (onSelectHistoryItem) onSelectHistoryItem(h);
                            onNavigate('history');
                          }}
                          className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl hover:bg-[#E9F6EE] text-left transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-[#17251D] truncate">
                              {h.nama}
                            </div>
                            <div className="text-[11px] text-[#78847D] truncate">{h.hasil}</div>
                          </div>
                          <span className="text-[11px] font-semibold text-[#168A4B] shrink-0">
                            {h.conf !== null ? `${h.conf.toFixed(1)}%` : 'Ditolak'}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {quickResults.diseases.length > 0 && (
                    <div>
                      <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#78847D]">
                        Basis Pengetahuan
                      </div>
                      {quickResults.diseases.map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          onMouseDown={() => {
                            onSearchChange(d.label);
                            onNavigate('knowledge');
                          }}
                          className="w-full px-2.5 py-2 rounded-xl hover:bg-[#E9F6EE] text-left transition-colors"
                        >
                          <div className="text-xs font-semibold text-[#17251D] truncate">
                            {d.label}
                          </div>
                          <div className="text-[11px] text-[#78847D] truncate">{d.gejala}</div>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2.5 pl-1">
          <div className="w-9 h-9 rounded-full bg-[#E9F6EE] border border-[#C6E6D2] text-[#155B38] font-bold text-xs flex items-center justify-center shrink-0">
            AD
          </div>
          <div className="hidden sm:block leading-tight">
            <div className="text-[13px] font-semibold text-[#17251D]">Admin</div>
            <div className="text-[11px] text-[#78847D]">Petani Cabai</div>
          </div>
        </div>
      </div>
    </header>
  );
};
