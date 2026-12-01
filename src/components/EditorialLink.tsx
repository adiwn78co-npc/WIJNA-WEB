import React from 'react';

interface EditorialLinkProps {
  id?: string;
  href?: string;
  onClick?: () => void;
  children: React.ReactNode;
  arrow?: boolean;
  theme?: 'light' | 'dark';
  size?: 'sm' | 'base' | 'lg' | 'xl' | '2xl';
  className?: string;
}

export const EditorialLink: React.FC<EditorialLinkProps> = ({
  id,
  href,
  onClick,
  children,
  arrow = true,
  theme = 'light',
  size = 'base',
  className = '',
}) => {
  const sizeClasses = {
    sm: 'text-xs sm:text-sm tracking-wider uppercase font-semibold',
    base: 'text-sm sm:text-base font-medium tracking-normal',
    lg: 'text-base sm:text-lg font-medium tracking-normal',
    xl: 'text-lg sm:text-xl md:text-2xl font-normal tracking-tight',
    '2xl': 'text-xl sm:text-2xl md:text-3xl font-normal tracking-tight',
  };

  const isLight = theme === 'light';

  const baseTextClass = isLight
    ? 'text-[#F8FAFC] group-hover:text-[#2196F3]'
    : 'text-[#0F172A] group-hover:text-[#1976D2]';

  const underlineColorClass = isLight
    ? 'bg-gradient-to-r from-[#2196F3] to-[#FBBF24]'
    : 'bg-gradient-to-r from-[#2196F3] to-[#F59E0B]';

  const arrowColorClass = isLight
    ? 'text-[#2196F3] group-hover:text-[#FBBF24]'
    : 'text-[#1976D2] group-hover:text-[#0D47A1]';

  const content = (
    <span
      id={id}
      className={`group relative inline-flex items-center gap-2 select-none cursor-pointer bg-transparent border-none p-0 outline-none transition-colors duration-300 ${sizeClasses[size]} ${baseTextClass} ${className}`}
    >
      <span>{children}</span>
      {arrow && (
        <span
          className={`inline-block transition-transform duration-300 ease-out group-hover:translate-x-1.5 font-sans ${arrowColorClass}`}
          aria-hidden="true"
        >
          →
        </span>
      )}
      {/* Animated cheerful underline */}
      <span
        className={`absolute -bottom-1 left-0 h-[2px] rounded-full w-0 ${underlineColorClass} transition-all duration-300 ease-out group-hover:w-full`}
        aria-hidden="true"
      />
    </span>
  );

  if (href) {
    return (
      <a
        href={href}
        onClick={(e) => {
          if (onClick) {
            e.preventDefault();
            onClick();
          }
        }}
        className="inline-block"
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-block bg-transparent border-none p-0 cursor-pointer text-left"
    >
      {content}
    </button>
  );
};
