# Deployment

## Local preview

Use Node.js 22 or later. Run `npm ci`, then `npm run dev`. The first run prepares responsive images. For a production preview, run `npm run build` followed by `npm run preview`.

## Content editing

For a local editing session, run `npm run dev` and `npm run cms` in separate terminals, then open `/admin`. Changes made through the local editor are written to the content files. Restart the development server if newly added content does not appear.

## Hosting

1. Put the project in the client’s GitHub repository and update the repository name and branch in `public/admin/config.yml`.
2. Connect the repository to Netlify. The included `netlify.toml` uses `npm run build` and publishes `dist`.
3. Set the site’s public URL in Site settings. Netlify’s deployment URL is also used when supplied by the host. Configure the custom domain in the hosting dashboard.
4. Enable the host’s GitHub publishing connection and invite the editors to the repository with write access. The administrator should confirm a live CMS edit and rebuild on the client’s account.
5. Enter the confirmed WhatsApp number and approved prices. Replace draft policies and review the visualisations and product groups with the client.

Each content change committed through the editor triggers a new deployment. Review the deployment log if the build fails. The site remains usable for enquiries while prices are awaiting confirmation.

## Verification

Run `npm test` and `npm run build`. The build checks required product content and creates individual HTML pages, a sitemap and robots file. Use `npm run preview` to review the production output on desktop and mobile. Check the client’s live editor and WhatsApp handoff after deployment. The order is only confirmed when The Rug House replies.
