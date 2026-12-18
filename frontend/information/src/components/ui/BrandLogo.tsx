import React from "react";

interface BrandLogoProps {
  compact?: boolean;
  tone?: "dark" | "light";
}

/**
 * Placeholder logo SVG resmi sementara untuk PEMIRA POLINELA.
 * Dapat diganti dengan komponen Image menggunakan logo resmi POLINELA di /public/images/.
 */
export function BrandLogo({ compact = false, tone = "dark" }: BrandLogoProps) {
  const titleColor = tone === "light" ? "text-white" : "text-navy-900";
  const subtitleColor = tone === "light" ? "text-slate-300" : "text-slate-500";

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-white shadow-sm ring-1 ring-white/15">
        <svg
          viewBox="0 0 40 40"
          fill="none"
          aria-hidden="true"
          className="h-7 w-7"
        >
          <path
            d="M20 4L33 10V20.5C33 28.2 27.4 34.8 20 37C12.6 34.8 7 28.2 7 20.5V10L20 4Z"
            stroke="#D99B26"
            strokeWidth="2.2"
            fill="#13315C"
          />
          <rect x="13" y="18" width="14" height="10" rx="2" fill="#FFFFFF" />
          <path
            d="M16 14.5L19.2 17.7L24.5 12"
            stroke="#D99B26"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M16 22H24" stroke="#1E5AA8" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </div>
      {!compact && (
        <div className="flex flex-col leading-tight">
          <span className={`text-sm font-bold tracking-tight sm:text-base ${titleColor}`}>
            PEMIRA POLINELA
          </span>
          <span className={`text-[11px] font-medium tracking-wide uppercase ${subtitleColor}`}>
            Politeknik Negeri Lampung
          </span>
        </div>
      )}
    </div>
  );
}
