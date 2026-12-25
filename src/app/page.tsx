'use client';

import Image, { type StaticImageData } from 'next/image';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { ClauseReader } from '@/components/landing/clause-reader';
import Footer from '@/components/layout/footer';
import HeroActions from '@/components/layout/hero-actions';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import riskScreen from '@/images/landing/risk.png';
import timelineScreen from '@/images/landing/timeline.png';

const FEATURES = ['summary', 'risk', 'timeline', 'scenarios', 'simple', 'negotiate'];
const DOCUMENTS = ['rental', 'employment', 'loan', 'tos'];
const LAWYER_STEPS = ['choose', 'request', 'talk'];
const QUESTIONS = ['files', 'languages', 'accuracy', 'storage'];

const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'hi', name: 'हिन्दी' },
  { code: 'ta', name: 'தமிழ்' },
  { code: 'te', name: 'తెలుగు' },
  { code: 'kn', name: 'ಕನ್ನಡ' },
  { code: 'ml', name: 'മലയാളം' },
];

const sectionTitle = 'max-w-[24ch] text-3xl font-semibold leading-tight tracking-tight sm:text-4xl';

function Screenshot({ src, alt, caption }: { src: StaticImageData; alt: string; caption: string }) {
  return (
    <figure>
      <Image
        src={src}
        alt={alt}
        sizes="(min-width: 1280px) 1216px, 100vw"
        className="h-auto w-full rounded-2xl border"
      />
      <figcaption className="mt-3 text-sm text-muted-foreground">{caption}</figcaption>
    </figure>
  );
}

/** What Cloud DLP leaves behind: the detail goes, its label stays. */
function MaskedLabel({ children }: { children: string }) {
  return (
    <span className="rounded bg-primary-foreground/15 px-1.5 py-0.5 font-medium text-primary-foreground">
      [{children}]
    </span>
  );
}

export default function LandingPage() {
  const { t } = useTranslation();

  return (
    <>
      <main className="flex-1">
        <section className="bg-muted">
          <div className="container grid items-center gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16 lg:py-14">
            <div>
              <h1 className="text-5xl font-semibold leading-[1.05] tracking-tight xl:text-6xl">
                {t('hero.title')}
              </h1>
              <p className="mt-6 max-w-[46ch] text-lg leading-relaxed text-muted-foreground">
                {t('hero.description')}
              </p>
              <div className="mt-8">
                <HeroActions />
              </div>
            </div>
            <ClauseReader />
          </div>
        </section>

        <section id="features" className="scroll-mt-16 py-20 lg:py-28">
          <div className="container">
            <h2 className={sectionTitle}>{t('features.title')}</h2>
            <div className="mt-10">
              <Screenshot
                src={riskScreen}
                alt="Risk score screen with a score out of 100 and lists of clauses that protect you and clauses to question"
                caption={t('features.caption')}
              />
            </div>
            <dl className="mt-12 grid gap-x-12 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((key) => (
                <div key={key}>
                  <dt className="text-lg font-semibold">{t(`features.items.${key}.title`)}</dt>
                  <dd className="mt-1 max-w-[44ch] leading-relaxed text-muted-foreground">
                    {t(`features.items.${key}.text`)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="container grid gap-5 lg:grid-cols-12">
          <div className="flex flex-col justify-between gap-10 rounded-2xl bg-primary p-7 text-primary-foreground sm:p-10 lg:col-span-7">
            <div>
              <h2 className="max-w-[22ch] text-3xl font-semibold leading-tight tracking-tight">
                {t('privacy.title')}
              </h2>
              <p className="mt-4 max-w-[54ch] leading-relaxed text-primary-foreground/90">
                {t('privacy.text')}
              </p>
            </div>
            <p className="max-w-[44ch] text-lg leading-loose text-primary-foreground/90" lang="en">
              This lease is between <MaskedLabel>PERSON_NAME</MaskedLabel> and{' '}
              <MaskedLabel>PERSON_NAME</MaskedLabel>, reachable at{' '}
              <MaskedLabel>PHONE_NUMBER</MaskedLabel>.
            </p>
          </div>
          <div className="flex flex-col justify-between gap-10 rounded-2xl bg-muted p-7 sm:p-10 lg:col-span-5">
            <h2 className="max-w-[18ch] text-3xl font-semibold leading-tight tracking-tight">
              {t('languages.title')}
            </h2>
            <ul className="flex flex-wrap gap-x-7 gap-y-3 text-3xl font-medium leading-snug text-primary sm:text-4xl">
              {LANGUAGES.map(({ code, name }) => (
                <li key={code} lang={code}>
                  {name}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="py-20 lg:py-28">
          <div className="container grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <h2 className={sectionTitle}>{t('documents.title')}</h2>
              <dl className="mt-8 space-y-5">
                {DOCUMENTS.map((key) => (
                  <div key={key}>
                    <dt className="text-lg font-semibold">{t(`documents.items.${key}.title`)}</dt>
                    <dd className="mt-0.5 leading-relaxed text-muted-foreground">
                      {t(`documents.items.${key}.text`)}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="lg:col-span-7">
              <Screenshot
                src={timelineScreen}
                alt="Timeline screen listing the dates in a lease in order, each with a button to add it to a calendar"
                caption={t('documents.caption')}
              />
            </div>
          </div>
        </section>

        <section className="bg-muted py-20 lg:py-24">
          <div className="container">
            <h2 className={sectionTitle}>{t('lawyers.title')}</h2>
            <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
              {LAWYER_STEPS.map((key, index) => (
                <li key={key} className="flex gap-4">
                  <span aria-hidden="true" className="text-3xl font-semibold leading-none text-primary">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold">{t(`lawyers.steps.${key}.title`)}</h3>
                    <p className="mt-1 leading-relaxed text-muted-foreground">
                      {t(`lawyers.steps.${key}.text`)}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            <Button asChild variant="outline" size="lg" className="mt-10">
              <Link href="/lawyers">{t('lawyers.button')}</Link>
            </Button>
          </div>
        </section>

        <section className="py-20 lg:py-28">
          <div className="container grid gap-8 lg:grid-cols-12 lg:gap-16">
            <h2 className={`${sectionTitle} lg:col-span-4`}>{t('faq.title')}</h2>
            <Accordion type="single" collapsible className="lg:col-span-8">
              {QUESTIONS.map((key) => (
                <AccordionItem key={key} value={key}>
                  <AccordionTrigger>{t(`faq.items.${key}.question`)}</AccordionTrigger>
                  <AccordionContent className="max-w-[65ch]">
                    {t(`faq.items.${key}.answer`)}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
