import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  badge?: string;
  icon: React.ReactNode;
  tone?: 'forest' | 'fresh' | 'orange' | 'sky';
}

const TONE_MAP = {
  forest: 'bg-emerald-50 text-emerald-800 border-emerald-200/70 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/50',
  fresh: 'bg-green-50 text-green-800 border-green-200/70 dark:bg-green-950/60 dark:text-green-300 dark:border-green-800/50',
  orange: 'bg-amber-50 text-amber-800 border-amber-200/70 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/50',
  sky: 'bg-sky-50 text-sky-800 border-sky-200/70 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800/50',
};

const BADGE_MAP = {
  forest: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
  fresh: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  orange: 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
  sky: 'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300',
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subtitle,
  badge,
  icon,
  tone = 'forest',
}) => {
  return (
    <div className="rounded-xl border border-stone-200/90 bg-white p-4 transition-colors hover:border-stone-300 dark:border-zinc-800 dark:bg-[#111513] dark:hover:border-zinc-700">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${TONE_MAP[tone]}`}
            aria-hidden="true"
          >
            {icon}
          </div>
          <p className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">
            {label}
          </p>
        </div>
        {badge && (
          <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${BADGE_MAP[tone]}`}>
            {badge}
          </span>
        )}
      </div>
      <p className="mt-2.5 font-[Manrope] text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
        {value}
      </p>
      {subtitle && (
        <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
          {subtitle}
        </p>
      )}
    </div>
  );
};
