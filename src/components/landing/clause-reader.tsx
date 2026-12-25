'use client';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

// `marked` is the part of the clause the plain reading is about.
const CLAUSES = [
  {
    key: 'deposit',
    heading: '4. Security Deposit',
    before: 'The Tenant shall pay ₹1,50,000 as a refundable deposit, ',
    marked: 'from which the Landlord may deduct such sums as it deems fit',
    after: ' towards repairs and dues.',
  },
  {
    key: 'lockIn',
    heading: '7. Lock-in Period',
    before: 'The Tenant shall not terminate within the first eleven months, ',
    marked: 'failing which rent for the unexpired period shall fall due',
    after: '.',
  },
  {
    key: 'increase',
    heading: '9. Renewal',
    before: 'The monthly rent of ₹50,000 shall ',
    marked: 'stand enhanced by ten per cent upon each renewal',
    after: '.',
  },
] as const;

export function ClauseReader() {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<string>(CLAUSES[0].key);

  return (
    <section
      aria-labelledby="clause-reader-title"
      className="overflow-hidden rounded-2xl bg-card shadow-[0_24px_60px_-28px_hsl(219_46%_16%/0.35)]"
    >
      <div className="p-3 sm:p-4">
        <h2 id="clause-reader-title" className="px-3 pb-2 pt-2 font-semibold">
          {t('reader.title')}
        </h2>
        {CLAUSES.map((clause) => (
          <button
            key={clause.key}
            type="button"
            aria-pressed={selected === clause.key}
            onClick={() => setSelected(clause.key)}
            className="block w-full rounded-lg px-3 py-2.5 text-left leading-relaxed transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="block text-sm font-semibold">{clause.heading}</span>
            <span className="text-muted-foreground">
              {clause.before}
              <mark className="marker text-foreground">{clause.marked}</mark>
              {clause.after}
            </span>
          </button>
        ))}
      </div>

      {/* Readings share one grid cell, so the panel keeps its height */}
      <div className="grid bg-primary p-6 text-primary-foreground sm:px-7" aria-live="polite">
        {CLAUSES.map(({ key }) => (
          <div
            key={key}
            className={cn('col-start-1 row-start-1', selected !== key && 'invisible')}
          >
            <p className="text-sm text-primary-foreground/85">{t('reader.plain')}</p>
            <p className="mt-1 text-lg font-medium leading-snug">{t(`reader.${key}.plain`)}</p>
            <p className="mt-4 text-sm text-primary-foreground/85">{t('reader.ask')}</p>
            <p className="mt-1 leading-snug">{t(`reader.${key}.ask`)}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
