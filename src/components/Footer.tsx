import React from 'react';
import { Leaf } from 'lucide-react';
import { HIDDEN_PAGES, type HealthResponse, type PageKey } from '../types';

interface FooterProps {
  onNavigate: (page: PageKey) => void;
  health: HealthResponse | null;
}

const FOOTER_LINKS: { key: PageKey; label: string }[] = [
  { key: 'dashboard', label: 'Beranda' },
  { key: 'detection', label: 'Deteksi Penyakit' },
  { key: 'history', label: 'Riwayat Deteksi' },
  { key: 'knowledge', label: 'Basis Pengetahuan' },
  { key: 'about', label: 'About' },
];

export const Footer: React.FC<FooterProps> = ({ onNavigate, health }) => {
  const visibleLinks = FOOTER_LINKS.filter((l) => !HIDDEN_PAGES.includes(l.key));

  return (
    <footer className="bg-[#155B38] text-white mt-12">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-white/15">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-3 text-left group"
          >
            <div className="w-10 h-10 rounded-full bg-[#19A65A] flex items-center justify-center shadow-sm ring-2 ring-white/20 shrink-0 group-hover:scale-105 transition-transform">
              <Leaf className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-[17px] font-extrabold tracking-tight text-white">
                CabaiScan
              </div>
              <div className="text-[11px] text-[#C2E3CE]">
                Deteksi Penyakit Daun Cabai
              </div>
            </div>
          </button>

          {/* Navigation Links */}
          <nav className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-[#D6EBDD]">
            {visibleLinks.map((link) => (
              <button
                key={link.key}
                type="button"
                onClick={() => onNavigate(link.key)}
                className="hover:text-white transition-colors font-medium"
              >
                {link.label}
              </button>
            ))}
          </nav>

          {/* Compact Live Status Summary */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#10492C] border border-white/15 text-[11.5px]">
            <span
              className={`w-2 h-2 rounded-full ${
                health ? 'bg-[#4ADE80] animate-pulse' : 'bg-[#F87171]'
              }`}
            />
            <span className={health ? 'text-[#86EFAC] font-semibold' : 'text-[#FCA5A5] font-semibold'}>
              {health
                ? `AI Aktif · CNN & CLIP (${health.csv_labels_count} Label)`
                : 'Backend Terputus'}
            </span>
          </div>
        </div>

        <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#BCE0C9]">
          <p>&copy; {new Date().getFullYear()} CabaiScan. Sistem Deteksi Penyakit Daun Cabai Berbasis AI.</p>
          <p>CNN MobileNetV2 &bull; CLIP Zero-Shot &bull; Basis Pengetahuan Dataset.csv</p>
        </div>
      </div>
    </footer>
  );
};
