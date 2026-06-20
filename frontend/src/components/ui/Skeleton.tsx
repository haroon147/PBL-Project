import React from 'react';

const base = 'relative overflow-hidden bg-gray-200 rounded';
const shimmer =
  "before:content-[''] before:absolute before:inset-0 before:animate-shimmer before:bg-gradient-to-r before:from-transparent before:via-white/60 before:to-transparent";

export const Skeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`${base} ${shimmer} ${className}`} />
);

export const SkeletonText: React.FC<{ className?: string }> = ({ className = 'h-4 w-24' }) => (
  <Skeleton className={className} />
);

export const SkeletonTableRows: React.FC<{ rows?: number; columns: number }> = ({
  rows = 4,
  columns,
}) => (
  <>
    {Array.from({ length: rows }).map((_, rowIdx) => (
      <tr key={rowIdx}>
        {Array.from({ length: columns }).map((_, colIdx) => (
          <td key={colIdx} className="px-6 py-4">
            <Skeleton className="h-4 w-full max-w-[140px]" />
          </td>
        ))}
      </tr>
    ))}
  </>
);

export const SkeletonCard: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`bg-white p-6 rounded-lg shadow-sm border border-gray-100 ${className}`}>
    <div className="flex items-center justify-between">
      <div className="space-y-2">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-6 w-12" />
      </div>
      <Skeleton className="h-12 w-12 rounded-full" />
    </div>
  </div>
);

export default Skeleton;
