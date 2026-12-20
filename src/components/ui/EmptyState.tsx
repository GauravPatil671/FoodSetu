import React from 'react';
import { PackageOpen } from 'lucide-react';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
}) => {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#202820]/15 bg-white px-6 py-12 text-center">
      <div
        className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F8FAF7] text-[#176B45]"
        aria-hidden="true"
      >
        {icon ?? <PackageOpen size={26} />}
      </div>
      <h3 className="mt-4 font-[Manrope] text-base font-bold text-[#202820]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#202820]/65">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
};
