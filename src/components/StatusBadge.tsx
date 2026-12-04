import React from 'react';
import { AlertTriangle, CheckCircle2, HelpCircle, XCircle } from 'lucide-react';

interface StatusBadgeProps {
  variant: 'ok' | 'healthy' | 'ragu' | 'ditolak' | 'connected' | 'disconnected';
  label?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ variant, label }) => {
  const styles: Record<StatusBadgeProps['variant'], { cls: string; icon: React.ReactNode; defaultLabel: string }> = {
    healthy: {
      cls: 'bg-[#E9F6EE] text-[#155B38] border-[#BEE5CE]',
      icon: <CheckCircle2 className="w-3.5 h-3.5 text-[#19A65A]" />,
      defaultLabel: 'Daun Sehat',
    },
    ok: {
      cls: 'bg-[#FDECEC] text-[#D92F35] border-[#F8C6C8]',
      icon: <AlertTriangle className="w-3.5 h-3.5 text-[#D92F35]" />,
      defaultLabel: 'Terdeteksi',
    },
    ragu: {
      cls: 'bg-[#FEF6E6] text-[#B45309] border-[#FDE2A7]',
      icon: <HelpCircle className="w-3.5 h-3.5 text-[#D97706]" />,
      defaultLabel: 'Perlu Pemeriksaan',
    },
    ditolak: {
      cls: 'bg-[#FDECEC] text-[#B91C1C] border-[#F8C6C8]',
      icon: <XCircle className="w-3.5 h-3.5 text-[#D92F35]" />,
      defaultLabel: 'Tidak Lolos Validasi',
    },
    connected: {
      cls: 'bg-[#E9F6EE] text-[#155B38] border-[#BEE5CE]',
      icon: <CheckCircle2 className="w-3.5 h-3.5 text-[#19A65A]" />,
      defaultLabel: 'Aktif',
    },
    disconnected: {
      cls: 'bg-[#FDECEC] text-[#B91C1C] border-[#F8C6C8]',
      icon: <XCircle className="w-3.5 h-3.5 text-[#D92F35]" />,
      defaultLabel: 'Tidak Aktif',
    },
  };

  const cfg = styles[variant];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border whitespace-nowrap ${cfg.cls}`}
    >
      {cfg.icon}
      <span>{label ?? cfg.defaultLabel}</span>
    </span>
  );
};
