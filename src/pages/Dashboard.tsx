import React from 'react';
import {
  Activity,
  AlertCircle,
  ArrowRight,
  BarChart2,
  Camera,
  CheckCircle2,
  Database,
  Layers,
  Leaf,
  MousePointerClick,
  Play,
  RefreshCw,
  ScanSearch,
  Sprout,
  Target,
  Zap,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AboutChiliVisual,
  HeroLeafVisual,
  SproutCtaIcon,
} from '../components/BotanicalVisuals';
import { StatCard } from '../components/StatCard';
import { StatusBadge } from '../components/StatusBadge';
import { HIDDEN_PAGES, type DashboardStatsResponse, type HealthResponse, type PageKey } from '../types';

interface DashboardPageProps {
  stats: DashboardStatsResponse | null;
  health: HealthResponse | null;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  onNavigate: (page: PageKey) => void;
}

const BAR_COLORS = ['#168A4B', '#19A65A', '#2E7D32', '#0D9488', '#D97706', '#2563EB'];

export const DashboardPage: React.FC<DashboardPageProps> = ({
  stats,
  health,
  loading,
  error,
  onRefresh,
  onNavigate,
}) => {
  const scrollToHowItWorks = () => {
    const el = document.getElementById('tentang-cabaiscan');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div>
      {/* 1. HERO SECTION (Botanical airy layout matching reference image) */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#F4FBF6] via-[#FFFFFF] to-[#E5F4EA] border-b border-[#E2ECE5]">
        <div
          className="pointer-events-none absolute -top-24 right-0 w-[520px] h-[520px] rounded-full bg-[#19A65A]/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 sm:pt-14 sm:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E3F5EA] border border-[#C6E6D2] text-[#155B38] text-xs font-semibold">
                <Leaf className="w-3.5 h-3.5 text-[#168A4B]" />
                <span>Teknologi AI untuk Pertanian Modern</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#12231A] leading-[1.12]">
                Deteksi Penyakit
                <br />
                Daun Cabai
                <span className="block text-[#168A4B] mt-1">
                  Lebih Cepat &amp; Akurat
                </span>
              </h1>

              <p className="text-sm sm:text-base text-[#5F7066] leading-relaxed max-w-xl">
                Unggah gambar daun cabai, dan biarkan AI kami memvalidasi objek dengan{' '}
                <b>CLIP Zero-Shot</b> serta mendeteksi penyakitnya secara otomatis menggunakan{' '}
                <b>CNN MobileNetV2</b>.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onNavigate('detection')}
                  className="h-12 px-6 rounded-full bg-[#168A4B] hover:bg-[#155B38] text-white font-bold text-sm inline-flex items-center gap-2.5 shadow-[0_10px_24px_rgba(22,138,75,0.28)] transition-all hover:-translate-y-0.5"
                >
                  <Camera className="w-4 h-4" />
                  <span>Mulai Deteksi Sekarang</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={scrollToHowItWorks}
                  className="h-12 px-6 rounded-full bg-white hover:bg-[#F4FBF6] border border-[#D4E2D8] text-[#12231A] font-semibold text-sm inline-flex items-center gap-2 shadow-sm transition-colors"
                >
                  <Play className="w-4 h-4 text-[#168A4B]" />
                  <span>Lihat Cara Kerja</span>
                </button>
              </div>
            </div>

            {/* Right Botanical Scanner Graphic + Floating Result Card */}
            <div className="lg:col-span-5">
              <HeroLeafVisual
                accuracy={stats?.model_accuracy}
                numClasses={stats?.num_classes}
                health={health}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. FLOATING 4-COLUMN FEATURE BAR (mirrors reference overlapping bar) */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
        <div className="bg-white border border-[#E2ECE5] rounded-3xl shadow-[0_14px_36px_rgba(21,91,56,0.08)] p-5 sm:p-6 grid grid-cols-2 lg:grid-cols-4 gap-5 lg:divide-x lg:divide-[#E2ECE5]">
          <div className="flex flex-col items-center text-center px-2">
            <div className="w-11 h-11 rounded-full bg-[#E3F5EA] text-[#168A4B] flex items-center justify-center mb-2.5">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-[#12231A]">Deteksi Instan</h3>
            <p className="text-xs text-[#5F7066] mt-0.5">
              {stats ? `${stats.total_detections} pemindaian sesi ini` : 'Hasil dalam hitungan detik'}
            </p>
          </div>

          <div className="flex flex-col items-center text-center px-2">
            <div className="w-11 h-11 rounded-full bg-[#E3F5EA] text-[#168A4B] flex items-center justify-center mb-2.5">
              <Target className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-[#12231A]">Akurasi Tinggi</h3>
            <p className="text-xs text-[#5F7066] mt-0.5">
              {stats?.model_accuracy !== null && stats?.model_accuracy !== undefined
                ? `Akurasi uji ${stats.model_accuracy.toFixed(2)}%`
                : 'Teknologi AI MobileNetV2'}
            </p>
          </div>

          <div className="flex flex-col items-center text-center px-2">
            <div className="w-11 h-11 rounded-full bg-[#E3F5EA] text-[#168A4B] flex items-center justify-center mb-2.5">
              <MousePointerClick className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-[#12231A]">Mudah Digunakan</h3>
            <p className="text-xs text-[#5F7066] mt-0.5">
              {stats
                ? `Dilatih ${stats.total_dataset.toLocaleString('id-ID')} citra`
                : 'Cukup unggah foto daun'}
            </p>
          </div>

          <div className="flex flex-col items-center text-center px-2">
            <div className="w-11 h-11 rounded-full bg-[#E3F5EA] text-[#168A4B] flex items-center justify-center mb-2.5">
              <Sprout className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-[#12231A]">Panduan Penanganan</h3>
            <p className="text-xs text-[#5F7066] mt-0.5">
              {stats
                ? `${stats.num_classes} kondisi di Dataset.csv`
                : 'Solusi lengkap Dataset.csv'}
            </p>
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-14">
        {/* Connection Error Banner (only if backend disconnected) */}
        {error && (
          <div className="bg-white border border-[#F8C6C8] rounded-2xl p-4 shadow-card flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#D92F35] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-[#991B1B]">
                  Data Statistik Belum Tersedia (Backend Terputus)
                </p>
                <p className="text-xs text-[#B91C1C] mt-0.5">{error}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {!HIDDEN_PAGES.includes('settings') && (
                <button
                  type="button"
                  onClick={() => onNavigate('settings')}
                  className="px-4 py-2 rounded-full border border-[#E0E8E2] text-xs font-semibold text-[#17251D] hover:bg-[#F1F5F2]"
                >
                  Atur URL API
                </button>
              )}
              <button
                type="button"
                onClick={onRefresh}
                className="px-4 py-2 rounded-full bg-[#168A4B] text-white text-xs font-semibold hover:bg-[#155B38] inline-flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span>Muat Ulang</span>
              </button>
            </div>
          </div>
        )}

        {/* 3. SECTION "TENTANG CABAISCAN" (Asymmetric 2-col matching reference) */}
        <section
          id="tentang-cabaiscan"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center scroll-mt-24"
        >
          <div className="lg:col-span-6">
            <AboutChiliVisual health={health} />
          </div>

          <div className="lg:col-span-6 space-y-4">
            <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#E3F5EA] border border-[#C6E6D2] text-[#155B38] text-xs font-semibold">
              Tentang CabaiScan
            </span>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#12231A] leading-tight">
              Solusi Cerdas untuk Mendeteksi Penyakit Cabai
            </h2>

            <p className="text-sm text-[#5F7066] leading-relaxed">
              <b>CabaiScan</b> adalah sistem deteksi penyakit daun cabai berbasis kecerdasan buatan
              yang menggabungkan validasi visual <b>CLIP Zero-Shot</b> dan klasifikasi{' '}
              <b>CNN MobileNetV2</b>. Sebelum memprediksi penyakit, sistem memastikan gambar
              benar-benar daun cabai sehingga petani mendapat hasil diagnosis dan rekomendasi
              penanganan yang tepat dari <code>Dataset.csv</code>.
            </p>

            <div className="pt-1 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() =>
                  onNavigate(HIDDEN_PAGES.includes('about') ? 'knowledge' : 'about')
                }
                className="h-11 px-6 rounded-full bg-[#168A4B] hover:bg-[#155B38] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-sm transition-colors"
              >
                <span>Pelajari Lebih Lanjut</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>

        {/* 4. SOFT-MINT SECTION: PENYAKIT DAUN CABAI YANG DIDUKUNG */}
        <section className="rounded-[32px] bg-[#EBF6EF] border border-[#D7ECDF] p-6 sm:p-10 space-y-7">
          <div className="text-center max-w-2xl mx-auto space-y-2.5">
            <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#D9F0E2] border border-[#BFE3CD] text-[#155B38] text-xs font-semibold">
              Jenis Penyakit
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#12231A]">
              Penyakit Daun Cabai yang Didukung
            </h2>
            <p className="text-xs sm:text-sm text-[#5F7066]">
              Kenali kondisi daun cabai yang dikenali model langsung dari basis pengetahuan{' '}
              <code>Dataset.csv</code>.
            </p>
          </div>

          {!stats || stats.knowledge_base.length === 0 ? (
            <div className="bg-white/90 border border-dashed border-[#BFE3CD] rounded-2xl p-8 text-center text-xs text-[#5F7066]">
              Daftar penyakit dari <code>Dataset.csv</code> akan muncul otomatis setelah backend
              Google Colab terhubung.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {stats.knowledge_base.map((disease) => {
                const isHealthy = disease.label.toLowerCase().includes('sehat');
                return (
                  <button
                    key={disease.id || disease.label}
                    type="button"
                    onClick={() => onNavigate('knowledge')}
                    className="group text-left bg-white border border-[#DCEADF] rounded-2xl p-5 shadow-card hover:shadow-soft hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#E9F6EE] text-[#155B38]">
                          {disease.id}
                        </span>
                        <span
                          className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                            isHealthy
                              ? 'bg-[#E9F6EE] text-[#168A4B]'
                              : 'bg-[#FDECEC] text-[#D92F35]'
                          }`}
                        >
                          {isHealthy ? 'Sehat' : 'Penyakit / Hama'}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-[#12231A] group-hover:text-[#168A4B] transition-colors">
                        {disease.label}
                      </h3>
                      <p className="mt-1.5 text-xs text-[#5F7066] line-clamp-2 leading-relaxed">
                        {disease.gejala}
                      </p>
                    </div>
                    <span className="text-[11.5px] font-semibold text-[#168A4B] inline-flex items-center gap-1">
                      <span>Lihat Penanganan</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* 5. RINGKASAN STATISTIK, GRAFIK & STATUS SISTEM (Mempertahankan seluruh fitur Dashboard) */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#E3F5EA] border border-[#C6E6D2] text-[#155B38] text-[11px] font-semibold mb-2">
                Analitik &amp; Status Model
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#12231A]">
                Statistik Dataset &amp; Aktivitas Deteksi
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard
              title="Akurasi Model"
              value={
                stats?.model_accuracy !== null && stats?.model_accuracy !== undefined
                  ? `${stats.model_accuracy.toFixed(2)}%`
                  : '—'
              }
              subtitle={
                stats
                  ? `Evaluasi pada ${stats.model_performance.model_info.total_test} data uji`
                  : 'Menunggu koneksi API'
              }
              icon={<Target className="w-5 h-5" />}
              iconBg="bg-[#E9F6EE]"
              iconColor="text-[#168A4B]"
            />
            <StatCard
              title="Total Dataset"
              value={stats ? stats.total_dataset.toLocaleString('id-ID') : '—'}
              subtitle={
                stats
                  ? `Train ${stats.model_performance.model_info.total_train} · Val ${stats.model_performance.model_info.total_val} · Test ${stats.model_performance.model_info.total_test}`
                  : 'Dataset Hugging Face'
              }
              icon={<Database className="w-5 h-5" />}
              iconBg="bg-[#E0ECFD]"
              iconColor="text-[#1D5FD8]"
            />
            <StatCard
              title="Jumlah Kelas"
              value={stats ? String(stats.num_classes) : '—'}
              subtitle="Kategori kondisi daun cabai"
              icon={<Layers className="w-5 h-5" />}
              iconBg="bg-[#EFE6FB]"
              iconColor="text-[#7B3FC4]"
            />
            <StatCard
              title="Total Deteksi"
              value={stats ? String(stats.total_detections) : '—'}
              subtitle={
                stats
                  ? `${stats.accepted_detections} lolos CLIP · ${stats.rejected_detections} ditolak`
                  : 'Sesi runtime Colab aktif'
              }
              icon={<ScanSearch className="w-5 h-5" />}
              iconBg="bg-[#FDEEDD]"
              iconColor="text-[#8B3A1E]"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 bg-white border border-[#E2ECE5] rounded-3xl p-5 sm:p-6 shadow-card">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#E9F6EE] text-[#168A4B] flex items-center justify-center shrink-0">
                    <BarChart2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-[15px] font-bold text-[#12231A]">
                      Distribusi Dataset per Kelas
                    </h3>
                    <p className="text-xs text-[#5F7066]">
                      Jumlah citra daun cabai per kategori di dataset aktif
                    </p>
                  </div>
                </div>
              </div>

              {!stats || stats.class_distribution.length === 0 ? (
                <div className="h-[260px] flex items-center justify-center text-xs text-[#5F7066] bg-[#F4FBF6] rounded-2xl border border-dashed border-[#DCEADF]">
                  Data distribusi dataset akan tampil setelah terhubung ke API Google Colab.
                </div>
              ) : (
                <div className="h-[270px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={stats.class_distribution}
                      margin={{ top: 10, right: 12, left: 0, bottom: 20 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2ECE5" vertical={false} />
                      <XAxis
                        dataKey="display_name"
                        tick={{ fontSize: 11, fill: '#5F7066' }}
                        interval={0}
                        angle={-15}
                        textAnchor="end"
                        height={55}
                      />
                      <YAxis tick={{ fontSize: 11, fill: '#5F7066' }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#FFFFFF',
                          borderColor: '#E2ECE5',
                          borderRadius: '14px',
                          fontSize: '12px',
                        }}
                        formatter={(val: number) => [`${val.toLocaleString('id-ID')} gambar`, 'Jumlah']}
                      />
                      <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={46}>
                        {stats.class_distribution.map((entry, index) => (
                          <Cell
                            key={entry.class_name}
                            fill={BAR_COLORS[index % BAR_COLORS.length]}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="lg:col-span-5 bg-white border border-[#E2ECE5] rounded-3xl p-5 sm:p-6 shadow-card">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-9 h-9 rounded-xl bg-[#E9F6EE] text-[#168A4B] flex items-center justify-center shrink-0">
                  <Activity className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-[15px] font-bold text-[#12231A]">Aktivitas Deteksi</h3>
                  <p className="text-xs text-[#5F7066]">
                    Deteksi valid vs ditolak CLIP pada sesi ini
                  </p>
                </div>
              </div>

              {!stats || stats.activity_timeline.length === 0 ? (
                <div className="h-[260px] flex flex-col items-center justify-center text-center px-5 text-xs text-[#5F7066] bg-[#F4FBF6] rounded-2xl border border-dashed border-[#DCEADF]">
                  <p className="font-semibold text-[#12231A]">Belum ada aktivitas deteksi</p>
                  <p className="mt-1 max-w-xs leading-relaxed">
                    Klik <b>Mulai Deteksi Sekarang</b> untuk melihat grafik aktivitas secara
                    real-time.
                  </p>
                </div>
              ) : (
                <div className="h-[270px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={stats.activity_timeline}
                      margin={{ top: 10, right: 12, left: -12, bottom: 8 }}
                    >
                      <defs>
                        <linearGradient id="validGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#19A65A" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#19A65A" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2ECE5" vertical={false} />
                      <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#5F7066' }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#5F7066' }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#FFFFFF',
                          borderColor: '#E2ECE5',
                          borderRadius: '14px',
                          fontSize: '12px',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="valid"
                        name="Lolos CLIP"
                        stroke="#168A4B"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#validGrad)"
                      />
                      <Area
                        type="monotone"
                        dataKey="rejected"
                        name="Ditolak CLIP"
                        stroke="#D92F35"
                        strokeWidth={2}
                        fillOpacity={0.12}
                        fill="#D92F35"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 bg-white border border-[#E2ECE5] rounded-3xl p-5 sm:p-6 shadow-card">
              <div className="flex items-center justify-between gap-2 mb-4">
                <h3 className="text-[15px] font-bold text-[#12231A]">Aktivitas Deteksi Terbaru</h3>
                {!HIDDEN_PAGES.includes('history') && (
                  <button
                    type="button"
                    onClick={() => onNavigate('history')}
                    className="text-xs font-semibold text-[#168A4B] hover:text-[#155B38] inline-flex items-center gap-1"
                  >
                    <span>Lihat Semua</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {!stats || stats.recent_activity.length === 0 ? (
                <div className="py-10 text-center text-xs text-[#5F7066] bg-[#F4FBF6] rounded-2xl border border-dashed border-[#DCEADF]">
                  Belum ada riwayat deteksi pada sesi ini.
                </div>
              ) : (
                <div className="divide-y divide-[#E2ECE5]">
                  {stats.recent_activity.slice(0, 5).map((item) => (
                    <div
                      key={item.id}
                      className="py-3 flex items-center justify-between gap-3 hover:bg-[#F4FBF6]/70 px-2 -mx-2 rounded-xl transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {item.thumb ? (
                          <img
                            src={item.thumb}
                            alt={item.nama}
                            className="w-10 h-10 rounded-xl object-cover border border-[#E2ECE5] shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-xl bg-[#E9F6EE] shrink-0" />
                        )}
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#12231A] truncate">{item.nama}</p>
                          <p className="text-[11px] text-[#5F7066]">
                            {item.tgl} · {item.waktu}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-xs font-semibold text-[#12231A] tabular-nums hidden sm:inline">
                          {item.conf !== null ? `${item.conf.toFixed(1)}%` : '—'}
                        </span>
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
                          label={item.hasil}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 bg-white border border-[#E2ECE5] rounded-3xl p-5 sm:p-6 shadow-card">
              <div className="flex items-center justify-between gap-2 mb-4">
                <h3 className="text-[15px] font-bold text-[#12231A]">Status Sistem</h3>
                <StatusBadge
                  variant={health ? 'connected' : 'disconnected'}
                  label={health ? 'API Terhubung' : 'API Terputus'}
                />
              </div>

              <div className="space-y-3">
                <div className="rounded-2xl border border-[#E2ECE5] bg-[#F4FBF6]/80 p-3.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-[#12231A]">CNN MobileNetV2</p>
                    <p className="text-[11px] text-[#5F7066] mt-0.5">
                      {health?.cnn_model_name || 'Transfer learning klasifikasi 6 kelas'}
                    </p>
                  </div>
                  <StatusBadge variant={health?.cnn_active ? 'connected' : 'disconnected'} />
                </div>

                <div className="rounded-2xl border border-[#E2ECE5] bg-[#F4FBF6]/80 p-3.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-[#12231A]">CLIP Zero-Shot</p>
                    <p className="text-[11px] text-[#5F7066] mt-0.5">
                      {health?.clip_model_name || 'openai/clip-vit-base-patch32'}
                      {health?.clip_device ? ` (${health.clip_device.toUpperCase()})` : ''}
                    </p>
                  </div>
                  <StatusBadge variant={health?.clip_active ? 'connected' : 'disconnected'} />
                </div>

                <div className="rounded-2xl border border-[#E2ECE5] bg-[#F4FBF6]/80 p-3.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-[#12231A]">Basis Pengetahuan</p>
                    <p className="text-[11px] text-[#5F7066] mt-0.5">
                      {health?.csv_active
                        ? `${health.csv_filename} (${health.csv_labels_count} label tersedia)`
                        : 'Dataset.csv belum dimuat'}
                    </p>
                  </div>
                  <StatusBadge
                    variant={health?.csv_active ? 'connected' : 'disconnected'}
                    label={health?.csv_active ? `${health.csv_labels_count} Label` : 'Tidak Aktif'}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('detection')}
                className="mt-4 w-full h-11 rounded-full bg-[#168A4B] hover:bg-[#155B38] text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Mulai Deteksi Daun Cabai</span>
              </button>
            </div>
          </div>
        </section>

        {/* 6. BOTTOM CTA BANNER (mirrors green sprout banner at bottom of reference) */}
        <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-r from-[#2D7E42] via-[#1C6B3D] to-[#144B2C] p-6 sm:p-9 text-white shadow-[0_16px_38px_rgba(21,91,56,0.18)]">
          <div
            className="pointer-events-none absolute -right-10 -bottom-10 w-56 h-56 rounded-full bg-[#86EFAC]/15 blur-2xl"
            aria-hidden="true"
          />
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <SproutCtaIcon />
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                  Mari Jaga Kesehatan Tanaman Cabai Bersama CabaiScan!
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-[#D6EBDD]">
                  Deteksi gejala daun lebih awal dan dapatkan rekomendasi penanganan yang tepat.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('detection')}
              className="h-12 px-6 rounded-full bg-white hover:bg-[#E9F6EE] text-[#155B38] font-bold text-sm inline-flex items-center gap-2 shadow-sm shrink-0 transition-transform hover:-translate-y-0.5"
            >
              <span>Mulai Deteksi Sekarang</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
