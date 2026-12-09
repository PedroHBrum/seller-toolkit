// Single source of truth for Etsy fee rates (US baseline).
// Check the official Etsy fees page on the 1st of every month, then update the
// numbers below AND lastUpdated. Every page reads its dates, links and fee labels
// from this file; the calculator and simulator read the rates from here too.

const ETSY_CONFIG = {
    // Only change this date after you have actually compared the rates below
    // with Etsy's official page.
    lastUpdated: "November 27, 2026",
    officialUrl: "https://help.etsy.com/hc/en-us/articles/115014483627",
    currency: "USD",
    symbol: "$",

    // Standard fees (US)
    listingFee: 0.20,              // $0.20 per listing / per renewal after a sale
    transactionRate: 0.065,        // 6.5% of the order total (item + shipping charged)
    processingRate: 0.03,          // 3% payment processing...
    processingFixed: 0.25,         // ...+ $0.25 fixed per order
    currencyConversionRate: 0.025, // 2.5% when listing currency differs from payment account currency

    // Offsite Ads
    offsiteAdsStandard: 0.15,      // 15% (shops under $10k in the past 12 months, can opt out)
    offsiteAdsHighVolume: 0.12,    // 12% (shops at or above $10k, required)
    offsiteAdsCap: 100.00          // $100 maximum per attributed order
};

if (typeof module !== "undefined" && module.exports) {
    module.exports = ETSY_CONFIG;
}
