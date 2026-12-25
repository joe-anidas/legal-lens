import { Skeleton } from '@/components/ui/skeleton';

const PARAGRAPHS = ['w-48', 'w-56', 'w-40'];

type SummarySkeletonProps = {
  title?: string;
  description?: string;
};

const SummarySkeleton = ({ title, description }: SummarySkeletonProps) => {
  return (
    <div role="status" aria-label={title ?? 'Loading'}>
      {title ? (
        <>
          <h1 className="page-title">{title}</h1>
          <p className="mt-2 text-muted-foreground">{description}</p>
        </>
      ) : (
        <Skeleton className="h-10 w-64" />
      )}
      <Skeleton className="mt-8 h-11 w-full" />
      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-16">
        <div className="space-y-8">
          {PARAGRAPHS.map((width) => (
            <div key={width} className="space-y-3">
              <Skeleton className={`h-6 ${width}`} />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-11/12" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          ))}
        </div>
        <div className="space-y-4">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
    </div>
  );
};

export default SummarySkeleton;
