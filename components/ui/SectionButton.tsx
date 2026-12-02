import type { CSSProperties } from "react";
import type { SectionAction } from "@/components/sections/section-types";
import type { TenantTheme } from "@/lib/types";

type SectionButtonProps = {
  action: SectionAction;
  theme: TenantTheme;
  appearance?: "primary" | "secondary" | "inverse" | "on-primary";
};

export default function SectionButton({
  action,
  theme,
  appearance = "primary",
}: SectionButtonProps) {
  const primaryStyle = {
    backgroundColor: theme.primaryColor,
    borderColor: theme.primaryColor,
  } as CSSProperties;
  const secondaryStyle = {
    color: theme.primaryColor,
    borderColor: theme.primaryColor,
  } as CSSProperties;
  const inverseStyle = { color: theme.primaryColor } as CSSProperties;
  const onPrimaryStyle = { color: "white", borderColor: "white" } as CSSProperties;

  const className = {
    primary: "inline-flex min-h-11 items-center justify-center rounded-full border px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2",
    secondary: "inline-flex min-h-11 items-center justify-center rounded-full border bg-transparent px-5 py-2.5 text-sm font-semibold transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2",
    inverse: "inline-flex min-h-11 items-center justify-center rounded-full border border-white bg-white px-5 py-2.5 text-sm font-semibold transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2",
    "on-primary": "inline-flex min-h-11 items-center justify-center rounded-full border bg-transparent px-5 py-2.5 text-sm font-semibold transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2",
  }[appearance];
  const style = {
    primary: primaryStyle,
    secondary: secondaryStyle,
    inverse: inverseStyle,
    "on-primary": onPrimaryStyle,
  }[appearance];

  return (
    <a
      href={action.href}
      className={className}
      style={style}
    >
      {action.label}
    </a>
  );
}
