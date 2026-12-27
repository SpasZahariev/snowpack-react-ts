import { AnchorHTMLAttributes, ReactNode } from 'react';

interface IconLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Accessible name: the icon alone has none */
  label: string;
  children: ReactNode;
}

export function IconLink({
  label,
  children,
  className = '',
  ...props
}: IconLinkProps) {
  return (
    <a
      aria-label={label}
      title={label}
      className={`inline-flex h-11 w-11 items-center justify-center rounded-lg text-text hover:bg-surface0 hover:text-pink transition-colors duration-200 ${className}`}
      {...props}
    >
      {children}
    </a>
  );
}
