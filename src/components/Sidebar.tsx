import React from 'react';
import {
  BookOpen,
  History,
  Info,
  LayoutDashboard,
  Leaf,
  ScanSearch,
  Settings,
  X,
} from 'lucide-react';
import { HIDDEN_PAGES, type HealthResponse, type PageKey } from '../types';

interface SidebarProps {
  activePage: PageKey;
  onNavigate: (page: PageKey) => void;
  health: HealthResponse | null;
  healthLoading: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const MENU_ITEMS: { key: PageKey; label: string; icon: React.ReactNode }[] = [
  { key: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-[18px] h-[18px]" /> },
  { key: 'detection', label: 'Deteksi Penyakit', icon: <ScanSearch className="w-[18px] h-[18px]" /> },
  { key: 'history', label: 'Riwayat Deteksi', icon: <History className="w-[18px] h-[18px]" /> },
  { key: 'knowledge', label: 'Basis Pengetahuan', icon: <BookOpen className="w-[18px] h-[18px]" /> },
  { key: 'about', label: 'About', icon: <Info className="w-[18px] h-[18px]" /> },
  { key: 'settings', label: 'Pengaturan', icon: <Settings className="w-[18px] h-[18px]" /> },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onNavigate,
  health,
  healthLoading,
  mobileOpen,
  onCloseMobile,
}) => {
  const cnnActive = Boolean(health?.cnn_active);
  const clipActive = Boolean(health?.clip_active);
  const csvActive = Boolean(health?.csv_active);

  const sidebarContent = (
    <aside className="w-[225px] h-full bg-[#155B38] text-white flex flex-col justify-between select-none shrink-0">
      <div>
        {/* Brand Header */}
        <div className="px-5 pt-6 pb-5 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#19A65A] flex items-center justify-center shadow-sm ring-2 ring-white/20 shrink-0">
              <Leaf className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="text-[16px] font-bold tracking-tight text-white leading-tight">
                CabaiScan
              </div>
              <div className="text-[11px] text-[#C2E3CE] leading-tight mt-0.5">
                Deteksi Daun Cabai
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/10"
            aria-label="Tutup menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="px-3 py-4 space-y-1.5" aria-label="Menu Utama">
          {MENU_ITEMS.filter((item) => !HIDDEN_PAGES.includes(item.key)).map((item) => {
            const isActive = activePage === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  onNavigate(item.key);
                  onCloseMobile();
                }}
                className={`relative w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] font-medium transition-all text-left ${
                  isActive
                    ? 'bg-[#1D7348] text-white font-semibold shadow-sm'
                    : 'text-[#D6EBDD] hover:bg-white/10 hover:text-white'
                }`}
              >
                {isActive && (
                  <span
                    className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#4ADE80]"
                    aria-hidden="true"
                  />
                )}
                <span className={isActive ? 'text-white' : 'text-[#BCE0C9]'}>{item.icon}</span>
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom System Status Panel */}
      <div className="p-3.5 m-3 rounded-2xl bg-[#10492C] border border-white/10">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#B6DEC5]">
            Status Sistem
          </span>
          <span
            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
              healthLoading
                ? 'bg-white/15 text-white/80'
                : health
                  ? 'bg-[#19A65A]/25 text-[#86EFAC]'
                  : 'bg-[#D92F35]/25 text-[#FCA5A5]'
            }`}
          >
            {healthLoading ? 'Memeriksa...' : health ? 'Terhubung' : 'Terputus'}
          </span>
        </div>

        <div className="space-y-2 text-[12px]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#D6EBDD] truncate">CNN MobileNetV2</span>
            <span className="inline-flex items-center gap-1.5 font-medium shrink-0">
              <span
                className={`w-2 h-2 rounded-full ${
                  cnnActive ? 'bg-[#4ADE80] shadow-[0_0_8px_rgba(74,222,128,0.8)]' : 'bg-[#F87171]'
                }`}
              />
              <span className={cnnActive ? 'text-[#86EFAC]' : 'text-[#FCA5A5]'}>
                {cnnActive ? 'Aktif' : 'Tidak Aktif'}
              </span>
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-[#D6EBDD] truncate">CLIP ViT-B/32</span>
            <span className="inline-flex items-center gap-1.5 font-medium shrink-0">
              <span
                className={`w-2 h-2 rounded-full ${
                  clipActive ? 'bg-[#4ADE80] shadow-[0_0_8px_rgba(74,222,128,0.8)]' : 'bg-[#F87171]'
                }`}
              />
              <span className={clipActive ? 'text-[#86EFAC]' : 'text-[#FCA5A5]'}>
                {clipActive ? 'Aktif' : 'Tidak Aktif'}
              </span>
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-[#D6EBDD] truncate">Basis CSV</span>
            <span className="inline-flex items-center gap-1.5 font-medium shrink-0">
              <span
                className={`w-2 h-2 rounded-full ${
                  csvActive ? 'bg-[#4ADE80] shadow-[0_0_8px_rgba(74,222,128,0.8)]' : 'bg-[#F87171]'
                }`}
              />
              <span className={csvActive ? 'text-[#86EFAC]' : 'text-[#FCA5A5]'}>
                {csvActive ? `${health?.csv_labels_count ?? 0} label` : 'Tidak Aktif'}
              </span>
            </span>
          </div>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <div className="hidden lg:block lg:w-[225px] lg:shrink-0">{sidebarContent}</div>

      {/* Mobile / Tablet drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full shadow-xl">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
