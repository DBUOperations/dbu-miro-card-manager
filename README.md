# DBU Card Manager V1.1 (clean release)

Independent static Miro Web SDK 2.0 app. 10 level slots, 21 current award entries, maximum 4 awards per avatar, manual operation only. Reset, Repair, Layers, group and frame handling, and SDK credit estimates remain unchanged. Original award artwork is retained pending replacement.

## Design
White/Off White panel, Oxford Blue #002949, Pollen Yellow #FEF400, inactive slots #214A6A, Funnel Sans (Google Fonts with fallback). Original SVG avatar images are not modified.

## Deploy independently
1. Create a new repository `dbu-miro-card-manager`. Upload the contents of this directory into its root (including assets/). Do not upload over the original repository.
2. GitHub Pages: Settings > Pages > Deploy from a branch > main > /(root). If using a private repository, confirm your GitHub plan allows Pages, or deploy to a separate static Vercel project with public access. No build or environment variables are required.
3. Copy the deployed HTTPS URL, including the repository path and trailing slash if using GitHub Pages. The app entry point is `index.html`, not `panel.html`.
4. Create a NEW app from the existing Miro Developer team. Set App URL to the deployed entry URL; enable `boards:read` and `boards:write`. No OAuth redirect URI or token is required by this Web SDK-only app.
5. Install and authorize on the target DBU team. Test with fresh DBU avatars on a separate board. Other users may need to authorize/run the app; team settings and permissions apply.

## Maintenance
Current award definitions are in `awards.js` and all referenced PNGs in `assets/awards/`. Preserve award IDs after deployment if replacing artwork for the same award. Old OWG item metadata is app-specific and will not migrate to the new app; do not run the new manager on old prepared OWG groups.

`npm test` runs the simulated SDK regression suite (Node 20+). No dependencies are needed. See TEST_RESULTS.md. The original package remains unchanged.
