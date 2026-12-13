// Run with:  node tests/calc.test.js
// Checks the shared fee math against the worked examples published in the guides.
const assert = require("assert");
const cfg = require("../rates.js");
const calc = require("../calc.js");

let passed = 0;
function test(name, fn) {
    try { fn(); passed++; console.log("ok   - " + name); }
    catch (e) { console.error("FAIL - " + name + "\n       " + e.message); process.exitCode = 1; }
}
function near(actual, expected, msg) {
    assert.ok(Math.abs(actual - expected) < 0.005, (msg || "") + " expected " + expected + " got " + actual);
}

// Guide: Example 1 ($30 item, no shipping charged)
test("example 1, no ads: fees $3.30", () => {
    const o = calc.computeOrder({ itemPrice: 30, shippingCharged: 0, itemCost: 0, shippingCost: 0, offsiteOption: "0" }, cfg);
    near(o.listing, 0.20); near(o.transaction, 1.95); near(o.processing, 1.15); near(o.totalFees, 3.30);
});
test("example 1, 15% ads: fees $7.80", () => {
    const o = calc.computeOrder({ itemPrice: 30, shippingCharged: 0, itemCost: 0, shippingCost: 0, offsiteOption: "15" }, cfg);
    near(o.offsite, 4.50); near(o.totalFees, 7.80);
});

// Guide: Example 2 ($50 item + $5 shipping charged)
test("example 2: no ads $5.68, 15% $13.93, 12% $12.28", () => {
    const base = { itemPrice: 50, shippingCharged: 5, itemCost: 0, shippingCost: 0 };
    const none = calc.computeOrder(Object.assign({ offsiteOption: "0" }, base), cfg);
    const a15 = calc.computeOrder(Object.assign({ offsiteOption: "15" }, base), cfg);
    const a12 = calc.computeOrder(Object.assign({ offsiteOption: "12" }, base), cfg);
    near(none.transaction, 3.58); near(none.processing, 1.90);
    near(none.totalFees, 5.68); near(a15.totalFees, 13.93); near(a12.totalFees, 12.28);
});

// Guide: Example 3 (free shipping, cost $12 + postage $6, $40 item)
test("example 3: profit $17.75 (44.4%) and $11.75 (29.4%)", () => {
    const base = { itemPrice: 40, shippingCharged: 0, itemCost: 12, shippingCost: 6 };
    const none = calc.computeOrder(Object.assign({ offsiteOption: "0" }, base), cfg);
    const a15 = calc.computeOrder(Object.assign({ offsiteOption: "15" }, base), cfg);
    near(none.totalFees, 4.25); near(none.netProfit, 17.75); near(none.margin, 44.375);
    near(a15.totalFees, 10.25); near(a15.netProfit, 11.75); near(a15.margin, 29.375);
});

// Currency guide: $40 order, 2.5% conversion = $1.00
test("currency conversion on $40 = $1.00", () => {
    const o = calc.computeOrder({ itemPrice: 34, shippingCharged: 6, itemCost: 0, shippingCost: 0, offsiteOption: "0", currencyConversion: true }, cfg);
    near(o.conversion, 1.00);
});

// Offsite Ads cap
test("offsite fee is capped at $100", () => {
    const o = calc.computeOrder({ itemPrice: 900, shippingCharged: 0, itemCost: 0, shippingCost: 0, offsiteOption: "15" }, cfg);
    near(o.offsite, 100);
});

// Lines add up to the total
test("fee lines always sum to the total", () => {
    for (let price = 1; price <= 200; price += 3.37) {
        const o = calc.computeOrder({ itemPrice: price, shippingCharged: 4.99, itemCost: 5, shippingCost: 3, offsiteOption: "15", currencyConversion: true }, cfg);
        near(o.listing + o.transaction + o.processing + o.conversion + o.offsite, o.totalFees, "price " + price);
    }
});

// Empty / invalid input
test("empty and negative inputs give zeros", () => {
    const o = calc.computeOrder({ itemPrice: "", shippingCharged: -5, itemCost: "abc", shippingCost: null, offsiteOption: "0" }, cfg);
    assert.strictEqual(o.isEmpty, true); assert.strictEqual(o.totalFees, 0);
});

// Minimum price round trip: at the suggested price the margin reaches the target
test("minimum price reaches the target margin", () => {
    const cases = [];
    [0, 15, 12].forEach(ads => [false, true].forEach(conv => [0, 5, 7.5].forEach(ship => [10, 30, 45].forEach(target => {
        cases.push({ ads: String(ads), conv: conv, ship: ship, target: target });
    }))));
    cases.forEach(c => {
        const input = { itemPrice: 0, shippingCharged: c.ship, itemCost: 10, shippingCost: 4.5, offsiteOption: c.ads, currencyConversion: c.conv };
        const r = calc.minimumItemPrice(input, c.target, cfg);
        assert.strictEqual(r.impossible, false);
        const o = calc.computeOrder(Object.assign({}, input, { itemPrice: r.itemPrice }), cfg);
        assert.ok(o.margin >= c.target - 1e-9, JSON.stringify(c) + " margin " + o.margin + " below target");
        assert.ok(o.margin <= c.target + 1.0, JSON.stringify(c) + " margin " + o.margin + " far above target");
    });
});

test("minimum price: impossible when fees + margin exceed 100%", () => {
    const r = calc.minimumItemPrice({ itemPrice: 0, shippingCharged: 5, itemCost: 10, shippingCost: 4, offsiteOption: "0" }, 95, cfg);
    assert.strictEqual(r.impossible, true);
});

test("minimum price with a high-cost item uses the $100 cap correctly", () => {
    const input = { itemPrice: 0, shippingCharged: 10, itemCost: 600, shippingCost: 20, offsiteOption: "15", currencyConversion: false };
    const r = calc.minimumItemPrice(input, 30, cfg);
    const o = calc.computeOrder(Object.assign({}, input, { itemPrice: r.itemPrice }), cfg);
    assert.ok(o.offsite <= 100.0001, "offsite " + o.offsite);
    assert.ok(o.margin >= 29.99, "margin " + o.margin);
});

test("shipping charged can cover everything", () => {
    const r = calc.minimumItemPrice({ itemPrice: 0, shippingCharged: 500, itemCost: 5, shippingCost: 1, offsiteOption: "0" }, 30, cfg);
    assert.strictEqual(r.shippingCoversAll, true); assert.strictEqual(r.itemPrice, 0);
});

console.log("\n" + passed + " checks passed" + (process.exitCode ? ", some FAILED" : ""));
