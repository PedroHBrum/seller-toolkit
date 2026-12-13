# Seller Toolkit

Free, browser-based calculators and guides for Etsy and print-on-demand sellers. Plain static HTML, CSS and JavaScript: no build step, no backend.

## Structure

| File | What it does |
| --- | --- |
| `rates.js` | The only place with Etsy fee rates, the "last updated" date and the official-fees link |
| `calc.js` | Shared fee math used by the calculator and the Offsite Ads simulator |
| `app.js` | Home page calculator (reads inputs, renders results) |
| `site.js` | Mobile menu and the fee date / official link shown in footers and guides |
| `style.css` | One stylesheet for every page |
| `tests/calc.test.js` | Checks the math against the examples published in the guides |
| `index.html`, `tools/`, `guides/`, `pages/` | The pages |

## Updating fees (first day of every month)

1. Compare each rate in `rates.js` with Etsy's official fees page.
2. Change any rate that differs. Fee labels on the calculator come from this file, so nothing else needs editing.
3. Update `lastUpdated` **only after** you actually compared the rates. The date is shown on every page.
4. If a rate changed, also check the numbers written by hand in the guides (worked examples in `guides/etsy-fees-explained.html` and `guides/how-to-price-etsy-products.html`) and rerun the tests.

## Tests

```
node tests/calc.test.js
```

If you change a rate, the guide examples in the tests will fail on purpose. Update the guide text and the expected values together.

## Address and Google Search Console

The site lives at `https://seller-toolkit-app.pages.dev`. Keep the `google-site-verification` meta tag in the `<head>` of `index.html`: Search Console uses it to confirm you own the site, and removing it can drop the verification.

If you later move to your own domain, replace the address everywhere (pages, canonical tags, og:url, sitemap, robots):

```
grep -rl "seller-toolkit-app.pages.dev" --include=*.html --include=*.xml --include=*.txt . | xargs sed -i 's#seller-toolkit-app.pages.dev#YOURDOMAIN.com#g'
```

Then submit `https://YOURDOMAIN.com/sitemap.xml` in Google Search Console and, in Brevo's emails, update the three links that point to the site.

## Notes

- `.assetsignore` keeps this README and the tests out of the published files, if your Cloudflare setup uses it.
- Canonical tags and the sitemap use addresses without `.html` (for example `/guides/etsy-fees-explained`). Cloudflare Pages opens those, and normally redirects the `.html` versions to them.
