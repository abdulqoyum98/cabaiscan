import React from 'react';

interface StatCardProps {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ReactNode;
  iconBg?: string;
  iconColor?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  iconBg = 'bg-[#E9F6EE]',
  iconColor = 'text-[#168A4B]',
}) => {
  return (
    <div className="group bg-white border border-[#E0E8E2] rounded-2xl p-5 shadow-card flex items-start justify-between gap-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft hover:border-[#C6E6D2]">
      <div className="min-w-0">
        <p className="text-xs font-semibold text-[#78847D] truncate">{title}</p>
        <p className="mt-2 text-2xl sm:text-[27px] font-extrabold text-[#17251D] tracking-tight truncate tabular-nums">
          {value}
        </p>
        <p className="mt-1.5 text-[11.5px] text-[#78847D] truncate">{subtitle}</p>
      </div>
      <div
        className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 ${iconBg} ${iconColor}`}
      >
        {icon}
      </div>
    </div>
  );
};
