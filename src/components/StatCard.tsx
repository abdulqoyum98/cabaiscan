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
    <div className="bg-white border border-[#E0E8E2] rounded-2xl p-5 shadow-card flex items-start justify-between gap-4 transition-all hover:shadow-soft">
      <div className="min-w-0">
        <p className="text-xs font-medium text-[#78847D] truncate">{title}</p>
        <p className="mt-2 text-2xl sm:text-[26px] font-bold text-[#17251D] tracking-tight truncate">
          {value}
        </p>
        <p className="mt-1.5 text-xs text-[#78847D] truncate">{subtitle}</p>
      </div>
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconBg} ${iconColor}`}
      >
        {icon}
      </div>
    </div>
  );
};
