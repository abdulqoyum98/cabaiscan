import React, { useMemo, useState } from 'react';
import {
  Activity,
  BookOpen,
  History,
  Info,
  LayoutDashboard,
  Leaf,
  Menu,
  ScanSearch,
  Search,
  Settings,
  WifiOff,
  X,
} from 'lucide-react';
import {
  HIDDEN_PAGES,
  type DiseaseInfo,
  type HealthResponse,
  type HistoryItem,
  type PageKey,
} from '../types';

interface HeaderProps {
  activePage: PageKey;
  onNavigate: (page: PageKey) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  historyItems: HistoryItem[];
  knowledgeBase: DiseaseInfo[];
  health: HealthResponse | null;
  healthLoading: boolean;
  onSelectHistoryItem?: (item: HistoryItem) => void;
}

const NAV_ITEMS: { key: PageKey; label: string; icon: React.ReactNode }[] = [
  { key: 'dashboard', label: 'Beranda', icon: <LayoutDashboard className="w-4 h-4" /> },
  { key: 'detection', label: 'Deteksi Penyakit', icon: <ScanSearch className="w-4 h-4" /> },
  { key: 'history', label: 'Riwayat Deteksi', icon: <History className="w-4 h-4" /> },
  { key: 'knowledge', label: 'Basis Pengetahuan', icon: <BookOpen className="w-4 h-4" /> },
  { key: 'about', label: 'About', icon: <Info className="w-4 h-4" /> },
  { key: 'settings', label: 'Pengaturan', icon: <Settings className="w-4 h-4" /> },
];

export const Header: React.FC<HeaderProps> = ({
  activePage,
  onNavigate,
  searchQuery,
  onSearchChange,
  historyItems,
  knowledgeBase,
  health,
  healthLoading,
  onSelectHistoryItem,
}) => {
  const [focused, setFocused] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);

  const visibleNavItems = useMemo(
    () => NAV_ITEMS.filter((item) => !HIDDEN_PAGES.includes(item.key)),
    [],
  );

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
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E2ECE5]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-[74px] flex items-center justify-between gap-4">
        {/* Left: Brand Logo */}
        <button
          type="button"
          onClick={() => {
            onNavigate('dashboard');
            setMobileOpen(false);
          }}
          className="flex items-center gap-2.5 text-left shrink-0 group"
        >
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#19A65A] to-[#155B38] flex items-center justify-center shadow-sm ring-2 ring-[#E9F6EE] group-hover:scale-105 transition-transform">
            <Leaf className="w-5 h-5 text-white" />
          </div>
          <div className="leading-tight">
            <div className="text-[18px] font-extrabold tracking-tight text-[#12231A]">
              Cabai<span className="text-[#168A4B]">Scan</span>
            </div>
            <div className="text-[10.5px] font-medium text-[#5F7066]">
              Deteksi Penyakit Cabai
            </div>
          </div>
        </button>

        {/* Center: Clean Horizontal Nav Links (matches reference top navbar) */}
        <nav className="hidden lg:flex items-center gap-6" aria-label="Navigasi Utama">
          {visibleNavItems.map((item) => {
            const isActive = activePage === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onNavigate(item.key)}
                className={`relative py-2 text-[13.5px] transition-colors ${
                  isActive
                    ? 'font-bold text-[#155B38]'
                    : 'font-medium text-[#47594F] hover:text-[#168A4B]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute left-0 right-0 -bottom-0.5 h-[2.5px] rounded-full bg-[#168A4B]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Search + Status Pill + Admin Badge */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Quick Search */}
          <div className="relative hidden md:block w-52 xl:w-60">
            <Search className="w-3.5 h-3.5 text-[#78847D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setTimeout(() => setFocused(false), 180)}
              placeholder="Cari penyakit..."
              className="w-full h-9 pl-9 pr-3.5 rounded-full bg-[#F1F5F2] border border-[#E0E8E2] text-xs text-[#17251D] placeholder:text-[#78847D] focus:outline-none focus:bg-white focus:border-[#168A4B] focus:ring-2 focus:ring-[#168A4B]/15 transition-all"
            />

            {focused && searchQuery.trim().length > 0 && (
              <div className="absolute left-0 right-0 top-11 bg-white border border-[#E0E8E2] rounded-2xl shadow-soft p-2 z-50 max-h-80 overflow-y-auto">
                {!hasQuickResults ? (
                  <div className="px-3 py-4 text-xs text-[#78847D] text-center">
                    Tidak ditemukan hasil untuk &ldquo;{searchQuery}&rdquo;.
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

          {/* Live System Status Popover Button */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setStatusOpen((v) => !v)}
              onBlur={() => setTimeout(() => setStatusOpen(false), 180)}
              className={`h-9 px-3 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors ${
                healthLoading
                  ? 'bg-[#F1F5F2] text-[#78847D] border-[#E0E8E2]'
                  : health
                    ? 'bg-[#E9F6EE] text-[#155B38] border-[#C6E6D2] hover:bg-[#DCF1E4]'
                    : 'bg-[#FDECEC] text-[#D92F35] border-[#F8C6C8] hover:bg-[#FBD9D9]'
              }`}
              title="Lihat Status Model AI"
            >
              {health ? (
                <span className="w-2 h-2 rounded-full bg-[#19A65A] animate-pulse" />
              ) : (
                <WifiOff className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">
                {healthLoading ? 'Memeriksa...' : health ? 'AI Aktif' : 'Terputus'}
              </span>
            </button>

            {statusOpen && (
              <div className="absolute right-0 top-11 w-64 bg-white border border-[#E0E8E2] rounded-2xl shadow-soft p-3.5 z-50 space-y-2.5 text-xs">
                <div className="flex items-center justify-between border-b border-[#E0E8E2] pb-2">
                  <span className="font-bold text-[#17251D] inline-flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-[#168A4B]" />
                    Status Sistem
                  </span>
                  <span
                    className={`text-[10.5px] font-bold px-2 py-0.5 rounded-full ${
                      health ? 'bg-[#E9F6EE] text-[#155B38]' : 'bg-[#FDECEC] text-[#D92F35]'
                    }`}
                  >
                    {health ? 'Terhubung' : 'Terputus'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#5F7066]">CNN MobileNetV2</span>
                  <span className={`font-semibold ${health?.cnn_active ? 'text-[#168A4B]' : 'text-[#D92F35]'}`}>
                    {health?.cnn_active ? 'Aktif' : 'Tidak Aktif'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#5F7066]">CLIP ViT-B/32</span>
                  <span className={`font-semibold ${health?.clip_active ? 'text-[#168A4B]' : 'text-[#D92F35]'}`}>
                    {health?.clip_active ? 'Aktif' : 'Tidak Aktif'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#5F7066]">Basis CSV</span>
                  <span className={`font-semibold ${health?.csv_active ? 'text-[#168A4B]' : 'text-[#D92F35]'}`}>
                    {health?.csv_active ? `${health.csv_labels_count} label` : 'Tidak Aktif'}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Admin Pill (mirrors dark green pill in top-right of reference) */}
          <div className="hidden sm:flex items-center gap-2 h-9 pl-1.5 pr-3.5 rounded-full bg-[#155B38] text-white shadow-sm">
            <div className="w-6 h-6 rounded-full bg-[#19A65A] text-white font-bold text-[10px] flex items-center justify-center">
              AD
            </div>
            <span className="text-xs font-semibold">Petani Cabai</span>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 rounded-full border border-[#E0E8E2] text-[#17251D] hover:bg-[#E9F6EE]"
            aria-label="Toggle menu navigasi"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E2ECE5] bg-white px-4 py-4 space-y-3 shadow-soft">
          <div className="relative">
            <Search className="w-4 h-4 text-[#78847D] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari gambar / penyakit..."
              className="w-full h-10 pl-10 pr-4 rounded-full bg-[#F1F5F2] border border-[#E0E8E2] text-xs text-[#17251D] focus:outline-none focus:border-[#168A4B]"
            />
          </div>

          <nav className="grid grid-cols-1 gap-1.5">
            {visibleNavItems.map((item) => {
              const isActive = activePage === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    onNavigate(item.key);
                    setMobileOpen(false);
                  }}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-left transition-colors ${
                    isActive
                      ? 'bg-[#E9F6EE] text-[#155B38]'
                      : 'text-[#47594F] hover:bg-[#F1F5F2]'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
};
