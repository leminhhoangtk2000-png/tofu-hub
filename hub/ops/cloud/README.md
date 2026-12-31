# Tofu Hub on Netlify Free

Use a dedicated Free team and site. Keep the site ID across releases. Do not enable paid add-ons, automatic top-ups or an external worker. This target serves the pre-rendered Town and admin pages, their Next assets and one server-side Netlify Function. The Function uses a site-wide Netlify Blobs store with strong reads, conditional writes and separate image objects. Use a dedicated site for QA because deploy previews of a site can use the same store. No local database, sessions, uploaded images or Discord bot credentials are copied. Sample events are generated only on first use.

## Build on the shared Mac

1. In a private staging directory outside the repo, install netlify-cli@27.33.0, @netlify/blobs@11.1.15 and esbuild@0.28.2 with npm. Create sibling app and runtime directories. Copy the Hub features, pages, public, ops, style.css, next.config.mjs, tsconfig.json, next-env.d.ts and package manifests to app. Use npm ci there or a matching local node_modules copy.
2. In runtime install sharp@0.35.6 with npm install --os=linux --cpu=x64 --libc=glibc. This is the function dependency. Use the host-native version in app.
3. In app set `NEXT_PUBLIC_DISCORD_INVITE=https://discord.gg/jcx4StbtNR` for the verified Tofu welcome channel, then run the queued Next build and then node ops/cloud/package.mjs through the build queue. Start with a clean runtime/public on each build. Run node --test ops/cloud/persistence.test.mjs to check conflicting writes. Only runtime/public is public. Keep server.cjs, login tickets, tokens, .env and the owner key outside it.
4. Copy runtime into a separate directory outside the tooling project, retaining Linux node_modules. Deploy from this standalone copy so Netlify does not bundle the parent CLI dependencies. Use Netlify CLI to link that copy to the selected Free site. Set HUB_PUBLIC_URL to the canonical HTTPS origin without a trailing slash and HUB_DEMO_OWNER_KEY to a random server-only value using the site's environment settings. Do not set DATABASE_URL. Run netlify deploy --no-build --prod from that standalone directory. Set project visibility to Public for this demo site only. The public Discord client ID is compiled into the function. The login flow uses PKCE.
5. Check /, /admin, /api/hub and the two cookies on /api/hub?discord=start. Register the exact origin plus /api/discord in Discord OAuth2. Verify authorization, profile persistence after reload and logout before retiring the previous endpoint. Do not reuse a temporary tunnel redirect once released.

Free credits have a hard limit. Monitor usage in Netlify. Exceeding the limit can pause access. Netlify Functions request limits also apply to base64 uploads. A concurrent write conflict asks the user to retry. The demo is for small group testing.


## Published navigation check

Run `~/.local/share/prosio/heavy run "Codex app: Tofu published navigation" -- node qa/netlify-navigation.mjs` from hub after publishing. Enter all five buildings from Town, then check the Town News CTA with a mouse and mobile touch. Opening a room by URL alone skips the transition that needs verification. For the Netlify badge and travel menu, also run `qa/netlify-corner.mjs` via the same queue. Recheck the invite against Tofu’s Space when changing the build environment. Keep the server-only Discord bot credentials out of the demo.
