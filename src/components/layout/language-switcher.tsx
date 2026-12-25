"use client";

import { useTranslation } from "react-i18next";
import { selectLanguage } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Check, Languages } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function LanguageSwitcher() {
  const { i18n } = useTranslation();

  const currentLanguage = i18n.language === "hi" ? "हिंदी" : "English";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" aria-label={`Language: ${currentLanguage}`}>
          <Languages className="h-4 w-4" />
          <span className="hidden sm:inline">{currentLanguage}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem
          onClick={() => selectLanguage("en")}
          className="cursor-pointer"
        >
          <span className="flex items-center gap-2">
            {i18n.language === "en" && <Check className="h-4 w-4 text-primary" />}
            English
          </span>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => selectLanguage("hi")}
          className="cursor-pointer"
        >
          <span className="flex items-center gap-2">
            {i18n.language === "hi" && <Check className="h-4 w-4 text-primary" />}
            हिंदी (Hindi)
          </span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
