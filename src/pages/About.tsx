import React from 'react';
import { ArrowRight, Cpu, Layers, Sparkles, Users } from 'lucide-react';

export interface GroupMember {
  name: string;
  npm: string;
  role: string;
}

/**
 * Daftar anggota kelompok (mudah diubah langsung di array ini).
 */
export const GROUP_MEMBERS: GroupMember[] = [
  { name: 'Abdul Qoyum', npm: '23312118', role: 'Anggota 1' },
  { name: 'Dwiki Ade Saputra', npm: '23312187', role: 'Anggota 2' },
  { name: 'Divka Ferdiansyah', npm: '23312173', role: 'Anggota 3' },
  { name: 'Exsa Agdi Farhensen', npm: '23312176', role: 'Anggota 4' },
];

const TECHNOLOGIES = [
  'MobileNetV2',
  'CLIP Zero-Shot',
  'FastAPI',
  'React + Vite',
  'Tailwind CSS',
  'Dataset.csv',
];

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export const AboutPage: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* 1. Kartu Hero / Judul Proyek (Soft botanical theme matching reference) */}
      <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#EBF6EF] via-[#F4FBF6] to-[#E3F5EA] border border-[#D4ECDD] p-6 sm:p-8 shadow-card">
        <div
          className="pointer-events-none absolute -right-12 -top-12 w-52 h-52 rounded-full bg-[#19A65A]/15 blur-2xl"
          aria-hidden="true"
        />
        <div className="relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold bg-white text-[#155B38] border border-[#C6E6D2]">
              <Sparkles className="w-3.5 h-3.5 text-[#168A4B]" />
              <span>Tentang Proyek</span>
            </span>
            <span className="text-xs font-semibold text-[#155B38] bg-white/90 border border-[#C6E6D2] px-3.5 py-1 rounded-full">
              CabaiScan AI System
            </span>
          </div>

          <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight leading-snug text-[#12231A]">
            Deteksi Penyakit Daun Cabai - CNN - CLIP Zero-Shot
          </h1>

          <p className="mt-3 text-xs sm:text-sm text-[#5F7066] leading-relaxed max-w-4xl">
            CabaiScan adalah aplikasi web deteksi penyakit daun cabai berbasis kecerdasan buatan yang
            menggabungkan validasi visual dan klasifikasi citra secara otomatis. Alur kerja sistem
            dimulai dari unggah foto daun, validasi gambar menggunakan CLIP Zero-Shot untuk memastikan
            objek adalah daun cabai, klasifikasi kondisi menggunakan CNN MobileNetV2, hingga
            penyajian rekomendasi penanganan dari basis pengetahuan <code>Dataset.csv</code>.
          </p>

          {/* Ringkasan Pipeline 4 Tahap */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { step: '1', text: 'Unggah Foto Daun' },
              { step: '2', text: 'Validasi CLIP Zero-Shot' },
              { step: '3', text: 'Klasifikasi CNN MobileNetV2' },
              { step: '4', text: 'Rekomendasi Penanganan' },
            ].map((item, idx) => (
              <div
                key={item.step}
                className="rounded-2xl bg-white border border-[#DCEADF] px-3.5 py-3 flex items-center justify-between gap-2 shadow-sm"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-7 h-7 rounded-full bg-[#168A4B] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                    {item.step}
                  </span>
                  <span className="text-xs font-bold text-[#12231A] truncate">{item.text}</span>
                </div>
                {idx < 3 && <ArrowRight className="w-3.5 h-3.5 text-[#168A4B] hidden lg:block shrink-0" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Section Anggota Kelompok (2x2 desktop, 1 kolom mobile) */}
      <section className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#168A4B]" />
            <h3 className="text-[16px] font-bold text-[#17251D]">Anggota Kelompok</h3>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E9F6EE] text-[#155B38] border border-[#C6E6D2]">
            {GROUP_MEMBERS.length} Anggota
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {GROUP_MEMBERS.map((member) => (
            <div
              key={member.npm}
              className="group bg-white border border-[#E0E8E2] rounded-2xl p-5 shadow-card flex items-center justify-between gap-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft hover:border-[#C6E6D2]"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#E9F6EE] to-[#CBEAD7] border border-[#BEE5CE] text-[#155B38] font-extrabold text-sm flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  {getInitials(member.name)}
                </div>
                <div className="min-w-0">
                  <h4 className="text-sm sm:text-[15px] font-bold text-[#17251D] truncate">
                    {member.name}
                  </h4>
                  <p className="text-xs text-[#78847D] mt-0.5 tabular-nums">
                    NPM: {member.npm}
                  </p>
                </div>
              </div>

              <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#E9F6EE] text-[#155B38] border border-[#C6E6D2] shrink-0">
                {member.role}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Kartu Kecil Teknologi */}
      <section className="bg-white border border-[#E0E8E2] rounded-2xl p-5 shadow-card">
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[#168A4B]" />
            <h3 className="text-[15px] font-bold text-[#17251D]">Teknologi</h3>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#78847D]">
            <Layers className="w-3.5 h-3.5 text-[#168A4B]" />
            <span>Arsitektur Hybrid Colab &amp; Web</span>
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {TECHNOLOGIES.map((tech) => (
            <span
              key={tech}
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#E9F6EE] text-[#155B38] border border-[#C6E6D2]"
            >
              {tech}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
};
