import SectionButton from "@/components/ui/SectionButton";
import SectionContainer from "@/components/ui/SectionContainer";
import SectionHeading from "@/components/ui/SectionHeading";
import type { SectionComponentProps } from "@/components/sections/section-types";

function ContactFormPresentation({ submitLabel }: { submitLabel?: string | null }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6" aria-describedby="contact-form-status">
      <p className="font-semibold text-slate-900">Contact form preview</p>
      <p id="contact-form-status" className="mt-2 text-sm leading-6 text-slate-600">Form submission is not connected yet. No message will be sent.</p>
      <div className="mt-5 space-y-3" aria-hidden="true">
        <div className="h-11 rounded-lg border border-slate-200 bg-slate-50" />
        <div className="h-11 rounded-lg border border-slate-200 bg-slate-50" />
        <div className="h-24 rounded-lg border border-slate-200 bg-slate-50" />
      </div>
      <button type="button" disabled className="mt-4 min-h-11 cursor-not-allowed rounded-full bg-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-500">
        {submitLabel || "Send message"}
      </button>
    </div>
  );
}

export default function ContactSection({ section, theme, content }: SectionComponentProps) {
  if (content.type !== "contact") return null;
  const headingId = `contact-${section.id}-heading`;
  const hasDetails = content.email || content.phone || content.address || (content.items && content.items.length > 0);

  return (
    <SectionContainer theme={theme} labelledBy={content.heading ? headingId : undefined}>
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <SectionHeading id={headingId} theme={theme} eyebrow={content.eyebrow} heading={content.heading} description={content.description} />
          {hasDetails && <address className="mt-7 space-y-4 not-italic">
            {content.email && <p><span className="mr-2 font-semibold text-slate-900">Email</span><a className="break-all text-slate-700 underline decoration-slate-300 underline-offset-4" href={`mailto:${content.email}`}>{content.email}</a></p>}
            {content.phone && <p><span className="mr-2 font-semibold text-slate-900">Phone</span><a className="text-slate-700 underline decoration-slate-300 underline-offset-4" href={`tel:${content.phone.replace(/[^+\d]/g, "")}`}>{content.phone}</a></p>}
            {content.address && <p className="whitespace-pre-line leading-7 text-slate-700">{content.address}</p>}
            {content.items?.map((item, index) => <p key={`${item.label}-${index}`}><span className="mr-2 font-semibold text-slate-900">{item.label}</span>{item.href ? <a className="break-all text-slate-700 underline decoration-slate-300 underline-offset-4" href={item.href}>{item.value}</a> : <span className="text-slate-700">{item.value}</span>}</p>)}
          </address>}
          {content.action && <div className="mt-7"><SectionButton action={content.action} theme={theme} /></div>}
        </div>
        {content.formPresentation && <ContactFormPresentation submitLabel={content.formPresentation.submitLabel} />}
      </div>
    </SectionContainer>
  );
}
