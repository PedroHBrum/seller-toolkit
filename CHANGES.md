# Changes in this review (December 8, 2026)

## Bugs fixed
- `tools/offsite-ads.html`: stray quote in the Guides link (`href="../guides/index.html""`), nav missing Tools/Guides and no mobile menu.
- Fee lines and total could differ by a cent on screen (total was summed from unrounded fees). Every fee line is now rounded to cents and the total is their sum.
- Minimum item price could land slightly under the target margin after rounding; it now rounds up and adds cents until the margin is really reached.
- Minimum item price with Offsite Ads and a very high margin target was reported as "Impossible" when a solution exists thanks to the $100 cap.
- Negative profit showed as `$-5.00`; now `-$5.00`.
- Typing in the email box re-ran the calculator on every key; the listeners now cover only the calculator inputs.
- Simulator kept stale numbers when the price fields were emptied.
- `etsy-currency-conversion-fee.html` told sellers to raise their target margin by 2.5%-3%, but the calculator already has a conversion checkbox that does this exactly. The advice now points to the checkbox. It also called the tool "Break-Even Simulator"; renamed to match.
- Sitemap: listed `.html` addresses that redirect, `/guides/` and the home page inconsistently, and left out two guides and the tools page.
- Fee date and official-fees link were hard-coded in several guides (and `#` in some); they now come from `rates.js` everywhere.
- Official link now points to an Etsy help page that appeared in search results (`help.etsy.com/hc/en-us/articles/115014483627`). The previous `etsy.com/legal/fees` address could not be checked from here.

## Improvements
- New `calc.js` shared by the calculator and the simulator (one copy of the fee math) plus `tests/calc.test.js` with 12 checks against the published guide examples.
- One `style.css` for all pages (removed the CSS copied into four pages); consistent nav, footer and mobile menu on every page.
- `how-to-price-etsy-products.html`: added the pricing formula and a worked example with real numbers.
- Calculator labels (6.5%, 3% + $0.25, 2.5%, 15%, 12%) are generated from `rates.js`.
- Email capture: consent sentence under the form, better email validation, Enter key support.
- Privacy Policy: mentions affiliate links in emails. About: contact section and fee-data date.
- SEO and sharing: canonical tags, Open Graph tags, meta descriptions on every page, `WebApplication` structured data on the two calculators, favicon.
- Accessibility: `aria-live` on results, `aria-expanded` on the menu button, focus outlines, `inputmode="decimal"` on number fields.
- "(affiliate link)" shown next to the eRank link in the POD guide.

## Not changed (needs you)
- `lastUpdated` in `rates.js` is still November 27, 2026: only you can confirm the rates against Etsy's page.
- Real Etsy fee rates were not re-verified against Etsy's own page in this review.
- Privacy Policy is a draft, not legal advice.

# Round 2 (December 12, 2026): merge of the changes made by Manus

Manus changed three files in the repository. What was kept and what was fixed:
- Kept: the `google-site-verification` tag in `index.html` (Search Console), the canonical and `og:url` on the home page, and the new sitemap address in `robots.txt`.
- Fixed: Manus's `sitemap.xml` went back to the old list (addresses with `.html`, no tools page, no currency guide, no POD guide). It now has all 11 pages, without `.html`, on the new host.
- Added: `og:url` on every page, and the new host `seller-toolkit-app.pages.dev` in every canonical tag, in the README and in the sitemap.
