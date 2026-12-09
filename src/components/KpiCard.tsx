import React from 'react';

interface KpiCardProps {
  title: string;
  value: string;
  icon: string;
  subtitle?: string;
  tone?: 'primary' | 'secondary' | 'amber' | 'danger';
}

const ICON_BG_MAP: Record<NonNullable<KpiCardProps['tone']>, string> = {
  primary: 'bg-cyan-500/12 dark:bg-cyan-500/20 border border-cyan-500/20',
  secondary: 'bg-teal-500/12 dark:bg-teal-500/20 border border-teal-500/20',
  amber: 'bg-amber-500/12 dark:bg-amber-500/20 border border-amber-500/20',
  danger: 'bg-rose-500/12 dark:bg-rose-500/20 border border-rose-500/20',
};

const TEXT_COLOR_MAP: Record<NonNullable<KpiCardProps['tone']>, string> = {
  primary: 'text-sky-700 dark:text-cyan-400',
  secondary: 'text-teal-700 dark:text-teal-400',
  amber: 'text-amber-700 dark:text-amber-400',
  danger: 'text-rose-600 dark:text-rose-400',
};

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  icon,
  subtitle,
  tone = 'primary',
}) => {
  return (
    <div className="bg-surface-container-lowest rounded-xl px-4 py-3.5 flex items-center gap-3.5 shadow-sm border border-outline-variant/70 dark:border-slate-800">
      <div className={`w-11 h-11 rounded-xl ${ICON_BG_MAP[tone]} flex items-center justify-center shrink-0`}>
        <span className={`material-symbols-outlined ${TEXT_COLOR_MAP[tone]}`} style={{ fontSize: '22px' }} aria-hidden="true">
          {icon}
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-1 truncate">
          {title}
        </p>
        <p className={`text-xl sm:text-[22px] font-extrabold font-mono tracking-tight leading-none ${TEXT_COLOR_MAP[tone]}`}>
          {value}
        </p>
        {subtitle && (
          <p className="text-[11px] text-on-surface-variant mt-1.5 truncate">{subtitle}</p>
        )}
      </div>
    </div>
  );
};
