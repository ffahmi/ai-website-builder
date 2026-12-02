import SectionButton from "@/components/ui/SectionButton";
import SectionContainer from "@/components/ui/SectionContainer";
import SectionHeading from "@/components/ui/SectionHeading";
import type { SectionComponentProps } from "@/components/sections/section-types";

export default function PricingSection({ section, theme, content }: SectionComponentProps) {
  if (content.type !== "pricing") return null;
  const headingId = `pricing-${section.id}-heading`;
  const columns = content.plans.length === 2 ? "md:grid-cols-2" : "md:grid-cols-2 xl:grid-cols-3";

  return (
    <SectionContainer theme={theme} labelledBy={content.heading ? headingId : undefined}>
      <div>
        <SectionHeading id={headingId} theme={theme} eyebrow={content.eyebrow} heading={content.heading} description={content.description} alignment="center" />
        {content.plans.length > 0 && (
          <ul className={`mx-auto mt-10 grid max-w-6xl grid-cols-1 items-stretch gap-5 ${columns}`}>
            {content.plans.map((plan, index) => (
              <li key={`${plan.name}-${index}`} className={`flex h-full flex-col rounded-2xl border bg-white p-6 shadow-sm sm:p-8 ${plan.highlighted ? "border-2 shadow-lg" : "border-slate-200"}`} style={plan.highlighted ? { borderColor: theme.primaryColor } : undefined}>
                <h3 className="text-xl font-semibold text-slate-950">{plan.name}</h3>
                {plan.description && <p className="mt-2 text-sm leading-6 text-slate-600">{plan.description}</p>}
                {(plan.price || plan.billingPeriod) && (
                  <p className="mt-6 flex flex-wrap items-baseline gap-2">
                    {plan.price && <span className="text-4xl font-bold tracking-tight text-slate-950">{plan.price}</span>}
                    {plan.billingPeriod && <span className="text-sm text-slate-600">{plan.billingPeriod}</span>}
                  </p>
                )}
                {plan.includedFeatures && plan.includedFeatures.length > 0 && (
                  <ul className="mt-6 space-y-3 border-t border-slate-100 pt-6">
                    {plan.includedFeatures.map((feature, featureIndex) => <li key={`${feature}-${featureIndex}`} className="flex gap-2 text-sm leading-6 text-slate-700"><span aria-hidden="true" style={{ color: theme.primaryColor }}>✓</span><span>{feature}</span></li>)}
                  </ul>
                )}
                {plan.action && <div className="mt-auto pt-7"><SectionButton action={plan.action} theme={theme} /></div>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </SectionContainer>
  );
}
