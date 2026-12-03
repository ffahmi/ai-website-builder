import type { SectionData, TenantTheme } from "@/lib/types";

export type SectionImage = {
  src: string;
  alt: string;
};

export type SectionAction = {
  label: string;
  href: string;
};

export type SectionItem = {
  title: string;
  description?: string | null;
  icon?: string | null;
  image?: SectionImage | null;
  link?: SectionAction | null;
};

export type SectionVariant = string;

export type SectionViewContent =
  | {
      type: "hero";
      eyebrow?: string | null;
      heading?: string | null;
      description?: string | null;
      image?: SectionImage | null;
      primaryAction?: SectionAction | null;
      secondaryAction?: SectionAction | null;
      alignment?: "left" | "center" | "right" | null;
      variant?: "split" | "centered" | "image_right" | "image_left" | null;
    }
  | {
      type: "features";
      eyebrow?: string | null;
      heading?: string | null;
      description?: string | null;
      items: SectionItem[];
      variant?: "grid_three" | "grid_two" | "icon_cards" | "image_supported" | null;
    }
  | {
      type: "about";
      eyebrow?: string | null;
      heading?: string | null;
      description?: string | null;
      body?: string | null;
      image?: SectionImage | null;
      secondaryImage?: SectionImage | null;
      highlights?: { label: string; value: string }[];
      action?: SectionAction | null;
      variant?: "split" | "image_left" | "image_right" | "centered" | null;
    }
  | {
      type: "services";
      eyebrow?: string | null;
      heading?: string | null;
      description?: string | null;
      items: SectionItem[];
      action?: SectionAction | null;
      variant?: "cards" | "two_column" | "list" | "featured" | null;
    }
  | {
      type: "testimonials";
      eyebrow?: string | null;
      heading?: string | null;
      description?: string | null;
      items: {
        quote: string;
        name?: string | null;
        role?: string | null;
        company?: string | null;
        avatar?: SectionImage | null;
        rating?: number | null;
      }[];
      variant?: "cards" | "featured" | "two_column" | null;
    }
  | {
      type: "pricing";
      eyebrow?: string | null;
      heading?: string | null;
      description?: string | null;
      plans: {
        name: string;
        price?: string | null;
        billingPeriod?: string | null;
        description?: string | null;
        includedFeatures?: string[];
        action?: SectionAction | null;
        highlighted?: boolean;
      }[];
    }
  | {
      type: "faq";
      eyebrow?: string | null;
      heading?: string | null;
      description?: string | null;
      items: { question: string; answer: string }[];
    }
  | {
      type: "cta";
      eyebrow?: string | null;
      heading?: string | null;
      description?: string | null;
      primaryAction?: SectionAction | null;
      secondaryAction?: SectionAction | null;
      backgroundImage?: SectionImage | null;
      variant?: "centered" | "split" | "banner" | null;
    }
  | {
      type: "contact";
      eyebrow?: string | null;
      heading?: string | null;
      description?: string | null;
      email?: string | null;
      phone?: string | null;
      address?: string | null;
      items?: { label: string; value: string; href?: string | null }[];
      action?: SectionAction | null;
      formPresentation?: { submitLabel?: string | null } | null;
    }
  | {
      type: "footer";
      brandName?: string | null;
      description?: string | null;
      logo?: SectionImage | null;
      navigationGroups?: {
        title?: string | null;
        links: SectionAction[];
      }[];
      contactItems?: { label: string; value: string; href?: string | null }[];
      socialLinks?: SectionAction[];
      copyright?: string | null;
      action?: SectionAction | null;
      ctaHeading?: string | null;
      ctaDescription?: string | null;
      variant?: "contact_form" | "multi_column" | "compact" | "cta" | null;
      contactHeading?: string | null;
      formHeading?: string | null;
      formSubmitLabel?: string | null;
      legalLinks?: SectionAction[];
    };

export type SectionComponentProps = {
  section: SectionData;
  theme: TenantTheme;
  content: SectionViewContent;
};
