# WordPress integration files

Copy `mu-plugins/aiwb-section-owner-filter.php` to the WordPress installation's `wp-content/mu-plugins/` directory. Create that directory if it does not exist. Must-use plugins load automatically and do not need activation in wp-admin.

The code expects the ACF JSON field keys shown in `acf-export-2026-12-02.json`:

- Page owner: `field_6b0c56bf8bedb`
- Page Sections: `field_6b1000000002`
- Post owner: `field_6b1000000003`
- Post Sections: `field_6b1000000004`
- Section owner: `section_owner`

The selector uses the selected Website's owned Pages to identify eligible Sections, because the existing Section Configuration links each Section to a Page. It also validates selections on save. After importing the ACF JSON and installing this file, verify the selector in the WordPress editor before relying on it.

## Next.js draft Page preview

Copy `mu-plugins/aiwb-next-draft-preview.php` into the same directory to replace the native Preview URL for draft Pages with a signed Next.js preview URL. The plugin does not change Page content or publish status.

Configure these values outside the repository:

- In Next.js/Vercel, set `WP_PREVIEW_SECRET` to a long random secret and use the existing `WP_API_URL`, `WP_GRAPHQL_USERNAME`, and `WP_GRAPHQL_APP_PASSWORD` for authenticated WPGraphQL reads.
- In WordPress `wp-config.php`, define `AIWB_PREVIEW_SECRET` to the same secret and `AIWB_NEXT_PREVIEW_URL` to the Next.js base URL, for example `https://your-app.vercel.app/`.

The WordPress filter signs only the Page database ID and a five-minute expiry. Next.js validates the signature, fetches the record as a draft, enables its Draft Mode cookie, then redirects to a clean `/preview/{pageId}` URL. That route checks the cookie again, resolves the Page's Website Owner, and fetches its published/draft Sections server-side. It is marked `noindex`; unauthorized browsers cannot load a draft by changing the preview URL.

After installing the plugin and setting both secrets, verify the Preview button for a draft Page, a wrong signature, an expired signature, and the ordinary public route. The plugin has not been installed on WordPress and no deployment secrets have been changed by this repository task.
