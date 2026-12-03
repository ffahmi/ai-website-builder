import SectionImage from "@/components/ui/SectionImage";
import SectionButton from "@/components/ui/SectionButton";
import type { SectionComponentProps } from "@/components/sections/section-types";

function ContactIcon({ type }: { type: "email" | "phone" | "address" }) {
  const paths = {
    email: <><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 6L2 7" /></>,
    phone: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.5 3a2 2 0 0 1-.6 1.8L7.1 10a16 16 0 0 0 6 6l1.5-1.9a2 2 0 0 1 1.8-.6l3 .5a2 2 0 0 1 1.6 1.9Z" />,
    address: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
  };

  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 h-5 w-5 shrink-0 text-neutral-300">{paths[type]}</svg>;
}

function ContactFormPreview({ submitLabel }: { submitLabel: string }) {
  return (
    <div>
      <p className="mb-1 text-xs text-neutral-400">Form preview. Submissions are not connected.</p>
      <form aria-label="Contact form preview">
        <input disabled aria-label="Name" placeholder="Name" className="h-11 w-full rounded-lg border border-neutral-600 bg-black px-4 text-sm text-white placeholder:text-neutral-500 disabled:opacity-100" />
        <input disabled aria-label="Email" type="email" placeholder="YourEmail@Company.com" className="mt-4 h-11 w-full rounded-lg border border-neutral-600 bg-black px-4 text-sm text-white placeholder:text-neutral-500 disabled:opacity-100" />
        <textarea disabled aria-label="Message" placeholder="Write your message here" rows={4} className="mt-4 w-full resize-y rounded-lg border border-neutral-600 bg-black px-4 py-2 text-sm text-white placeholder:text-neutral-500 disabled:opacity-100" />
        <div aria-hidden="true" className="mt-4 flex h-[76px] max-w-[302px] items-center justify-between rounded-sm bg-neutral-100 px-4 text-xs text-neutral-900">
          <span className="flex items-center gap-3"><span className="h-7 w-7 border-2 border-neutral-500 bg-white" /> I&apos;m not a robot</span>
          <span className="text-right font-medium text-neutral-500">reCAPTCHA</span>
        </div>
        <button disabled type="submit" className="mt-4 flex h-12 w-full items-center justify-center gap-3 rounded-lg bg-sky-50 px-5 text-sm font-bold uppercase tracking-wide text-slate-900 disabled:cursor-not-allowed">
          {submitLabel}<span aria-hidden="true">›</span>
        </button>
      </form>
    </div>
  );
}

export function FooterPresentation({ theme, content }: Pick<SectionComponentProps, "theme" | "content">) {
  if (content.type !== "footer") return null;

  const links = content.navigationGroups ?? [];
  const contactItems = content.contactItems ?? [];
  const socialLinks = content.socialLinks ?? [];
  const hasContent = content.brandName || content.description || content.logo || links.length > 0 || contactItems.length > 0 || socialLinks.length > 0 || content.copyright || content.action;
  if (!hasContent) return null;

  const widthClass = theme.layout === "compact" ? "mx-auto max-w-[1280px] px-4 sm:px-6" : "mx-4 sm:mx-6 lg:mx-12";
  const contactFormLayout = content.variant === "contact_form" && Boolean(content.formHeading);

  return (
    <footer data-layout={theme.layout} className="bg-black text-white">
      <div className={`${widthClass} py-10 sm:py-12`}>
        {content.variant === "cta" && content.action && <div className="mb-10 flex flex-col gap-5 rounded-xl border border-neutral-700 bg-neutral-950 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            {content.ctaHeading && <h2 className="text-xl font-bold">{content.ctaHeading}</h2>}
            {content.ctaDescription && <p className="mt-2 text-sm text-neutral-300">{content.ctaDescription}</p>}
          </div>
          <SectionButton action={content.action} theme={theme} appearance="inverse" />
        </div>}
        {contactFormLayout ? (
          <div className="grid gap-9 lg:grid-cols-[1fr_1fr] lg:gap-0">
            <div className="lg:pr-12">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{content.contactHeading || "Get in Touch"}</h2>
              {contactItems.length > 0 && <address className="mt-8 space-y-5 not-italic">
                {contactItems.map((item, index) => {
                  const iconType = item.label.toLowerCase().includes("email") ? "email" : item.label.toLowerCase().includes("phone") ? "phone" : "address";
                  return <p key={`${item.label}-${index}`} className="flex items-start gap-4 text-base font-semibold text-neutral-300 sm:text-lg">
                    <ContactIcon type={iconType} />
                    {item.href ? <a href={item.href} className="break-words hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4">{item.value}</a> : <span className="whitespace-pre-line">{item.value}</span>}
                  </p>;
                })}
              </address>}
              {socialLinks.length > 0 && <nav aria-label="Social links" className="mt-7 flex flex-wrap gap-2">
                {socialLinks.map((link, index) => <a key={`${link.href}-${index}`} href={link.href} aria-label={link.label} title={link.label} className="flex h-9 min-w-9 items-center justify-center rounded-full bg-blue-600 px-2 text-xs font-bold text-white hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">{link.label.slice(0, 2)}</a>)}
              </nav>}
            </div>

            <div className="border-t border-neutral-500 pt-7 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
              <h2 className="mb-4 text-xl font-bold sm:text-2xl">{content.formHeading}</h2>
              <ContactFormPreview submitLabel={content.formSubmitLabel || "Submit"} />
            </div>
          </div>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2">
              {content.brandName && <h2 className="text-2xl font-bold">{content.brandName}</h2>}
              {content.description && <p className="mt-3 max-w-md whitespace-pre-line leading-7 text-neutral-300">{content.description}</p>}
              {contactItems.map((item, index) => <p key={`${item.label}-${index}`} className="mt-3 text-sm text-neutral-300">{item.href ? <a href={item.href}>{item.value}</a> : item.value}</p>)}
            </div>
            {links.map((group, index) => <nav key={`${group.title ?? "links"}-${index}`} aria-label={group.title || `Footer links ${index + 1}`}>
              {group.title && <h2 className="mb-4 font-semibold">{group.title}</h2>}
              <ul className="space-y-3">{group.links.map((link, linkIndex) => <li key={`${link.href}-${linkIndex}`}><a className="text-sm text-neutral-300 underline-offset-4 hover:text-white hover:underline" href={link.href}>{link.label}</a></li>)}</ul>
            </nav>)}
          </div>
        )}

        <div className="mt-9 border-t border-neutral-800 pt-6 text-center">
          {content.logo && <div className="relative mx-auto mb-3 h-12 w-64 max-w-full">
            <SectionImage image={content.logo} className="h-full w-full" sizes="256px" />
          </div>}
          {!content.logo && content.brandName && <p className="text-2xl font-semibold">{content.brandName}</p>}
          <div className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-sm text-neutral-400">
            {content.copyright && <span>{content.copyright}</span>}
            {content.legalLinks?.map((link, index) => <span key={`${link.href}-${index}`} className="inline-flex items-center gap-3">
              {(content.copyright || index > 0) && <span aria-hidden="true" className="text-neutral-600">|</span>}
              <a className="font-semibold text-neutral-300 hover:text-white" href={link.href}>{link.label}</a>
            </span>)}
          </div>
        </div>
      </div>
    </footer>
  );
}

export default function FooterSection(props: SectionComponentProps) {
  return <FooterPresentation theme={props.theme} content={props.content} />;
}
