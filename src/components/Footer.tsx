import React from 'react';
import { Leaf } from 'lucide-react';
import { HIDDEN_PAGES, type HealthResponse, type PageKey } from '../types';

interface FooterProps {
  onNavigate: (page: PageKey) => void;
  health: HealthResponse | null;
}

const FOOTER_LINKS: { key: PageKey; label: string }[] = [

];

export const Footer: React.FC<FooterProps> = ({ onNavigate, health }) => {
  const visibleLinks = FOOTER_LINKS.filter((l) => !HIDDEN_PAGES.includes(l.key));

  return (
    <footer className="bg-[#155B38] text-white mt-12">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#BCE0C9]">
          <p>&copy; {new Date().getFullYear()} CabaiScan. Sistem Deteksi Penyakit Daun Cabai Berbasis AI.</p>
          <p>CNN MobileNetV2 &bull; CLIP Zero-Shot &bull; Basis Pengetahuan Dataset.csv</p>
        </div>
      </div>
    </footer>
  );
};
