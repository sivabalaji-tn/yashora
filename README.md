# Yashora Perfumes

A responsive India-focused perfume catalogue and management workspace built with React, TypeScript, Vite, Supabase and Netlify.

## Run locally

1. Install Node.js 20.19+ or 22.12+.
2. Run `npm install` and `npm run dev`.
3. Open the local URL printed by Vite. Open `/admin` directly to sign in to the management workspace.

Without Supabase environment variables, the app runs in **local preview mode**. Catalogue changes, activity and bills are stored in that browser only. The four perfumes, prices and bottle illustrations are editable examples. Local preview mode uses client-side sign-in (`business@yashora.com`) for convenience and is not a substitute for server-side authentication in production — connect Supabase before deploying publicly.

## Connect Supabase

1. Create a Supabase project.
2. In the project's SQL Editor, run `supabase/schema.sql` once. It creates the catalogue tables, image bucket and initial sample data.
3. Create the intended administrator (`business@yashora.com`) in Supabase Authentication → Users. In the SQL Editor, add the administrator membership using the commented snippet at the end of `supabase/schema.sql` (or replace the placeholder UUID below).

   ```sql
   insert into public.admin_users (user_id) values ('YOUR_USER_UUID');
   ```

4. Copy `.env.example` to `.env.local` and fill in the project URL and publishabsle key from the project Connect panel.

   ```
   VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
   ```

5. Restart `npm run dev` and sign in at `/admin`. Verify that a product edit, image upload and homepage announcement appear in a second browser.

## Deploy to Netlify

1. Push the project to your Git repository and import it into Netlify.
2. Netlify reads `netlify.toml` with build command `npm run build`, publish directory `dist` and the SPA route redirect.
3. Add the two `VITE_SUPABASE_*` variables in Netlify's environment settings, using the same Supabase project as above.
4. Deploy. Open the deployed site and check a direct product URL, admin sign-in, image upload and a WhatsApp enquiry link.

The app uses the publishable key in the browser. Do not put a Supabase service-role key or database password in Vite environment variables.

## Admin guide

- **Enquiries** — View customer enquiries submitted from product pages (auto-filled with Product ID and Name), filter by status (`New`, `Contacted`, `Closed`), call customers directly or reply on WhatsApp with a pre-filled message.
- **Products** — Add and edit names, descriptions, prices, sizes, fragrance notes, availability, stock, featured status and bottle photos. Product IDs remain stable after creation.
- **Inventory** — Update bottle counts and view low-stock indicators. Counts are maintained manually.
- **Homepage** — Publish or hide the announcement bar, pick an animation style (`Static`, `Smooth Scroll` marquee with speed control, `Gold Shimmer`, or `Luxury Glow`) with a live preview, and edit business details for bills.
- **Offers** — Choose from eight visual presets, upload an offer image, edit campaign text and choose a destination. An enabled popup appears once per browser session on the homepage.
- **Analytics** — Review product detail views and clicks on product links or WhatsApp enquiries. The dashboard displays up to the latest 5,000 events returned by the project API. API row limits may reduce this number.
- **Billing** — Search and add products, change quantities and prices, choose COD or online payment, and enter a delivery charge for either method. Save a bill or use Print A6 / Save PDF. The filename field sets the suggested document title. The browser print dialog controls the final PDF filename and paper options. Select A6 if the browser overrides the page size. Printing does not deduct stock.

The WhatsApp enquiry link targets +91 80152 38009 and includes the selected product ID, name, size and price. Customers review and send the message in WhatsApp.

## Checks

Run `npm run build` for TypeScript checking and a production build. Use `npm run preview` to preview that build locally.

