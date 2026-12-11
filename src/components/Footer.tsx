import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#155B38] text-white mt-12">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-5">
        <div className="flex flex-col items-center justify-center text-center gap-1 text-xs text-[#BCE0C9]">
          <p className="font-medium text-white/95">
            &copy; {new Date().getFullYear()} CabaiScan. Sistem Deteksi Penyakit Daun Cabai Berbasis AI.
          </p>
          <p>CNN MobileNetV2 &bull; CLIP Zero-Shot &bull; Basis Pengetahuan Dataset.csv</p>
        </div>
      </div>
    </footer>
  );
};
