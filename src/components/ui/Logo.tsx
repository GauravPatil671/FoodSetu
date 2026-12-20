import React from 'react';
import { Sprout } from 'lucide-react';
import { Link } from 'react-router-dom';

interface LogoProps {
  to?: string;
  size?: 'sm' | 'md' | 'lg';
  inverted?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ to = '/', size = 'md', inverted = false }) => {
  const iconBox =
    size === 'sm' ? 'h-8 w-8 rounded-lg' : size === 'lg' ? 'h-11 w-11 rounded-xl' : 'h-9 w-9 rounded-xl';
  const iconSize = size === 'sm' ? 18 : size === 'lg' ? 24 : 20;
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <Link
      to={to}
      className="inline-flex items-center gap-2.5 font-bold tracking-tight focus-visible:rounded-lg"
    >
      <span
        className={`${iconBox} inline-flex items-center justify-center bg-[#176B45] text-white shadow-sm ring-1 ring-black/5`}
        aria-hidden="true"
      >
        <Sprout size={iconSize} strokeWidth={2.2} />
      </span>
      <span
        className={`${textSize} font-[Manrope] font-extrabold tracking-tight ${
          inverted ? 'text-white' : 'text-[#202820]'
        }`}
      >
        Food<span className={inverted ? 'text-[#4CAF78]' : 'text-[#176B45]'}>Setu</span>
      </span>
    </Link>
  );
};
