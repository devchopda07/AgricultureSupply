type LoadingSkeletonProps = {
  lines?: number;
  className?: string;
};

export default function LoadingSkeleton({ lines = 4, className = "" }: LoadingSkeletonProps) {
  return (
    <div className={`animate-pulse space-y-3 ${className}`}>
      <div className="h-4 w-3/5 rounded-full bg-slate-200" />
      {Array.from({ length: lines }).map((_, index) => (
        <div key={index} className="h-3 rounded-full bg-slate-200" />
      ))}
    </div>
  );
}
