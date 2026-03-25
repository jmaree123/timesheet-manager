import React from 'react';

interface CardProps {
  title?: string;
  subtitle?: string;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  padding?: boolean;
}

export function Card({
  title,
  subtitle,
  headerRight,
  children,
  className = '',
  padding = true,
}: CardProps) {
  return (
    <div
      className={`bg-white rounded-xl shadow-sm border border-border ${className}`}
    >
      {(title || headerRight) && (
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div>
            {title && (
              <h3 className="text-base font-semibold text-text-primary">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="text-sm text-text-muted mt-0.5">{subtitle}</p>
            )}
          </div>
          {headerRight && <div>{headerRight}</div>}
        </div>
      )}
      <div className={padding ? 'p-6' : ''}>{children}</div>
    </div>
  );
}
