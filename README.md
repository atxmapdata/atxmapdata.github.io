# Africa in Austin

A static, nontransactional concept store for the partner discussion, published from the root of main at https://atxmapdata.github.io/. The proposed custom domain is unconfigured.

## Run locally

Serve this directory with any HTTP static server and open its root. ES modules require HTTP. All routes use URL fragments for GitHub Pages deep links.

## Update the demonstration

- Edit `catalog.js` for the brand configuration, products, display prices, proposed sources, specifications, bundle components and image paths.
- The original illustrative photography is in `assets/images/`. Local font licenses are in `assets/fonts/`.
- `home.js` and `pages.js` contain the storefront and partner-facing copy. Inquiry fields live in `contact.js`.
- The bag stores only product IDs and quantities in local storage. Forms preview requests in memory. Copy and download are local browser actions. There is no checkout or submission endpoint.

Before any commercial launch, replace the illustrative specifications, origins, images and prices with verified inventory and supplier information. Confirm component-level ingredients and allergens, commercial terms, customer contact details, policies and appropriate commerce hosting. The existing civic database scripts are historical and excluded from the Pages build.