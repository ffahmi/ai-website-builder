import SectionButton from "@/components/ui/SectionButton";
import SectionImage from "@/components/ui/SectionImage";
import type { SectionComponentProps } from "@/components/sections/section-types";

export default function FooterSection({ theme, content }: SectionComponentProps) {
  if (content.type !== "footer") return null;
  const variant = content.variant ?? (theme.layout === "compact" ? "compact" : "multi_column");
  const groups = content.navigationGroups ?? [];
  const compact = variant === "compact";
  const hasContent = content.brandName || content.description || content.logo || groups.length > 0 || content.contactItems?.length || content.socialLinks?.length || content.copyright || content.action;
  if (!hasContent) return null;

  const width = theme.layout === "compact" ? "max-w-5xl" : "max-w-7xl";
  const spacing = theme.layout === "compact" ? "px-4 py-10 sm:px-6 lg:px-8" : "px-5 py-12 sm:px-8 lg:px-12";

  return (
    <footer data-layout={theme.layout} className={`${spacing} text-white`} style={{ backgroundColor: "#0f172a" }}>
      <div className={`mx-auto w-full ${width}`}>
        {variant === "cta" && content.action && (
          <div className="mb-12 flex flex-col gap-5 rounded-2xl bg-white/5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
              {content.ctaHeading && <h2 className="text-xl font-semibold">{content.ctaHeading}</h2>}
              {content.ctaDescription && <p className="mt-2 text-sm leading-6 text-slate-300">{content.ctaDescription}</p>}
            </div>
            <SectionButton action={content.action} theme={theme} appearance="inverse" />
          </div>
        )}
        <div className={compact ? "flex flex-col gap-8" : "grid gap-10 sm:grid-cols-2 lg:grid-cols-4"}>
          <div className={compact ? "" : "lg:col-span-2"}>
            {content.logo && <SectionImage image={content.logo} className="mb-4 aspect-[3/1] max-w-40 bg-white/10" sizes="160px" />}
            {content.brandName && <p className="text-lg font-bold">{content.brandName}</p>}
            {content.description && <p className="mt-3 max-w-md whitespace-pre-line leading-7 text-slate-300">{content.description}</p>}
            {content.action && variant !== "cta" && <div className="mt-5"><SectionButton action={content.action} theme={theme} appearance="inverse" /></div>}
          </div>

          {!compact && groups.map((group, index) => (
            <nav key={`${group.title ?? "links"}-${index}`} aria-label={group.title || `Footer links ${index + 1}`}>
              {group.title && <h2 className="mb-4 font-semibold">{group.title}</h2>}
              <ul className="space-y-3">
                {group.links.map((link, linkIndex) => <li key={`${link.href}-${linkIndex}`}><a className="text-sm text-slate-300 underline-offset-4 hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2" href={link.href}>{link.label}</a></li>)}
              </ul>
            </nav>
          ))}

          {content.contactItems && content.contactItems.length > 0 && <address className="space-y-3 not-italic text-sm text-slate-300">
            {content.contactItems.map((item, index) => <p key={`${item.label}-${index}`}><span className="font-semibold text-white">{item.label}: </span>{item.href ? <a href={item.href} className="underline underline-offset-4">{item.value}</a> : item.value}</p>)}
          </address>}
        </div>
        {content.socialLinks && content.socialLinks.length > 0 && <nav aria-label="Social links" className="mt-8 flex flex-wrap gap-x-5 gap-y-3">
          {content.socialLinks.map((link, index) => <a key={`${link.href}-${index}`} href={link.href} className="text-sm text-slate-300 underline-offset-4 hover:text-white hover:underline">{link.label}</a>)}
        </nav>}
        {content.copyright && <div className="mt-10 border-t border-white/15 pt-5 text-sm text-slate-400">{content.copyright}</div>}
      </div>
    </footer>
  );
}
