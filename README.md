# Simana Tea

Use Node.js 22 or newer. Run `npm ci` and `npm run dev`, then visit http://localhost:3000. For a production server, run `npm run build` and `npm start`.

## Admin

Open /admin with ADMIN_PASSWORD from the private .env.local file. Set a new random password in the hosting environment before launch. Changing this value invalidates existing sessions. Without a password, sign-in is disabled.

Choose a section in the sidebar, select a photo, update its alt text and save. Use a wide landscape for the homepage and square photos for teas. Upload JPEG, PNG, WebP or AVIF files under 10 MB combined per save. Restore default image returns to the bundled preview. The homepage headline uses a line break to start italic text. The next two slides share content with Origin and Ritual. Product sections support optional package and brewed cup photos and confirmed product details.

## Hosting and launch

- On Vercel, connect a private Vercel Blob store to supply BLOB_READ_WRITE_TOKEN. Content, uploaded photos and individual enquiries are saved under separate production, preview and development prefixes. Only WebP photos are served through /media. The initial production layout follows the saved homepage order. Local files are not uploaded automatically.
- Without a Blob token, run one Next.js server with a private persistent writable directory. Set DATA_DIR to its absolute path, outside public. The default is ./data. Back it up securely. The site stores content.json, uploaded WebP files and messages.jsonl there. Ephemeral serverless storage will lose edits. Old image URLs remain accessible until files are removed.
- Use HTTPS and set SITE_URL to the public origin without a trailing slash for sitemap.xml. The default is https://simanatea.com. Configure your reverse proxy to overwrite X-Real-IP for the in-memory request limit.
- Read enquiries in /admin?edit=inbox. To also notify the main contact email, set SMTP_HOST, SMTP_PORT (587 or 465), SMTP_USER, SMTP_PASSWORD and SMTP_FROM. Verify delivery with the actual mailbox before going live.
- The supplied logo is original. The other bundled images are AI illustrations. Replace them with approved photos, particularly tea, garden and founder imagery. Review all copy, phone, email addresses and product details with the owner. No payments or order processing are enabled.

## Visual editor

Sign in at /admin/studio. Pick any page in the top bar. Drag a section in the list or directly on the page to change its order. The arrow buttons also work on touchscreens. Click a section to edit its settings. Choose Add to insert text, a photo or a photo with text. New sections belong to the selected page. Built-in content can be shared between pages, including the homepage slides. Use the regular admin for the logo, contact details and inbox.

Preview switches off editing outlines. The phone icon changes the preview width. Publish saves changes across all edited pages together. Edits stay in the open tab until published. Uploaded image files are stored immediately and have public URLs. Reset page layout restores the default section list for that page and removes custom sections from the draft. Undo reverses it. Concurrent edits require a reload before publishing.

### Homepage artwork

The three illustrated panoramas are original AI-generated scenes. In the Tasting table & story editor, use Image for the floating garden, Story Image for the village teapot and Ritual Image for the moonlit leaf. Each has a separate alt text field. Slide two and three still use Origin and Ritual for their words. Uploaded photos automatically use light text over a dark overlay for legibility. Use Preview and choose Our Story to cycle through the three slides.

The homepage opens with a tasting table. The five sample bowls use the tea profiles. Change the Note field in each profile for its short introduction. For the large cup, upload a square overhead image to Cup Image on that tea. The default uses the shared Table Image with illustrative color effects. The comparison notebook uses the collection heading and the descriptions from each tea. Selecting the same tea as the opposite page swaps the pair.
