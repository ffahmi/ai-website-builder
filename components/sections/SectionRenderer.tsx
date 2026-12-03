import { createElement, type ReactNode } from "react";
import type { SectionData, TenantTheme } from "@/lib/types";
import AboutSection from "./AboutSection";
import CTASection from "./CTASection";
import ContactSection from "./ContactSection";
import FAQSection from "./FAQSection";
import FeaturesSection from "./FeaturesSection";
import FooterSection from "./FooterSection";
import HeroSection from "./HeroSection";
import PricingSection from "./PricingSection";
import ServicesSection from "./ServicesSection";
import TestimonialsSection from "./TestimonialsSection";
import type { SectionComponentProps, SectionViewContent } from "./section-types";

type SectionComponent = (props: SectionComponentProps) => ReactNode;

type SectionRegistration = {
  default: SectionComponent;
  variants: Record<string, SectionComponent>;
};

const SECTION_REGISTRY: Record<string, SectionRegistration> = {
  hero: {
    default: HeroSection,
    variants: {
      split: HeroSection,
      centered: HeroSection,
      image_right: HeroSection,
      image_left: HeroSection,
    },
  },
  features: {
    default: FeaturesSection,
    variants: { grid_three: FeaturesSection, grid_two: FeaturesSection, icon_cards: FeaturesSection, image_supported: FeaturesSection },
  },
  about: {
    default: AboutSection,
    variants: { split: AboutSection, image_left: AboutSection, image_right: AboutSection, centered: AboutSection },
  },
  services: {
    default: ServicesSection,
    variants: { cards: ServicesSection, two_column: ServicesSection, list: ServicesSection, featured: ServicesSection },
  },
  testimonials: {
    default: TestimonialsSection,
    variants: { cards: TestimonialsSection, featured: TestimonialsSection, two_column: TestimonialsSection },
  },
  pricing: { default: PricingSection, variants: {} },
  faq: { default: FAQSection, variants: {} },
  cta: {
    default: CTASection,
    variants: { centered: CTASection, split: CTASection, banner: CTASection },
  },
  contact: { default: ContactSection, variants: {} },
  footer: {
    default: FooterSection,
    variants: { multi_column: FooterSection, compact: FooterSection, cta: FooterSection },
  },
};

function firstValue(values: string[] | null | undefined): string | null {
  return values?.[0]?.trim() || null;
}

function toAlignment(value: string | null): "left" | "center" | "right" | null {
  return value === "left" || value === "center" || value === "right" ? value : null;
}

function toHeroVariant(value: string | null): "split" | "centered" | "image_right" | "image_left" | null {
  return value === "split" || value === "centered" || value === "image_right" || value === "image_left" ? value : null;
}

function toAction(label: string | null | undefined, href: string | null | undefined) {
  return label && href ? { label, href } : null;
}

function toImage(image?: NonNullable<SectionData["sectionConfiguration"]>["heroImage"] | null) {
  const node = image?.node;
  if (!node?.sourceUrl) return null;
  return { src: node.sourceUrl, alt: node.altText || "" };
}

function toSectionContent(section: SectionData, type: string): SectionViewContent | null {
  const config = section.sectionConfiguration;
  const heading = section.title || null;

  if (type === "hero") {
    return {
      type,
      eyebrow: config?.heroEyebrow,
      heading: config?.heroHeading || heading,
      description: config?.heroDescription,
      image: toImage(config?.heroImage),
      primaryAction: toAction(config?.heroPrimaryButtonText, config?.heroPrimaryButtonUrl),
      secondaryAction: toAction(config?.heroSecondaryButtonText, config?.heroSecondaryButtonUrl),
      alignment: toAlignment(firstValue(config?.heroAlignment)?.toLowerCase() ?? null),
      variant: toHeroVariant(firstValue(config?.heroVariant)?.toLowerCase() ?? null),
    };
  }

  // Only the standard WordPress section title is available for these types
  // until their ACF fields are configured and selected in WPGraphQL.
  switch (type) {
    case "features": return { type, heading, items: [] };
    case "about": return { type, heading };
    case "services": return { type, heading, items: [] };
    case "testimonials": return { type, heading, items: [] };
    case "pricing": return { type, heading, plans: [] };
    case "faq": return { type, heading, items: [] };
    case "cta": return { type, heading };
    case "contact": return { type, heading };
    case "footer": return { type, brandName: heading };
    default: return null;
  }
}

function UnsupportedSection({ section, sectionType, theme }: { section: SectionData; sectionType: string; theme: TenantTheme }) {
  return (
    <section data-section-type={sectionType} className={`border-b px-4 py-8 sm:px-6 ${theme.layout === "expanded" ? "lg:px-12" : ""}`}>
      <div className={`mx-auto w-full ${theme.layout === "compact" ? "max-w-[1280px]" : "max-w-none"}`}>
        <div className="mb-3 flex items-center gap-3">
          <span className="rounded bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">Unsupported section: {sectionType}</span>
          <span className="text-xs text-slate-400">Order: {section.sectionConfiguration?.sectionOrder ?? 0}</span>
        </div>
        <h2 className="text-lg font-semibold text-slate-800">{section.title}</h2>
        <div className="prose mt-3 max-w-none" dangerouslySetInnerHTML={{ __html: section.content ?? "" }} />
      </div>
    </section>
  );
}

export default function SectionRenderer({ section, theme }: Omit<SectionComponentProps, "content">) {
  const sectionType = firstValue(section.sectionConfiguration?.sectionType)?.toLowerCase() ?? "unknown";
  const registration = SECTION_REGISTRY[sectionType];
  if (!registration) return <UnsupportedSection section={section} sectionType={sectionType} theme={theme} />;

  const content = toSectionContent(section, sectionType);
  if (!content) return <UnsupportedSection section={section} sectionType={sectionType} theme={theme} />;

  const requestedVariant = "variant" in content ? content.variant?.toLowerCase() : undefined;
  const Component = (requestedVariant && registration.variants[requestedVariant]) || registration.default;
  return createElement(Component, { section, theme, content });
}
