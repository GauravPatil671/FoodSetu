import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  tone?: 'forest' | 'fresh' | 'orange' | 'sky';
}

const TONE_MAP = {
  forest: 'bg-[#176B45]/10 text-[#176B45]',
  fresh: 'bg-[#4CAF78]/15 text-[#176B45]',
  orange: 'bg-[#F4A340]/15 text-[#b76c14]',
  sky: 'bg-sky-50 text-sky-700',
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subtitle,
  icon,
  tone = 'forest',
}) => {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-xs ring-1 ring-[#202820]/7 transition-all duration-150 hover:shadow-md hover:-translate-y-0.5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-[#202820]/65">{label}</p>
          <p className="mt-2 font-[Manrope] text-3xl font-extrabold tracking-tight text-[#202820]">
            {value}
          </p>
          {subtitle && (
            <p className="mt-1.5 text-xs font-medium text-[#202820]/55">{subtitle}</p>
          )}
        </div>
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${TONE_MAP[tone]}`}
          aria-hidden="true"
        >
          {icon}
        </div>
      </div>
    </div>
  );
};
