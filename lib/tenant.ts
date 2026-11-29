
export type Tenant = {
  id: string;
  name: string;
  domain: string;
  layout: "expanded" | "compact";
  design: {
    primaryColor: string;
    backgroundColor: string;
    fontFamily: string;
  };
};

const tenants: Tenant[] = [
  {
    id: "website-a",
    name: "Website A",
    domain: "website-a.localhost",
    layout: "expanded",
    design: {
      primaryColor: "#2563EB",
      backgroundColor: "#FFFFFF",
      fontFamily: "Inter",
    },
  },
  {
    id: "website-b",
    name: "Website B",
    domain: "website-b.localhost",
    layout: "compact",
    design: {
      primaryColor: "#16A34A",
      backgroundColor: "#F8FAFC",
      fontFamily: "Inter",
    },
  },
  {
    id: "website-c",
    name: "Website C",
    domain: "website-c.localhost",
    layout: "expanded",
    design: {
      primaryColor: "#7C3AED",
      backgroundColor: "#FFFFFF",
      fontFamily: "Inter",
    },
  },
];

export function getTenantByDomain(host: string): Tenant | null {
  const hostname = host.split(":")[0].toLowerCase();

  return (
    tenants.find((tenant) => tenant.domain === hostname) ?? null
  );
}
