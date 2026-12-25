import type { ReactNode } from 'react';
import { ClauseReader } from '@/components/landing/clause-reader';

type AuthLayoutProps = {
  title: string;
  description: string;
  children: ReactNode;
};

/** Form on the left, the sample clause reader beside it on wide screens. */
export function AuthLayout({ title, description, children }: AuthLayoutProps) {
  return (
    <main className="grid flex-1 lg:grid-cols-2">
      <div className="flex items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-sm">
          <h1 className="page-title">{title}</h1>
          <p className="mt-2 text-muted-foreground">{description}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
      <div className="hidden items-center justify-center bg-muted p-12 lg:flex">
        <div className="max-w-xl">
          <ClauseReader />
        </div>
      </div>
    </main>
  );
}
