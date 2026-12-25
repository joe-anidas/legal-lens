
import type { Metadata } from 'next';
import {
  Anek_Devanagari,
  Anek_Kannada,
  Anek_Latin,
  Anek_Malayalam,
  Anek_Tamil,
  Anek_Telugu,
} from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { cn } from '@/lib/utils';
import { AuthProvider } from '@/components/auth/auth-provider';
import { I18nProvider } from '@/components/i18n-provider';
import Header from '@/components/layout/header';
import { PerformanceMonitor } from '@/components/performance-monitor';

const latin = Anek_Latin({ subsets: ['latin', 'latin-ext'], variable: '--font-latin' });
// Indian scripts are fetched only when a page contains them
const devanagari = Anek_Devanagari({ subsets: ['devanagari'], variable: '--font-devanagari', preload: false });
const tamil = Anek_Tamil({ subsets: ['tamil'], variable: '--font-tamil', preload: false });
const telugu = Anek_Telugu({ subsets: ['telugu'], variable: '--font-telugu', preload: false });
const kannada = Anek_Kannada({ subsets: ['kannada'], variable: '--font-kannada', preload: false });
const malayalam = Anek_Malayalam({ subsets: ['malayalam'], variable: '--font-malayalam', preload: false });

const fonts = cn(
  latin.variable,
  devanagari.variable,
  tamil.variable,
  telugu.variable,
  kannada.variable,
  malayalam.variable
);

export const metadata: Metadata = {
  title: 'LegalLens - Legal documents in plain language',
  description: 'Turn a lease, loan or job contract into plain language. See a risk score, key dates and points to negotiate, or ask a verified lawyer.',
  keywords: ['legal documents', 'AI analysis', 'document simplification', 'lawyer consultation', 'contract review'],
  authors: [{ name: 'LegalLens' }],
  openGraph: {
    title: 'LegalLens - Legal documents in plain language',
    description: 'Turn a lease, loan or job contract into plain language.',
    type: 'website',
  },
};


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={fonts}>
      <head>
        <link rel="dns-prefetch" href="https://firebasestorage.googleapis.com" />
        <link rel="dns-prefetch" href="https://firestore.googleapis.com" />
      </head>
      <body className="flex min-h-[100dvh] flex-col">
        <PerformanceMonitor />
        <I18nProvider>
          <AuthProvider>
            <Header />
            {children}
          </AuthProvider>
          <Toaster />
        </I18nProvider>
      </body>
    </html>
  );
}
