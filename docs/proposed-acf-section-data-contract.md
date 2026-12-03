# ACF Section Data Contract

This document separates configuration verified in the ACF JSON export from verified application/schema observations, future proposals, and remaining unknowns. The inspected export is `acf-export-2026-12-02.json`.

## Evidence labels

- **VERIFIED — ACF JSON:** directly present in the exported field-group definition. This describes exported configuration, not a fresh read of the live WordPress admin.
- **VERIFIED — live WPGraphQL:** confirmed by read-only schema introspection and authenticated sample queries during this execution.
- **VERIFIED — OneMCP:** confirmed by read-only inspections of Sections 32 and 53 during this execution.
- **PROPOSED:** a possible contract for future section types; it is not configured in WordPress.
- **UNKNOWN:** not established by the JSON or available recorded schema/data evidence.

## Current integration and schema check — 2026-12-02

**VERIFIED — OneMCP plugin inventory:** WPGraphQL `2.29.0`, WPGraphQL for ACF `3.3.0`, and Advanced Custom Fields `6.8.12` are active. The installed ACF plugin is the standard `advanced-custom-fields/acf.php` plugin; no ACF PRO plugin was returned by the inventory.

**VERIFIED — authenticated, read-only WPGraphQL introspection:** HTTP `200`. `SectionConfiguration` currently exposes only `fieldGroupName`, the three common Section fields, and the ten existing Hero fields. `WebsiteConfiguration` exposes its five configured Website fields plus `fieldGroupName`. None of the proposed Services, CTA, or Footer fields is in the current schema. No live repeater field exists in either configuration type, so generated repeater object names and exact nested GraphQL types cannot be verified yet.

| Existing field shape | Live GraphQL return type |
|---|---|
| `sectionType`, `heroAlignment`, `heroVariant` (each ACF single Select) | `[String]` |
| Existing Hero text fields | `String` |
| `heroImage` | `AcfMediaItemConnectionEdge` |
| `sectionOwner` | `AcfContentNodeConnectionEdge` |
| `sectionOrder` | `Float` |
| Website `layout` (single Select) | `[String]` |

**VERIFIED — menu schema:** `Menu.menuItems` returns `MenuToMenuItemConnection`. `MenuItem` exposes `label: String`, `url: String`, `target: String`, `order: Int`, and `parentDatabaseId: Int`, allowing existing WordPress menu hierarchy to drive footer links without copying link rows into ACF.

**VERIFIED — plugin capability, not current schema:** WPGraphQL for ACF documents Repeater support for ACF PRO. Repeater is a PRO field type; the currently inventoried standard ACF installation does not establish that it can create those fields. Keep repeater proposals blocked until ACF PRO is installed/confirmed. Even after that, verify the generated nested types in the live schema before adding selections to `lib/wordpress.ts`. See [WPGraphQL for ACF field types](https://www.wpgraphql.com/docs/acf/field-types), [Repeater field documentation](https://www.wpgraphql.com/docs/acf/field-types/repeater), and [ACF PRO feature comparison](https://www.advancedcustomfields.com/pro/).

### Services item model compatible with the installed ACF edition

**VERIFIED — plugin inventory:** the active plugin is standard Advanced Custom Fields `6.8.12`; no ACF PRO plugin is listed. Repeater cannot be assumed available.

**VERIFIED — official capability:** ACF Group is available in ACF Free and WPGraphQL for ACF maps a Group field to a nested GraphQL object. A Group represents one set of subfields, not a repeatable collection. Sources: [ACF Group field](https://www.advancedcustomfields.com/resources/group/), [WPGraphQL for ACF Group support](https://www.wpgraphql.com/docs/acf/field-types/group).

**PROPOSED — scalable non-PRO model:** register a `service_item` custom post type, expose its ACF fields (`title`, `description`, optional image/icon, link label and URL), and add an ACF Relationship field on a Services Section to select and order its service records. This avoids Repeater and allows an arbitrary number of items. CPT registration, editor permissions, relationship ordering, and the generated WPGraphQL connection shape must be verified before creating fields or adding query selections. The current OneMCP account does not expose CPT/ACF schema administration, so this model is not implemented.

**PROPOSED — simpler bounded alternative:** place a fixed number of ACF Group slots (for example, six service cards) inside the Section Configuration group. Group subfields are supported without PRO and can map to GraphQL nested objects, but the fixed maximum is less maintainable as service counts change. Use only if adding a CPT is outside the MVP scope.

**PROPOSED — ACF PRO option:** use a Repeater if the project chooses to install/license ACF PRO; verify the exact live nested GraphQL type before querying. No ACF license or installation change was made.

| Proposed ACF type | Installed ACF capability | WPGraphQL for ACF capability | Current schema verification |
|---|---|---|---|
| Text, Textarea, Select, Image | Available in installed standard ACF; Text, Select, and Image also occur in the export | Supported field types | Existing equivalent fields verified; proposed fields absent |
| URL, Email | Available in standard ACF | Supported field types | No fields of these types in the current groups; expect scalar `String`, then verify after adding |
| Repeater | ACF PRO feature; not provided by the inventoried standard ACF plugin | Supported when ACF PRO supplies it | No repeater field in current exports/schema; unavailable for immediate Services implementation |
| Nested Repeater | ACF PRO feature | Plugin supports repeater fields; exact nested output shape must be confirmed after configuration | Not present; nested schema **UNKNOWN** |
| WordPress Menu | Classic menu records are available through OneMCP; block Navigation uses separate `wp_navigation` records | `Menu` and `MenuItem` are live schema types in the recorded introspection | OneMCP currently lists classic Website B menu ID 3 (two custom links); no Website A classic menu. Native `wp_navigation` GraphQL type/connection is not verified. |

**VERIFIED — latest OneMCP read:** Website 11 and Website 23 metadata each contains only `website_domain`, `primary_color`, `background_color`, `font_family`, and `layout`; neither contains a selected navigation field. Classic menu ID 3 is named `Website B`, slug `website-b`, with Home (`/nz`) and Services (`/nz/services`) links. OneMCP lists no classic Website A menu.

## Section Configuration field group

**VERIFIED — ACF JSON:**

| Property | Exported value |
|---|---|
| Field group | Section Configuration |
| ACF group key | `group_6b0cd521a826e` |
| Active | `true` |
| Location | Post Type is `section` |
| GraphQL exposure | Enabled (`show_in_graphql: 1`) |
| GraphQL field name | `sectionConfiguration` |
| GraphQL type mapping | `Section` (mapping from location rules enabled) |
| REST exposure | Disabled (`show_in_rest: 0`) |

The group contains 13 fields: three common fields and ten Hero-specific fields. Every field has `required: 0`.

## Verified common fields

| Label | ACF name | ACF key | Type | Required | Default | Choices / return format / multiple | Conditional logic | GraphQL |
|---|---|---|---|---:|---|---|---|---|
| Section Owner | `section_owner` | `field_6b0cd52d46ae0` | `post_object` | No | No `default_value` key in export | `post_type: [page]`; empty `post_status` and `taxonomy`; `return_format: object`; `multiple: 0`; `allow_null: 0`; `ui: 1`; `bidirectional: 0`; `graphql_connection_type: one_to_one` | None (`0`) | Exposed as `sectionOwner` |
| Section Type | `section_type` | `field_6b0cd59346ae1` | `select` | No | `hero` | Choices below; `return_format: value`; `multiple: 0`; `allow_null: 0` | None (`0`) | Exposed as `sectionType`; `graphql_non_null: 0` |
| Section Order | `section_order` | `field_6b0cd61f46ae2` | `number` | No | `0` | `min`, `max`, and `step` are empty; no select/return/multiple settings apply | None (`0`) | Exposed as `sectionOrder`; `graphql_non_null: 0` |

**Section Type choices — VERIFIED — ACF JSON:**

| Stored value | Label |
|---|---|
| `hero` | Hero |
| `features` | Features |
| `about` | About |
| `services` | Services |
| `testimonials` | Testimonials |
| `pricing` | Pricing |
| `faq` | FAQ |
| `cta` | Call to Action |
| `contact` | Contact |
| `footer` | Footer |

Thus all ten planned Section Type choices are configured in this Select field. This does not mean all ten types have type-specific fields or renderers.

## Verified Hero-specific fields

Every row below has GraphQL exposure enabled (`show_in_graphql: 1`) and `required: 0`. Unless specified otherwise, no `graphql_non_null` setting is `1` in the export.

| Label | ACF name | ACF key | Type | Default | Choices / return format / multiple | Conditional logic | GraphQL field |
|---|---|---|---|---|---|---|---|
| Hero Eyebrow | `hero_eyebrow` | `field_6b0eeae086fa5` | `text` | Empty string | N/A | `section_type == hero` | `heroEyebrow` |
| Hero Heading | `hero_heading` | `field_6b0eeba286fa6` | `text` | Empty string | N/A | `section_type == hero` | `heroHeading` |
| Hero Description | `hero_description` | `field_6b0eebba86fa7` | `textarea` | Empty string | `new_lines` is empty | `section_type == hero` | `heroDescription` |
| Hero Image | `hero_image` | `field_6b0eebd686fa8` | `image` | No `default_value` key in export | `return_format: array`; `preview_size: medium`; library `all` | **None (`0`)** | `heroImage` |
| Primary Button Text | `hero_primary_button_text` | `field_6b0eebf286fa9` | `text` | Empty string | N/A | `section_type == hero` | `heroPrimaryButtonText` |
| Primary Button URL | `hero_primary_button_url` | `field_6b0eec7f86faa` | `text` | Empty string | N/A | `section_type == hero` | `heroPrimaryButtonUrl` |
| Secondary Button Text | `secondary_button_text` | `field_6b0eed3b86fab` | `text` | Empty string | N/A | `section_type == hero` | `heroSecondaryButtonText` |
| Secondary Button URL | `secondary_button_url` | `field_6b0eed5f86fac` | `text` | Empty string | N/A | `section_type == hero` | `heroSecondaryButtonUrl` |
| Hero Alignment | `hero_alignment` | `field_6b0eed7486fad` | `select` | `false` (exported value) | Choices below; `return_format: value`; `multiple: 0`; `allow_null: 0` | `section_type == hero` | `heroAlignment`; `graphql_non_null: 0` |
| Hero Variant | `hero_variant` | `field_6b0eed9786fae` | `select` | `false` (exported value) | Choices below; `return_format: value`; `multiple: 0`; `allow_null: 0` | `section_type == hero` | `heroVariant`; `graphql_non_null: 0` |

**Hero Alignment choices — VERIFIED — ACF JSON:** `left` (Left), `center` (Center), `right` (Right).

**Hero Variant choices — VERIFIED — ACF JSON:** `split` (Split Layout), `centered` (Centered Layout), `image_right` (Image Right), `image_left` (Image Left).

`hero_image` has no conditional logic in the export, unlike the other Hero-specific fields. Do not infer that its presence is required just because its control is always shown.

## Section 32 — recorded read-only result

**VERIFIED — OneMCP read:** database ID `32`; post type `section`; title `Test Hero Section`; status `draft`; slug `test-hero-section`; `section_type=hero`; `section_owner=24`; `section_order=0`. No additional metadata was returned.

**VERIFIED — OneMCP read:** database ID `53`; post type `section`; title `OneMCP Test Section`; status `draft`; `section_type=hero`; `section_owner=24`; `section_order=99`; `hero_heading=OneMCP Integration Test`. These were read-only checks; neither Section was changed or published.

## WPGraphQL and application comparison

The JSON establishes which fields are marked for GraphQL exposure and their configured GraphQL field names. The shapes below are **VERIFIED — live WPGraphQL** through read-only introspection of `SectionConfiguration` and a query for Sections 44 and 32. The query was authenticated server-side; no credentials were displayed.

| Field | ACF JSON configuration | Existing GraphQL query/type observation | Assessment |
|---|---|---|---|
| `sectionType` | Single Select, `multiple: 0`, returns value, ten choices | Live schema type is `[String]`; Sections 44 and 32 returned `['hero']`; `SectionData` uses `string[] \| null` | ACF editor return setting and GraphQL output shape differ by layer; current query/type match live response. |
| `heroAlignment` | Single Select, `multiple: 0`, returns value, three choices | Live schema type is `[String]`; Section 44 returned `['left']`, Section 32 returned null; type uses `string[] \| null` | Current query/type match live response. |
| `heroVariant` | Single Select, `multiple: 0`, returns value, four choices | Live schema type is `[String]`; Section 44 returned `['split']`, Section 32 returned null; type uses `string[] \| null` | Current query/type match live response. Variant rendering remains a separate implementation gap. |
| `heroImage` | Image field; ACF return format `array`; GraphQL exposure name `heroImage` | Live schema type is `AcfMediaItemConnectionEdge`; Section 44 returned a non-null `node`, Section 32 returned null; query selects `node { databaseId, sourceUrl, altText }` | Current query/type match the live media connection. ACF return format and GraphQL connection are separate layers. |
| Secondary CTA text | ACF name `secondary_button_text`; GraphQL name `heroSecondaryButtonText` | Query and type use `heroSecondaryButtonText`; Section 44 returned `Learn More` | Mapping is explicitly preserved and live-verified. |
| Secondary CTA URL | ACF name `secondary_button_url`; GraphQL name `heroSecondaryButtonUrl` | Query and type use `heroSecondaryButtonUrl`; Section 44 returned `/about` | Mapping is explicitly preserved and live-verified. |
| `sectionOwner` | Post Object, only `page`, object return, single, GraphQL one-to-one | Query selects an owner node and Page fields | Compatible in intent; confirm live nullability/edge-node response as needed. |
| `sectionOrder` | Number default `0` | Query selects it; recorded schema is `Float`; TypeScript uses `number \| null` | Compatible at the application type level. |

The existing published-content query remains in `GET_SECTIONS_QUERY`; the authenticated draft query selects only its current preview fields. No query or TypeScript file was changed for this audit.

## Actual, proposed, and unknown section coverage

### Hero — VERIFIED

The ten Hero-specific fields and their exported settings are listed above. The fields other than `hero_image` are conditional on `section_type == hero`; `hero_image` is not conditional. All are optional. Current query/type/renderer support is documented above and in application code. The Hero renderer now implements all four configured layout variants.

### Other nine section types — no configured fields; proposed contracts

**VERIFIED — ACF JSON:** the Section Type choices exist for all nine types, but the export contains no type-specific fields for `features`, `about`, `services`, `testimonials`, `pricing`, `faq`, `cta`, `contact`, or `footer`. Only the common owner/type/order fields apply today.

The tables below are **PROPOSED**, not existing WordPress configuration. Section-owned fields are optional and conditional on their matching `section_type`, with GraphQL exposure enabled and the names shown. Footer is proposed separately at Website level and has no Section Type condition. Repeater fields return lists of subfield objects in the planned contract, but require ACF PRO and live schema verification before application queries or types change.

#### `features` — PROPOSED

| ACF name | GraphQL name | ACF type | Proposed value / notes |
|---|---|---|---|
| `features_eyebrow` | `featuresEyebrow` | Text | Optional short label |
| `features_heading` | `featuresHeading` | Text | Section heading |
| `features_description` | `featuresDescription` | Textarea | Optional introduction |
| `features_variant` | `featuresVariant` | Select | Single value: `grid_three`, `grid_two`, `icon_cards`, `image_supported`; return value |
| `features_items` | `featuresItems` | Repeater | Repeatable feature cards |
| `features_items_title` | `featuresItemsTitle` | Text (subfield) | Card title |
| `features_items_description` | `featuresItemsDescription` | Textarea (subfield) | Card copy |
| `features_items_icon` | `featuresItemsIcon` | Text (subfield) | Optional stable icon name; define allowed names in the app contract before use |
| `features_items_image` | `featuresItemsImage` | Image (subfield) | Optional image; recommended return format `array` to match existing Hero field configuration |
| `features_items_link_text` | `featuresItemsLinkText` | Text (subfield) | Optional link label |
| `features_items_link_url` | `featuresItemsLinkUrl` | URL (subfield) | Optional destination |

#### `about` — PROPOSED

| ACF name | GraphQL name | ACF type | Proposed value / notes |
|---|---|---|---|
| `about_eyebrow` | `aboutEyebrow` | Text | Optional short label |
| `about_heading` | `aboutHeading` | Text | Heading |
| `about_body` | `aboutBody` | WYSIWYG | Rich body content; sanitize/render safely in Next.js |
| `about_variant` | `aboutVariant` | Select | Single value: `split`, `image_left`, `image_right`, `centered`; return value |
| `about_image` | `aboutImage` | Image | Optional image; recommended return format `array` |
| `about_secondary_image` | `aboutSecondaryImage` | Image | Optional secondary image; recommended return format `array` |
| `about_highlights` | `aboutHighlights` | Repeater | Optional statistics/highlights |
| `about_highlights_label` | `aboutHighlightsLabel` | Text (subfield) | Highlight label |
| `about_highlights_value` | `aboutHighlightsValue` | Text (subfield) | Display value; avoids assuming numeric formatting |
| `about_button_text` | `aboutButtonText` | Text | Optional CTA label |
| `about_button_url` | `aboutButtonUrl` | URL | Optional CTA destination |

#### `services` — PROPOSED

This is a `services` Section, distinct from the public Services Page route.

**PROPOSED ownership and location:** add fields to the existing `Section Configuration` field group (`section` post type, GraphQL field group `sectionConfiguration`); use ACF conditional logic referencing the verified Section Type field key `field_6b0cd59346ae1` with `== services`. All fields are optional (`required: 0`) and exposed in GraphQL (`show_in_graphql: 1`). Proposed ACF field keys do not exist yet and must be generated during configuration. The current installed ACF does not provide Repeater; `services_items` requires ACF PRO or a separately approved non-repeater content model.

| ACF name | GraphQL name | ACF type | Proposed GraphQL return | Required / settings |
|---|---|---|---|---|
| `services_eyebrow` | `servicesEyebrow` | Text | `String` expected | Optional; empty default |
| `services_heading` | `servicesHeading` | Text | `String` expected | Optional; empty default |
| `services_description` | `servicesDescription` | Textarea | `String` expected | Optional; `new_lines: ""` |
| `services_variant` | `servicesVariant` | Select | `[String]` expected from verified Select shape | Optional; single value, `return_format: value`; `cards` (label: Grid), `two_column`, `list`, `featured`; default `cards` |
| `services_items` | `servicesItems` | Repeater | List of generated row objects; exact GraphQL object name **UNKNOWN until configured** | Optional list; requires ACF PRO; rows contain fields below |
| `services_items_service_title` | `serviceTitle` | Text subfield | `String` expected | Required per row |
| `services_items_service_description` | `serviceDescription` | Textarea subfield | `String` expected | Optional; `new_lines: ""` |
| `services_items_service_icon` | `serviceIcon` | Text subfield | `String` expected | Optional stable icon identifier, not arbitrary component name |
| `services_items_service_image` | `serviceImage` | Image subfield | Expected media edge; exact nested type **UNKNOWN** | Optional; `return_format: array`; verify nested schema before querying |
| `services_items_link_label` | `linkLabel` | Text subfield | `String` expected | Optional; create a link only when label and URL are both present |
| `services_items_link_url` | `linkUrl` | URL subfield | `String` expected | Optional |
| `services_button_text` | `servicesButtonText` | Text | `String` expected | Optional section CTA label |
| `services_button_url` | `servicesButtonUrl` | URL | `String` expected | Optional section CTA URL |

The component already accepts `cards`, `two_column`, `list`, and `featured`. Store `cards` while labeling the choice **Grid** in ACF; this represents the requested grid/list/featured modes without introducing an unhandled variant. `two_column` may remain as an additional supported choice.

#### `testimonials` — PROPOSED

| ACF name | GraphQL name | ACF type | Proposed value / notes |
|---|---|---|---|
| `testimonials_eyebrow` | `testimonialsEyebrow` | Text | Optional short label |
| `testimonials_heading` | `testimonialsHeading` | Text | Section heading |
| `testimonials_description` | `testimonialsDescription` | Textarea | Optional introduction |
| `testimonials_variant` | `testimonialsVariant` | Select | Single value: `cards`, `featured`, `two_column`; return value |
| `testimonials_items` | `testimonialsItems` | Repeater | Repeatable testimonials |
| `testimonials_items_quote` | `testimonialsItemsQuote` | Textarea | Quote text |
| `testimonials_items_name` | `testimonialsItemsName` | Text | Author name |
| `testimonials_items_role` | `testimonialsItemsRole` | Text | Optional role |
| `testimonials_items_company` | `testimonialsItemsCompany` | Text | Optional company |
| `testimonials_items_image` | `testimonialsItemsImage` | Image (subfield) | Optional author image; recommended return format `array` |
| `testimonials_items_rating` | `testimonialsItemsRating` | Number (subfield) | Optional rating, recommended min 1/max 5; display only when present |

#### `pricing` — PROPOSED

| ACF name | GraphQL name | ACF type | Proposed value / notes |
|---|---|---|---|
| `pricing_eyebrow` | `pricingEyebrow` | Text | Optional short label |
| `pricing_heading` | `pricingHeading` | Text | Section heading |
| `pricing_description` | `pricingDescription` | Textarea | Optional introduction |
| `pricing_plans` | `pricingPlans` | Repeater | Repeatable plans |
| `pricing_plans_name` | `pricingPlansName` | Text (subfield) | Plan name |
| `pricing_plans_price` | `pricingPlansPrice` | Text (subfield) | Display string including currency/format; avoids assuming one currency model |
| `pricing_plans_billing_period` | `pricingPlansBillingPeriod` | Text (subfield) | Optional period label |
| `pricing_plans_description` | `pricingPlansDescription` | Textarea (subfield) | Optional plan copy |
| `pricing_plans_highlighted` | `pricingPlansHighlighted` | True/False (subfield) | Optional visual emphasis; default false |
| `pricing_plans_included_features` | `pricingPlansIncludedFeatures` | Textarea (subfield) | One feature per line; avoid nested repeater until a need is confirmed |
| `pricing_plans_button_text` | `pricingPlansButtonText` | Text (subfield) | Optional CTA label |
| `pricing_plans_button_url` | `pricingPlansButtonUrl` | URL (subfield) | Optional CTA destination |

#### `faq` — PROPOSED

| ACF name | GraphQL name | ACF type | Proposed value / notes |
|---|---|---|---|
| `faq_eyebrow` | `faqEyebrow` | Text | Optional short label |
| `faq_heading` | `faqHeading` | Text | Section heading |
| `faq_description` | `faqDescription` | Textarea | Optional introduction |
| `faq_items` | `faqItems` | Repeater | Repeatable Q&A pairs |
| `faq_items_question` | `faqItemsQuestion` | Text (subfield) | Question |
| `faq_items_answer` | `faqItemsAnswer` | Textarea (subfield) | Answer; plain text keeps rendering predictable |

#### `cta` — PROPOSED

**PROPOSED ownership and location:** add fields to existing `Section Configuration` on `section`; conditional logic references existing field key `field_6b0cd59346ae1` with `== cta`. Fields remain optional and GraphQL-exposed. Proposed ACF field keys do not exist yet and must be generated during configuration.

| ACF name | GraphQL name | ACF type | Proposed GraphQL return | Required / settings |
|---|---|---|---|---|
| `cta_eyebrow` | `ctaEyebrow` | Text | `String` expected | Optional; empty default |
| `cta_heading` | `ctaHeading` | Text | `String` expected | Optional; empty default |
| `cta_description` | `ctaDescription` | Textarea | `String` expected | Optional; `new_lines: ""` |
| `cta_primary_button_text` | `ctaPrimaryButtonText` | Text | `String` expected | Optional; show action only when text and URL both exist |
| `cta_primary_button_url` | `ctaPrimaryButtonUrl` | URL | `String` expected | Optional |
| `cta_secondary_button_text` | `ctaSecondaryButtonText` | Text | `String` expected | Optional; show action only when text and URL both exist |
| `cta_secondary_button_url` | `ctaSecondaryButtonUrl` | URL | `String` expected | Optional |
| `cta_background_image` | `ctaBackgroundImage` | Image | Expected `AcfMediaItemConnectionEdge`; exact nested type **UNKNOWN** | Optional; `return_format: array`; verify nested schema before querying |
| `cta_variant` | `ctaVariant` | Select | `[String]` expected from verified Select shape | Optional; single value, return value; `centered`, `split`, `banner`; default `centered` |

#### `contact` — PROPOSED

| ACF name | GraphQL name | ACF type | Proposed value / notes |
|---|---|---|---|
| `contact_eyebrow` | `contactEyebrow` | Text | Optional short label |
| `contact_heading` | `contactHeading` | Text | Section heading |
| `contact_description` | `contactDescription` | Textarea | Optional introduction |
| `contact_email` | `contactEmail` | Email | Optional email address |
| `contact_phone` | `contactPhone` | Text | Optional phone display value |
| `contact_address` | `contactAddress` | Textarea | Optional postal address |
| `contact_items` | `contactItems` | Repeater | Optional labeled contact details |
| `contact_items_label` | `contactItemsLabel` | Text (subfield) | Detail label |
| `contact_items_value` | `contactItemsValue` | Text (subfield) | Display value |
| `contact_items_url` | `contactItemsUrl` | URL (subfield) | Optional mailto/tel/other destination |
| `contact_button_text` | `contactButtonText` | Text | Optional CTA label |
| `contact_button_url` | `contactButtonUrl` | URL | Optional CTA destination (for example, an external form) |

No form provider, submission endpoint, or storage behavior is proposed here; the component's current form preview is visibly disabled until a separate integration is approved and implemented.

#### Footer — PROPOSED Website-level configuration

**Ownership recommendation:** configure one shared Footer per Website, not one Footer Section per Page. Add fields below to the existing `Website Configuration` group, whose verified location is `post_type == website` and GraphQL field is `websiteConfiguration`. Render the result once in the tenant shell. Keep the existing `footer` Section Type for compatibility, but do not duplicate new global footer data across Pages.

**Navigation recommendation:** use native WordPress Menus for footer and social links. The live schema exposes menu hierarchy and item label, URL, target, order, and parent fields. Add ACF menu-slug references rather than copying menu items into repeater rows. Top-level items can act as group headings with child links; use a separate menu for social links. The ACF slug fields do not create or guarantee a menu.

**PROPOSED Website Configuration fields in the current local export:** all optional (`required: 0`), `show_in_graphql: 1`, and no Section Type conditional logic. The JSON is a proposed import; these fields are not confirmed in the live WordPress schema until imported and introspected.

| ACF name | GraphQL name | ACF type | GraphQL return | Settings |
|---|---|---|---|---|
| `footer_variant` | `footerVariant` | Select | `[String]` expected | Single value; `contact_form`, `multi_column`, `compact`, `cta`; default `contact_form` |
| `footer_logo` | `footerLogo` | Image | Image connection, following verified `navigationLogo` shape | Array return format; optional |
| `footer_brand_name` | `footerBrandName` | Text | `String` expected | Optional; falls back to Website title |
| `footer_contact_heading` | `footerContactHeading` | Text | `String` expected | Optional; default “Get in Touch” |
| `footer_contact_email` | `footerContactEmail` | Email | `String` expected | Optional |
| `footer_contact_phone` | `footerContactPhone` | Text | `String` expected | Optional; preserves display formatting |
| `footer_contact_address` | `footerContactAddress` | Textarea | `String` expected | Optional; plain text |
| `footer_social_links_text` | `footerSocialLinksText` | Textarea | `String` expected | Optional; one `Label | URL` per line; replaces repeater pending ACF PRO verification |
| `footer_form_heading` | `footerFormHeading` | Text | `String` expected | Optional; defaults in frontend |
| `footer_form_submit_label` | `footerFormSubmitLabel` | Text | `String` expected | Optional; defaults in frontend |
| `footer_copyright` | `footerCopyright` | Text | `String` expected | Optional |
| `footer_privacy_label` | `footerPrivacyLabel` | Text | `String` expected | Optional |
| `footer_privacy_url` | `footerPrivacyUrl` | URL | `String` expected | Optional; rendered only with a safe URL |
| `footer_terms_label` | `footerTermsLabel` | Text | `String` expected | Optional |
| `footer_terms_url` | `footerTermsUrl` | URL | `String` expected | Optional; rendered only with a safe URL |
| `footer_cta_heading` | `footerCtaHeading` | Text | `String` expected | Optional; used by `cta` variant |
| `footer_cta_description` | `footerCtaDescription` | Textarea | `String` expected | Optional; plain text |
| `footer_cta_button_text` | `footerCtaButtonText` | Text | `String` expected | Optional; action requires both text and URL |
| `footer_cta_button_url` | `footerCtaButtonUrl` | URL | `String` expected | Optional; used by `cta` variant |

**Alternative only if menu grouping is insufficient — PROPOSED, ACF PRO required:** an ACF repeater `footer_navigation_groups` (`footerNavigationGroups`) with `group_title` (`groupTitle`) and nested repeater `navigation_links` (`navigationLinks`), containing `link_label` (`linkLabel`) and `link_url` (`linkUrl`). Expected shape: a list of generated group objects, each with a list of generated link objects. Exact object names and nested repeater output are **UNKNOWN until configured and introspected**. Do not use this alongside equivalent WP Menu references without a documented need. A `footer_social_links` repeater is another ACF PRO-dependent fallback only if native menus are insufficient.

| ACF name | GraphQL name | ACF type | Proposed GraphQL return | Required / settings |
|---|---|---|---|---|
| `footer_navigation_groups` | `footerNavigationGroups` | Repeater | List of generated group objects; exact type **UNKNOWN** | Optional; requires ACF PRO |
| `group_title` (subfield) | `groupTitle` | Text | `String` expected | Optional |
| `navigation_links` (subfield) | `navigationLinks` | Nested Repeater | List of generated link objects; exact type **UNKNOWN** | Optional; requires ACF PRO; nested support not live-verified |
| `link_label` (nested subfield) | `linkLabel` | Text | `String` expected | Required for each rendered link |
| `link_url` (nested subfield) | `linkUrl` | URL | `String` expected | Required for each rendered link |
| `footer_social_links` | `footerSocialLinks` | Repeater | List of generated link objects; exact type **UNKNOWN** | Optional; requires ACF PRO |
| `social_label` (subfield) | `socialLabel` | Text | `String` expected | Required for each rendered link |
| `social_url` (subfield) | `socialUrl` | URL | `String` expected | Required for each rendered link |

**VERIFIED menu query shape for implementation planning (no ACF fields involved):**

```graphql
query FooterMenu($slug: String!) {
  menus(first: 1, where: { slug: $slug }) {
    nodes {
      slug
      menuItems(first: 100) {
        nodes { databaseId label url target order parentDatabaseId }
      }
    }
  }
}
```

This selection matches the live schema and existing navigation query. It does not imply that a Footer menu currently exists or that proposed `footerMenuSlug` fields are already queryable.

**VERIFIED — OneMCP menu inventory:** `list_menus` returned an empty `items` array during this audit. Therefore, native menus are a compatible and non-duplicative data model, but footer and social links cannot render from WordPress until the corresponding menus are created and populated.

**Implementation update — PROPOSED until imported:** the local `acf-export-2026-12-02.json` now adds Website-level footer fields to the existing `Website Configuration` group for the contact-form footer design. The fields are optional and GraphQL-exposed. `footer_social_links_text` is a textarea with one `Label | URL` entry per line because the installed ACF setup has not verified Repeater support. The footer form is presentation-only: its controls remain disabled until a form provider and submission endpoint are configured.

The Next.js integration queries these fields separately from the existing tenant query. Until the updated JSON is imported and the field names appear in the live WPGraphQL schema, the optional request safely returns no footer and the previous page rendering continues. The implementation does not claim that the fields have been imported or live-verified.

### Proposed TypeScript contracts — documentation only

The current `SectionData` and `WebsiteData` types in `lib/types.ts` are **VERIFIED application response types** for fields selected by `GET_SECTIONS_QUERY` and `GET_WEBSITES_QUERY` in `lib/wordpress.ts`. The Section query selects common fields plus Hero fields; the Website query selects the existing theme fields. No Services/CTA ACF fields or Footer Website fields are selected today. `SectionViewContent` in `components/sections/section-types.ts` is a presentation shape, not evidence that the matching ACF fields or GraphQL fields exist.

The following are **PROPOSED raw GraphQL and normalized component contracts**. Do not add them to application queries or types until ACF is configured and the live schema confirms them. The repeater row object name is unknown until the field is registered. Scalar and image shapes labeled expected are based on the currently verified equivalents.

```ts
type ACFImageEdge = {
  node: {
    databaseId: number;
    sourceUrl: string | null;
    altText: string | null;
  } | null;
} | null;

interface ServicesSectionGraphQLData {
  servicesEyebrow: string | null;
  servicesHeading: string | null;
  servicesDescription: string | null;
  servicesVariant: readonly string[] | null;
  servicesItems: readonly {
    serviceTitle: string | null;
    serviceDescription: string | null;
    serviceIcon: string | null;
    serviceImage: ACFImageEdge;
    linkLabel: string | null;
    linkUrl: string | null;
  }[] | null;
  servicesButtonText: string | null;
  servicesButtonUrl: string | null;
}

interface ServicesSectionContent {
  type: "services";
  eyebrow: string | null;
  heading: string | null;
  description: string | null;
  variant: "cards" | "two_column" | "list" | "featured";
  items: readonly {
    title: string;
    description: string | null;
    icon: string | null;
    image: { src: string; alt: string } | null;
    link: { label: string; href: string } | null;
  }[];
  action: { label: string; href: string } | null;
}

interface CTASectionGraphQLData {
  ctaEyebrow: string | null;
  ctaHeading: string | null;
  ctaDescription: string | null;
  ctaPrimaryButtonText: string | null;
  ctaPrimaryButtonUrl: string | null;
  ctaSecondaryButtonText: string | null;
  ctaSecondaryButtonUrl: string | null;
  ctaBackgroundImage: ACFImageEdge;
  ctaVariant: readonly string[] | null;
}

interface CTASectionContent {
  type: "cta";
  eyebrow: string | null;
  heading: string | null;
  description: string | null;
  primaryAction: { label: string; href: string } | null;
  secondaryAction: { label: string; href: string } | null;
  backgroundImage: { src: string; alt: string } | null;
  variant: "centered" | "split" | "banner";
}

interface WebsiteFooterGraphQLData {
  footerLogo: ACFImageEdge | null;
  footerBrandName: string | null;
  footerContactHeading: string | null;
  footerContactEmail: string | null;
  footerContactPhone: string | null;
  footerContactAddress: string | null;
  footerSocialLinksText: string | null;
  footerFormHeading: string | null;
  footerFormSubmitLabel: string | null;
  footerCopyright: string | null;
  footerVariant: readonly string[] | null;
  footerPrivacyLabel: string | null;
  footerPrivacyUrl: string | null;
  footerTermsLabel: string | null;
  footerTermsUrl: string | null;
  footerCtaHeading: string | null;
  footerCtaDescription: string | null;
  footerCtaButtonText: string | null;
  footerCtaButtonUrl: string | null;
}

interface WebsiteFooterContent {
  type: "footer";
  brandName: string;
  logo: { src: string; alt: string } | null;
  contactHeading: string | null;
  contactItems: readonly {
    label: string;
    value: string;
    href: string | null;
  }[];
  socialLinks: readonly { label: string; href: string }[];
  copyright: string | null;
  formHeading: string | null;
  formSubmitLabel: string | null;
  legalLinks: readonly { label: string; href: string }[];
  ctaHeading: string | null;
  ctaDescription: string | null;
  action: { label: string; href: string } | null;
  variant: "contact_form" | "multi_column" | "compact" | "cta";
}
```

**PROPOSED normalization functions:** these signatures illustrate the adapter boundary; they are documentation only.

```ts
function normalizeServicesVariant(value: readonly string[] | null): ServicesSectionContent["variant"] {
  switch (value?.[0]) {
    case "two_column": return "two_column";
    case "list": return "list";
    case "featured": return "featured";
    case "cards": return "cards";
    default: return "cards";
  }
}

function normalizeCTAVariant(value: readonly string[] | null): CTASectionContent["variant"] {
  switch (value?.[0]) {
    case "split": return "split";
    case "banner": return "banner";
    default: return "centered";
  }
}

function normalizeFooterVariant(value: readonly string[] | null): WebsiteFooterContent["variant"] {
  switch (value?.[0]) {
    case "contact_form": return "contact_form";
    case "compact": return "compact";
    case "cta": return "cta";
    case "multi_column": return "multi_column";
    default: return "contact_form";
  }
}

function toAction(label: string | null, href: string | null): { label: string; href: string } | null {
  const cleanLabel = label?.trim();
  const cleanHref = href?.trim();
  return cleanLabel && cleanHref ? { label: cleanLabel, href: cleanHref } : null;
}

function toImage(edge: ACFImageEdge): { src: string; alt: string } | null {
  const node = edge?.node;
  return node?.sourceUrl ? { src: node.sourceUrl, alt: node.altText ?? "" } : null;
}
```

Footer social links in the current proposal use the line-based `Label | URL` textarea format; the application drops entries whose URL is not safe. Contact email and phone become `mailto:` and `tel:` links, and address is rendered as supplied text. The Website title is the fallback for an unset brand name. Native menu groups remain an optional future extension if the footer requires them.

### Component boundary — PROVISIONAL view props vs VERIFIED WordPress data

**VERIFIED — application:** `lib/types.ts` models only fields selected by the current WPGraphQL queries. `components/sections/section-types.ts` defines a separate provisional presentation contract for all ten components; these view props do not imply that corresponding ACF or GraphQL fields already exist.

**VERIFIED — adapter behavior:** `SectionRenderer` maps only verified Hero fields into Hero view props. For the other nine types it uses the actual WordPress section title as a heading and supplies empty item collections; it does not invent content or add unconfigured GraphQL selections. Components omit empty collections and unavailable optional content. After ACF fields are approved and configured, extend the query/type/adapter boundary using the verified response.

**Known presentation limitations:** React presentation components now exist and are registered for all ten section types. Only Hero has live-configured Section ACF fields. Services and CTA have no configured ACF fields or populated adapter. Website-level Footer fields are present in the updated local JSON export and consumed by a separate optional GraphQL query, but they are not live-verified until the export is imported. The Footer form is a disabled visual preview with no submission behavior. About body text is rendered as escaped text; rich HTML formatting needs a safe, approved renderer before enabling a WYSIWYG field.

## UNKNOWN / follow-up checks

- The live WordPress admin field-group editor was not independently compared with the JSON export; the export is a snapshot. The live WPGraphQL schema was introspected and matches the existing exposed fields recorded here, but this does not prove every admin setting still matches the export.
- The export omits `default_value` for Post Object and Image fields; no default is established. `hero_alignment` and `hero_variant` export `false`, which is recorded literally; their effective UI behavior when no choice is selected is not tested here.
- No repeater, group, or flexible-content fields appear in the current field-group exports or live schema. ACF PRO is not present in the OneMCP plugin inventory, so repeater-based Services content and nested Footer alternatives are blocked unless ACF PRO is added or the content model is redesigned.
- The live GraphQL schema does not yet contain Services, CTA, or Website Footer fields. All expected return types for those proposed fields must be verified after configuration. In particular, generated repeater type names and nested repeater behavior remain unknown.
- Classic WordPress Menu types and menu-item hierarchy are present in the recorded schema. The latest OneMCP read found only the Website B classic menu (ID 3); it does not establish a per-Website ACF selection. Native block Navigation still is not exposed in the recorded WPGraphQL schema.
- The Section Type Select choices alone do not establish a data contract. The application now has provisional presentation components for all nine non-Hero types, but usable CMS rendering still depends on approved ACF fields, verified GraphQL selections, and an adapter.

## Implementation dependencies (not authorization to implement)

1. Review/approve the Services and CTA contracts and confirm whether ACF PRO will be installed. If not, choose an alternative repeatable Services content model before implementation.
2. Confirm Website-level ownership for Footer, then decide whether native WP Menus are sufficient; use the nested ACF repeater alternative only for a concrete need and only after confirming ACF PRO.
3. Preserve current Hero GraphQL names, including the secondary CTA mapping, unless a separately approved migration changes them.
4. Only after approval, configure new ACF fields; then introspect the live schema and verify representative content before adding GraphQL selections, response types, adapters, and rendering.

This task updated documentation only. No WordPress configuration/content, GraphQL query, TypeScript, React component, route, environment file, or preview implementation was changed.
