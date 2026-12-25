'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useTranslation } from 'react-i18next';
import logo from '@/images/logo.png';

const Footer = () => {
  const { t } = useTranslation();

  return (
    <footer className="border-t">
      <div className="container flex flex-col gap-6 py-10 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
        <div>
          <p className="flex items-center gap-2.5 text-base font-semibold text-foreground">
            <Image src={logo} alt="" width={28} height={28} className="rounded-md" />
            LegalLens
          </p>
          <p className="mt-2">{t('footer.disclaimer')}</p>
        </div>
        <div className="md:text-right">
          <p>
            {t('footer.madeBy')}{' '}
            <Link
              href="https://github.com/joe-anidas"
              className="font-medium text-foreground underline-offset-4 hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              Dev.Copilot
            </Link>
          </p>
          <p className="mt-2">© 2025 LegalLens. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
