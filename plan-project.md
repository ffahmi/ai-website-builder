# AI Website Builder --- Project Plan

**Last updated:** 2 December 2026\
**Project repository:** `ffahmi/ai-website-builder`\
**Local repository:**
`/Users/fahmi/Documents/wordpress/ai-website-builder`\
**WordPress:** `https://ffahmimubarok.my.id`\
**Vercel production:** `https://ai-website-builder-teal.vercel.app`

------------------------------------------------------------------------

## 1. Project overview

AI Website Builder is a multi-tenant website generation system. The goal
is to use Codex as the primary working interface: the user provides a
website brief directly to Codex, and Codex coordinates content creation
in WordPress and code changes in the Next.js application when necessary.

The system separates responsibilities:

-   **Codex:** interprets the brief, plans the website, decides whether
    existing components are sufficient, creates or updates WordPress
    content through OneMCP, and changes application code only when
    required.
-   **WordPress + ACF + WPGraphQL:** central headless CMS for tenant,
    page, section, and website content/configuration.
-   **GitHub:** source of truth for application code, reusable
    templates, components, and renderer logic.
-   **Next.js:** retrieves WordPress data and renders tenant websites
    using reusable components and tenant-specific configuration.
-   **Vercel:** preview and production hosting for the Next.js
    application.

There is currently **no separate user-facing dashboard** planned. The
user works with Codex directly.

## 2. Target architecture

``` text
User website brief
        |
        v
      Codex
        |
        +-----------------------------+
        |                             |
        v                             v
 WordPress content/config         GitHub source code
 (via OneMCP)                     (when code changes are needed)
        |                             |
        +---------------+-------------+
                        |
                        v
                Next.js renderer
                        |
                        v
                  Vercel preview
                        |
                 review / approval
                        |
                        v
                  Published site
```

### Multi-tenant model

One WordPress installation and one Next.js/Vercel application serve
multiple websites (tenants). Each tenant has its own configuration,
pages, and sections. Shared components are reused; tenant-specific
design is driven by configuration and section data wherever practical.

Current route mapping:

  Public route     Tenant                    WordPress page slug
  ---------------- ------------------------- ---------------------
  `/nz`            Website B (`website-b`)   `website-b-home`
  `/nz/services`   Website B (`website-b`)   `services`
  `/au`            Website A (`website-a`)   `website-a-home`
  `/au/services`   Website A (`website-a`)   `services-2`

The root `/` route continues to use host-based tenant resolution. The
`/[site]` route uses the `nz` and `au` aliases.

## 2.1 MVP checklist — latest execution

Status reflects the evidence rechecked on 2 December 2026. `DONE` means
verified in the repository or live WordPress; `PENDING` means work or
verification remains; `BLOCKED` means an external capability or schema
change is required.

| Requirement | Status | Evidence / files | Remaining dependency |
|---|---|---|---|
| GitHub repository template and source | BLOCKED | Local checkout contains reusable Next.js source; `git ls-remote origin HEAD` failed because this environment could not resolve `github.com`. | Restore network access and compare remote branch state. |
| Tenant routes and page selection | DONE | Current smoke test: `/nz`, `/nz/services`, `/au`, `/au/services` returned 200; `/xx/services` returned 404. | None for these route checks. |
| All ten section component registrations | DONE | `components/sections/SectionRenderer.tsx`, component files under `components/sections/`. | CMS fields for non-Hero types remain unavailable. |
| Expanded/Compact styling | DONE (code); PENDING (visual verification) | `TenantTheme`, `SectionContainer`, `SiteNavigation`, and section components apply layout width/spacing. | Capture and compare both tenant layouts at desktop/mobile sizes. |
| Tenant-specific Primary Navigation ACF selection | BLOCKED | Live Website metadata for IDs 11 and 23 contains only domain, colors, font, and layout. OneMCP lists only classic menu “Website B” (ID 3, two links); no ACF field-group/schema management tool is available. | WordPress administrator must add/expose the relationship and provide a verified WPGraphQL field. |
| Navigation retrieval through the current renderer | PENDING | `lib/wordpress.ts` queries classic `menus` by tenant slug; live OneMCP confirms Website B menu ID 3, but no Website A menu. Native `wp_navigation` is not part of the recorded WPGraphQL schema. | Verify live GraphQL menu query and configure per-tenant menu relationship. |
| Services ACF fields and live GraphQL data | BLOCKED | Section Configuration currently has common + Hero fields only; ACF 6.8.12 and WPGraphQL for ACF 3.3.0 are active. ACF Repeater is unavailable. | Admin access to create fields and expose them. Proposed non-PRO model: `service_item` CPT records linked through an ACF Relationship field; verify generated GraphQL shape before querying. |
| Services item model compatible with installed ACF | PENDING | Official ACF/WPGraphQL documentation confirms Group fields are available in ACF Free, but a Group is one set of fields, not a repeating list. A separate `service_item` CPT + Relationship is the scalable proposal. | Confirm whether to add this CPT/schema or install/use ACF PRO Repeater; do not create schema until access/decision. |
| CTA ACF fields and live GraphQL data | BLOCKED | No CTA-specific fields exist in the current Section Configuration contract or query. | Admin access to add fields, then verify schema and data. |
| Website-level Footer configuration | BLOCKED | Website IDs 11 and 23 have no Footer fields; menu data should be reused where suitable. | Admin access and an approved Website-level Footer contract. |
| Published data fetching and existing Hero rendering | DONE | `lib/wordpress.ts`, `lib/types.ts`, `components/sections/HeroSection.tsx`; the published fetch path remains unauthenticated and Hero fields are represented. | Re-run checks after current cache changes. |
| Safe draft Section fetch primitive | DONE (primitive); PENDING (full-page preview) | `getDraftSectionPreview()` is server-only, uses authenticated no-store fetch, and rejects non-draft results; prior Section 53 verification is recorded in §10. | Signed authorization, owner-page rendering, and noindex preview route are not implemented. Section 53 remains draft. |
| WordPress Preview action to Next.js | BLOCKED | No WordPress preview-link hook/plugin or ACF/CPT management capability is available through OneMCP. | WordPress admin/plugin access to configure a signed preview handoff. |
| Publishing cache-revalidation endpoint | DONE (code); PENDING (integration) | `app/api/revalidate/route.ts` validates `X-WP-Revalidation-Secret`, expires the shared public GraphQL cache tag, and revalidates five public routes. Tests: missing secret config → 503; missing header → 401; valid temporary test header → 200. `lib/wordpress.ts` tags public fetches. | Set `WP_REVALIDATE_SECRET` in deployment and configure WordPress to call the endpoint after publish. Neither was changed here. |
| Draft Home and Services content for both tenants | PENDING | Live OneMCP page audit found only four MVP pages and all are published: IDs 2, 24, 49, 51. No matching draft MVP pages exist. | Create useful tenant-owned draft copies after the ACF/preview contract is in place; published pages remain untouched. |
| Publish-to-live end-to-end workflow | PENDING | No publish action or authenticated preview-to-publication sequence was exercised in this execution. | WordPress preview integration, draft content, Vercel secret configuration, and publish webhook. |
| Production build and responsive/browser QA | PENDING | `npx tsc --noEmit`, `npm run lint`, and `git diff --check` passed. `npm run build` failed in sandbox and in the normal local attempt at Turbopack CSS processing with `creating new process → binding to a port → Operation not permitted (os error 1)`. Route smoke tests passed; visual comparison was not performed. | Build environment issue remains; capture both layouts at desktop/mobile. |

The current OneMCP inventory confirms ACF `6.8.12`, WPGraphQL `2.29.0`,
and WPGraphQL for ACF `3.3.0` are active. The ACF export is local and
does not grant live field-group edit access. This checklist supersedes
older phase notes below wherever their status differs.

## 3. Technology stack and integrations

-   Next.js `16.4.6`
-   React `19.3.0`
-   Tailwind CSS `4.3.3`
-   TypeScript `5`
-   WordPress `7.1.5`
-   ACF
-   WPGraphQL
-   OneMCP WordPress MCP endpoint:
    `https://ffahmimubarok.my.id/wp-json/onemcp/v1/mcp`
-   GitHub repository: `ffahmi/ai-website-builder`
-   Vercel project: `ai-website-builder-teal`

Codex is connected to the WordPress OneMCP server. The connection has
been tested successfully. OneMCP provides content and metadata
operations, but it does not currently expose the individual `acf-field`
editor definitions needed to inspect every ACF setting.

## 4. WordPress content model

The current WordPress content model includes these custom post types:

1.  **Website** --- tenant identity and website-level configuration.
2.  **Page** --- pages belonging to a Website.
3.  **Section** --- reusable content sections belonging to a Page.

Relevant ACF field groups:

-   Website Configuration
-   Page Configuration
-   Section Configuration

### Section relationship

A Section has a `section_owner` relationship to a Page. A Page has a
`website_owner` relationship to a Website. The intended ownership chain
is:

``` text
Website
  └── Page
       └── Section(s), ordered by section_order
```

The application retrieves sections for the selected page and orders them
by `sectionOrder`.

## 5. Verified WordPress and GraphQL data

### Website records

  ----------------------------------------------------------------------------------
  Website    Database ID Slug          Primary     Background   Font      Layout
                                       color
  --------- ------------ ------------- ----------- ------------ --------- ----------
  Website B           23 `website-b`   `#16a34a`   `#f8fafc`    Inter     expanded

  Website A           11 `website-a`   `#2563eb`   `#ffffff`    Inter     compact
  ----------------------------------------------------------------------------------

### Page records

  Page                   Database ID Slug               Website
  -------------------- ------------- ------------------ ----------------
  Website B Home                  24 `website-b-home`   Website B (23)
  Website B Services              49 `services`         Website B (23)
  Website A Home                   2 `website-a-home`   Website A (11)
  Website A Services              51 `services-2`       Website A (11)

### Section records

-   Published Section **44** belongs to Website B Home (Page 24).
-   Section 44 is a Hero section, order 1.
-   Its observed content includes eyebrow, heading, description, image,
    primary CTA, secondary CTA, alignment, and variant.
-   Section 44's secondary CTA currently returns "Learn More" and
    `/about`.
-   Section 53 is a OneMCP integration test section. It remains
    **draft** and must not be published. It has `section_owner=24`,
    `section_type=hero`, `section_order=99`, and
    `hero_heading=OneMCP Integration Test`.
-   Website B Services, Website A Home, and Website A Services currently
    have no published sections according to the previous audit.

Section 32 was inspected read-only through OneMCP: it is a draft Section
named `Test Hero Section` (ID 32), with `section_type=hero`,
`section_owner=24`, and `section_order=0`. The inspection returned no
additional metadata.

## 5.1 Section component implementation status — 2 December 2026

The presentation layer for all ten planned section types is implemented
and registered. The CMS data contract is intentionally still Hero-only:
the nine non-Hero components receive provisional view props and render
empty optional collections until their ACF fields are approved,
configured, and exposed through a verified GraphQL query.

Validation completed for this implementation:

- `npx tsc --noEmit` — passed.
- `npm run lint` — passed.
- `git diff --check` — passed.
- Browser smoke checks — `/nz`, `/nz/services`, `/au`, and
  `/au/services` each returned HTTP 200 and showed the expected tenant and
  page content. Existing Home Hero content remained visible on `/nz`.
- `npm run build` — attempted twice, including the local environment;
  Turbopack failed while processing `app/globals.css.css` because an
  internal process could not bind a port (`Operation not permitted`,
  `os error 1`). This is the previously observed environment-level
  failure; no build success is claimed.

The Services pages and Website A Home currently have no published
sections, so browser checks could not exercise all component variants or
CMS-fed optional content. No WordPress content/configuration was changed.

## 6. Current ACF Section Configuration contract

The ACF Field Group **Section Configuration** has database ID `28`, is
associated with the `section` post type, is enabled for GraphQL, and
uses GraphQL field name `sectionConfiguration`.

The ACF export `acf-export-2026-12-02.json` was inspected. It verifies
the exact editor configuration for all 13 fields in this group: three
common fields and ten Hero-specific fields. All fields are optional.
The Section Type Select contains all ten planned choices, but Hero is
the only type with dedicated fields. `hero_image` has no conditional
logic; the other Hero-specific fields are conditional on Section Type
being `hero`. Section 32's read-only metadata is recorded above and in
`docs/proposed-acf-section-data-contract.md`.

### Common fields verified in GraphQL

  Stored ACF meta name   GraphQL field    Observed GraphQL shape
  ---------------------- ---------------- ---------------------------
  `section_type`         `sectionType`    `[String]`
  `section_order`        `sectionOrder`   `Float`
  `section_owner`        `sectionOwner`   Page connection edge/node

The JSON verifies `section_type` is a single Select (`multiple: 0`,
return format `value`) with all ten choices listed in Section 7. Live
schema introspection confirms `sectionType: [String]`, with Sections 44
and 32 returning `["hero"]`. The current query and `SectionData` list
type match the runtime response; the ACF Select return setting and
GraphQL list shape belong to separate layers.

### Hero fields verified

  Stored ACF meta name         GraphQL field
  ---------------------------- ---------------------------
  `hero_eyebrow`               `heroEyebrow`
  `hero_heading`               `heroHeading`
  `hero_description`           `heroDescription`
  `hero_image`                 `heroImage`
  `hero_primary_button_text`   `heroPrimaryButtonText`
  `hero_primary_button_url`    `heroPrimaryButtonUrl`
  `secondary_button_text`      `heroSecondaryButtonText`
  `secondary_button_url`       `heroSecondaryButtonUrl`
  `hero_alignment`             `heroAlignment`
  `hero_variant`               `heroVariant`

The JSON verifies the field editor configuration and confirms the
existing mapping: `secondary_button_text` → `heroSecondaryButtonText`
and `secondary_button_url` → `heroSecondaryButtonUrl`. Preserve both
names; do not rename them as part of implementation.

### Verified ACF export and remaining limits

The export verifies field keys/names/labels/types, required flags,
explicit defaults, Select choices, return formats, multiple settings,
conditional logic, Post Object settings, and GraphQL exposure/names.
All 10 Section Type choices are configured. All 13 fields are optional.
Only Hero has type-specific fields; the other nine planned section types
still need approved field contracts. `hero_image` has no conditional
logic.

The export is a snapshot, so whether live WordPress admin settings still
match it is **UNKNOWN** until independently compared. Live WPGraphQL
introspection and authenticated Section 44/32 queries confirm list
responses for `sectionType`, `heroAlignment`, and `heroVariant`, and a
media connection for `heroImage`; current query/type shapes match those
responses. No repeater/group/flexible-content field appears in the
Section Configuration export.

The audit document is `docs/proposed-acf-section-data-contract.md`. It
distinguishes verified configuration from recommendations. Keep that
distinction explicit in future work.

## 7. Planned section types

The planned section type inventory contains ten types, all configured as
choices in the Section Type ACF Select. Only `hero` currently has
type-specific fields; the other nine still need field contracts:

1.  `hero`
2.  `features`
3.  `about`
4.  `services`
5.  `testimonials`
6.  `pricing`
7.  `faq`
8.  `cta`
9.  `contact`
10. `footer`

Only Hero has verified type-specific fields at this stage.

The proposed fields for the other nine types in
`docs/proposed-acf-section-data-contract.md` are design proposals, not
verified ACF fields. Do not implement GraphQL selections or TypeScript
properties for them until the ACF structure has been agreed and
configured.

Special consideration: a **Services page** is a Page route and is not
the same thing as a `services` Section type. Also, determine whether
Footer is page-owned or Website-wide before designing its data
relationship.

## 8. Next.js application structure

The repository uses `app/` and does not have a `src/` directory.

Relevant files:

``` text
app/
  page.tsx
  [site]/
    page.tsx
    services/
      page.tsx

components/
  site/
    TenantSiteRenderer.tsx
  pages/
    PageRenderer.tsx
  sections/
    SectionRenderer.tsx
    HeroSection.tsx

lib/
  types.ts
  tenant.ts
  wordpress.ts
  page-routing.ts

docs/
  proposed-acf-section-data-contract.md
```

### Current responsibilities

-   `lib/tenant.ts`: resolves tenant aliases such as `nz` and `au`; root
    host-based tenant resolution remains in place.
-   `lib/page-routing.ts`: resolves a tenant and the matching WordPress
    page.
-   `lib/wordpress.ts`: contains WPGraphQL queries and data-fetching
    functions.
-   `lib/types.ts`: contains application data types, including Section
    data.
-   `TenantSiteRenderer.tsx`: passes tenant theme/configuration into
    page rendering.
-   `PageRenderer.tsx`: renders the selected page and its sections in
    order.
-   `SectionRenderer.tsx`: dispatches sections by `sectionType`,
    including a fallback for unsupported types.
-   `HeroSection.tsx`: renders the currently supported Hero section.

### Current implementation limitations

-   All ten planned section types are registered, but only Hero has
    verified type-specific ACF fields and live GraphQL data.
-   Hero variants and Expanded/Compact styling exist in code; visual
    differences have not been verified with fresh browser screenshots.
-   When a page has no sections, the page renderer currently displays a
    "No sections found" state rather than rendering `page.content`.
-   The published sections query currently fetches up to 100 sections
    before filtering by owner. This could truncate results as the site
    grows.
-   The fallback can render `section.content` as HTML. Treat this as
    trusted-content-only and do not use it as a replacement for
    structured ACF section data.
-   Cache invalidation code exists, but WordPress has not been configured
    to call it and the deployment secret has not been set.

## 9. Routing and verification status

The following route checks passed in this execution:

  Route            Expected result        Previously observed
  ---------------- -------------------- ---------------------
  `/nz`            Website B Home                         200
  `/nz/services`   Website B Services                     200
  `/au`            Website A Home                         200
  `/au/services`   Website A Services                     200
  `/xx/services`   Not found                              404

The development logs showed no runtime-params diagnostic after setting
`instant = false` on the two dynamic tenant page entry points. The
revalidation handler returned 503 when `WP_REVALIDATE_SECRET` was not
configured. With a temporary, non-production test secret supplied only
to a local server process, missing header returned 401 and a matching
header returned 200 with `{"revalidated":true}`. No `.env.local` or
Vercel secret was changed.

`npx tsc --noEmit`, `npm run lint`, and `git diff --check` passed.
`npm run build` failed in both sandbox and normal local execution with
Turbopack CSS processing unable to create a process and bind a port
(`Operation not permitted (os error 1)`); no production build success
is claimed. `git ls-remote origin HEAD` could not resolve `github.com`,
so remote branch parity was not verified.

Do not assume these checks still pass after future changes. Re-run
relevant checks and report actual command results.

## 10. Draft preview and credentials

A dedicated WordPress preview account named `website-preview` was
created with the Editor role. An Application Password is stored in the
local `.env.local` file. Never print, commit, expose, or place this
password in a URL.

Current environment variable names:

``` env
WP_API_URL=
WP_GRAPHQL_USERNAME=
WP_GRAPHQL_APP_PASSWORD=
```

`.env.local` is ignored by Git using the existing `.gitignore` rules.

The draft preview fetcher:

-   Is in a server-only module.
-   Uses Basic Auth on the server.
-   Uses `no-store`.
-   Fetches a draft section by database ID.
-   Rejects a result unless its status is `draft`.
-   Was tested successfully with Section 53.
-   Does not change the public published GraphQL fetch path.

**Security requirement:** `server-only` prevents client-side import; it
does not authorize a browser visitor. Do not expose draft content to a
public route without an access-control mechanism.

A secure preview flow has been proposed but is not yet confirmed as
implemented:

1.  WordPress preview action creates a short-lived signed HMAC token.
2.  Next.js validates the token.
3.  Next.js sets a Secure, HttpOnly, SameSite=Lax cookie.
4.  Browser is redirected to a preview URL without the token.
5.  Server fetches draft content and renders the owning Page with the
    draft section inserted in the correct order.
6.  Preview pages use `no-store` and `noindex`.

Native Preview support for the custom Section post type and the
appropriate WordPress hook/plugin location still need investigation.
Never put the Application Password in a URL.

## 11. Agreed working principles

1.  The user gives the website brief directly to Codex. Do not introduce
    a separate dashboard unless the user changes this decision.
2.  Codex uses OneMCP for WordPress content/configuration operations.
3.  Codex changes Next.js code only when existing reusable components
    cannot satisfy the brief or a new capability is required.
4.  Reuse components and templates where possible, but do not force
    every design into a component that cannot represent it well.
5.  WordPress stores content and structured configuration; GitHub stores
    code and rendering behavior.
6.  Keep verified facts separate from proposals and assumptions.
7.  Inspect the current code and WordPress data before modifying them.
8.  Preserve working routes, published Hero content, and existing tenant
    resolution.
9.  Do not publish Section 53.
10. Do not expose secrets or commit environment files.
11. Do not commit, push, or deploy unless explicitly requested.
12. Make focused, incremental changes and report files changed, checks
    run, and unresolved issues.

## 12. Roadmap and next actions

### Phase 1 --- ACF configuration audit (complete)

Inspected `acf-export-2026-12-02.json`, documented the Section
Configuration fields in `docs/proposed-acf-section-data-contract.md`,
and recorded Section 32's read-only OneMCP metadata. All ten Section
Type choices are configured; only Hero has type-specific fields; all
current fields are optional; and `hero_image` has no conditional logic.

The export verifies field keys/names/labels/types, required flags,
exported defaults, Select choices/return formats/multiple values, image
return format, Post Object settings, conditional logic, and GraphQL
exposure/names. Remaining unknown: whether the live WordPress admin field
group still matches the exported snapshot. The live GraphQL response
shapes have been confirmed and match the existing query/type model.

No WordPress configuration/content or application code was changed.
Implementation remains pending review/approval of the proposed ACF
contracts for the nine non-Hero section types.

### Phase 2 --- Proposed ACF contracts (prepared; approval pending)

The contract document now contains proposed field names, ACF control
types, repeaters/subfields, GraphQL names, and conditional logic for the
nine non-Hero section types. These are proposals only; no ACF fields
have been created or changed. The ten Section Type values already exist
as choices and do not imply that nine renderers or data contracts exist.

Pending user decisions:

-   Which section types are required for the first release.
-   Whether the proposed field sets and item structures are acceptable.
-   Whether Footer is page-owned or should be tenant-wide.
-   Whether image fields should use the proposed array return setting and
    which repeaters are needed in the first release.

After approval: configure only the selected fields, verify WPGraphQL
types and representative values, then proceed to the data layer. Do not
change ACF or WordPress configuration before approval.

### Phase 3 --- Normalize the data layer

This phase depends on the approved ACF contract. Current Hero GraphQL
response shapes are confirmed; new field shapes must be verified after
configuration. No data-layer implementation should begin from the
PROPOSED field definitions alone.

-   Update GraphQL query selections to match the actual schema.
-   Add explicit GraphQL response types.
-   Normalize list-shaped `sectionType`, `heroVariant`, and
    `heroAlignment` values at the data boundary.
-   Keep fields nullable unless requiredness is verified and existing
    content is backfilled.
-   Improve section fetching so it does not rely on a global first-100
    result before filtering by owner.

### Phase 4 --- Reusable section presentation layer (implemented)

All ten section types now have registered React presentation components:
Hero, Features, About, Services, Testimonials, Pricing, FAQ, CTA,
Contact, and Footer. Hero supports the four configured variants. Shared
UI components cover section containers/headings, buttons, images, and
native accessible FAQ disclosure controls.

Component props are provisional presentation contracts in
`components/sections/section-types.ts`, separate from verified
WordPress response types. The current WordPress query and CMS adapter
were not expanded for unconfigured section fields. Consequently, the
nine non-Hero components can render safely with empty optional content,
but need approved/configured ACF fields plus verified GraphQL selections
before they can render structured CMS content.

Contact form submission is not connected and is clearly disabled. About
body text is rendered as escaped text; rich text formatting needs a
separately reviewed safe rendering approach. Footer data is not inferred
or fabricated.

### Phase 5 --- Tenant theme and layout (presentation behavior implemented)

`expanded` and `compact` now affect shared section content width,
spacing, and the site header width. Tenant primary/background colors and
font continue to come from the existing theme configuration; reusable
buttons use theme colors rather than fixed tenant-specific colors.
Visual regression and responsive-browser checks remain outstanding.

Tenant theme isolation has not been validated with production browser
screenshots. Route smoke tests and production build are recorded in the
current implementation report when executed.

### Phase 6 --- Secure preview and publishing workflow

-   The authenticated server-only draft-section fetch primitive exists;
    it is not a public preview flow.
-   WordPress custom post type Preview behavior, signed authorization,
    owner-page rendering, and a `noindex` preview route remain pending.
-   A secret-protected cache revalidation Route Handler exists, but the
    live WordPress trigger and Vercel secret configuration are blocked on
    external access.

### Phase 7 --- Production readiness

-   Valid tenant route smoke checks passed for `/nz`, `/nz/services`,
    `/au`, and `/au/services`; unknown-route handling was not re-tested
    in this implementation slice.
-   Test pages with zero, one, and multiple sections.
-   Exercise component rendering with varied and missing optional CMS
    values; the current live content only supplies the Website B Hero.
-   Test responsive behavior and visual tenant isolation in browser.
-   TypeScript, lint, and `git diff --check` passed. Production build
    remains blocked by the documented Turbopack port-binding error.
-   Verify Vercel deployment only after local checks pass.
-   Document operational steps for adding a tenant and generating a new
    website.

------------------------------------------------------------------------

## 13. Codex continuation prompt

Use the following prompt in Codex from the project repository. It limits
the next slice to approving/configuring ACF contracts and completing the
CMS data adapter; it does not authorize WordPress changes until approved.

``` text
We are continuing the AI Website Builder project. First read:
- plan-project.md
- docs/proposed-acf-section-data-contract.md

Project context:
- WordPress is the central headless CMS; Next.js serves the tenant routes.
- All ten Section Type choices are configured in ACF.
- Only Hero currently has type-specific ACF fields, and every current field is optional.
- `hero_image` has no conditional logic; the other Hero-specific fields depend on `section_type == hero`.
- Section 32 is a draft Hero owned by Page 24 with order 0; Section 53 must also remain draft.
- Read the ACF contract for exact exported settings and the verified live GraphQL response shapes.

CURRENT TASK: review/approve a small first-release set of non-Hero ACF contracts. Do not change WordPress until I approve.

1. Read the project plan and ACF contract.
2. Preserve the mappings:
   secondary_button_text -> heroSecondaryButtonText
   secondary_button_url -> heroSecondaryButtonUrl
3. Identify decisions needed to approve contracts for selected non-Hero section types.
4. Treat `sectionType`, `heroAlignment`, and `heroVariant` as list-shaped GraphQL fields and `heroImage` as a media connection, as verified in the contract.
5. Do not change ACF, WordPress content, GraphQL settings, TypeScript, queries, React components, routes, preview behavior, or environment files until implementation is approved.
6. Do not publish Section 32 or Section 53. Do not commit, push, or deploy.

Return the proposed ACF changes, dependencies, and verification steps. Wait for approval before changing WordPress.
```

## 14. Definition of done

The initial platform foundation is considered ready for a first usable
multi-tenant release when:

-   Tenant and page routing are stable.
-   ACF contracts are explicit and match the live WordPress
    configuration.
-   The required section types have verified GraphQL data and working
    renderers.
-   Tenant theme and layout configuration are applied consistently.
-   Draft preview is protected by actual authorization, not merely by
    server-only code.
-   Publishing and cache refresh behavior are verified.
-   Automated or repeatable checks cover routing, data shape, rendering,
    and responsive behavior.
