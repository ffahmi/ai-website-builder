import type { ReactNode } from "react";
import type { TenantTheme } from "@/lib/types";

type SectionContainerProps = {
  children: ReactNode;
  theme: TenantTheme;
  className?: string;
  labelledBy?: string;
};

export default function SectionContainer({
  children,
  theme,
  className = "",
  labelledBy,
}: SectionContainerProps) {
  const spacing = theme.layout === "compact" ? "py-12 sm:py-16" : "py-20 sm:py-24";
  const width = theme.layout === "compact" ? "max-w-5xl" : "max-w-7xl";
  const padding = theme.layout === "compact" ? "px-4 sm:px-6 lg:px-8" : "px-5 sm:px-8 lg:px-12";

  return (
    <section
      aria-labelledby={labelledBy}
      data-layout={theme.layout}
      className={`${spacing} ${padding} ${className}`}
      style={{ backgroundColor: theme.backgroundColor }}
    >
      <div className={`mx-auto w-full ${width}`}>
        {children}
      </div>
    </section>
  );
}
