"use client";

import { useEffect } from "react";
import { restoreLanguage } from "@/lib/i18n";

export function I18nProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    restoreLanguage();
  }, []);

  return <>{children}</>;
}
