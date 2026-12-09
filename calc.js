/* Shared fee math for the Fee & Profit Calculator and the Offsite Ads Simulator.
 *
 * Every fee line is rounded to cents, and the total is the sum of the rounded
 * lines, so the numbers shown on screen always add up.
 * Rates come from rates.js (ETSY_CONFIG) so there is one place to update.
 */
(function (root) {
    "use strict";

    function round2(n) {
        return Math.round((n + Number.EPSILON) * 100) / 100;
    }

    function nonNegative(n) {
        var v = parseFloat(n);
        return isFinite(v) && v > 0 ? v : 0;
    }

    function offsiteRateFor(option, cfg) {
        var o = String(option);
        if (o === "15") return cfg.offsiteAdsStandard;
        if (o === "12") return cfg.offsiteAdsHighVolume;
        return 0;
    }

    /**
     * input: { itemPrice, shippingCharged, itemCost, shippingCost,
     *          offsiteOption ("0" | "15" | "12"), currencyConversion (bool) }
     */
    function computeOrder(input, cfg) {
        var itemPrice = nonNegative(input.itemPrice);
        var shippingCharged = nonNegative(input.shippingCharged);
        var productCost = round2(nonNegative(input.itemCost) + nonNegative(input.shippingCost));
        var revenue = round2(itemPrice + shippingCharged);

        if (revenue <= 0) {
            return {
                isEmpty: true, revenue: 0, productCost: productCost, listing: 0, transaction: 0,
                processing: 0, conversion: 0, offsite: 0, totalFees: 0, netProfit: 0, margin: 0
            };
        }

        var listing = cfg.listingFee;
        var transaction = round2(revenue * cfg.transactionRate);
        var processing = round2(revenue * cfg.processingRate + cfg.processingFixed);
        var conversion = input.currencyConversion ? round2(revenue * cfg.currencyConversionRate) : 0;
        var offsite = round2(Math.min(revenue * offsiteRateFor(input.offsiteOption, cfg), cfg.offsiteAdsCap));
        var totalFees = round2(listing + transaction + processing + conversion + offsite);
        var netProfit = round2(revenue - productCost - totalFees);

        return {
            isEmpty: false,
            revenue: revenue,
            productCost: productCost,
            listing: listing,
            transaction: transaction,
            processing: processing,
            conversion: conversion,
            offsite: offsite,
            totalFees: totalFees,
            netProfit: netProfit,
            margin: (netProfit / revenue) * 100
        };
    }

    /**
     * Lowest item price that reaches the target net margin (margin is measured on
     * the total order: item price + shipping charged to the buyer).
     * Returns { impossible, itemPrice, requiredRevenue, shippingCoversAll }.
     */
    function minimumItemPrice(input, targetMarginPercent, cfg) {
        var shippingCharged = nonNegative(input.shippingCharged);
        var productCost = nonNegative(input.itemCost) + nonNegative(input.shippingCost);
        var target = nonNegative(targetMarginPercent) / 100;
        var offsiteRate = offsiteRateFor(input.offsiteOption, cfg);
        var conversionRate = input.currencyConversion ? cfg.currencyConversionRate : 0;
        var variable = cfg.transactionRate + cfg.processingRate + conversionRate;
        var fixed = cfg.listingFee + cfg.processingFixed;

        var required = null;
        var denominator = 1 - variable - offsiteRate - target;
        if (denominator > 0) {
            required = (productCost + fixed) / denominator;
            // The uncapped formula only holds while the Offsite Ads fee is below its cap.
            if (offsiteRate > 0 && required * offsiteRate > cfg.offsiteAdsCap) required = null;
        }

        if (required === null) {
            var cappedDenominator = 1 - variable - target;
            if (cappedDenominator <= 0) return { impossible: true };
            var cap = offsiteRate > 0 ? cfg.offsiteAdsCap : 0;
            required = (productCost + fixed + cap) / cappedDenominator;
            if (offsiteRate > 0) required = Math.max(required, cfg.offsiteAdsCap / offsiteRate);
        }

        var itemPrice = required - shippingCharged;
        if (itemPrice <= 0) {
            return { impossible: false, requiredRevenue: required, shippingCoversAll: true, itemPrice: 0 };
        }

        // Round UP to the cent, then add cents until the order (with every fee line
        // rounded to cents, exactly as shown on screen) really reaches the target.
        var price = Math.ceil(itemPrice * 100 - 1e-9) / 100;
        for (var i = 0; i < 10; i++) {
            var check = computeOrder({
                itemPrice: price, shippingCharged: input.shippingCharged,
                itemCost: input.itemCost, shippingCost: input.shippingCost,
                offsiteOption: input.offsiteOption, currencyConversion: input.currencyConversion
            }, cfg);
            if (check.margin >= target * 100 - 1e-9) break;
            price = round2(price + 0.01);
        }

        return { impossible: false, requiredRevenue: required, shippingCoversAll: false, itemPrice: price };
    }

    var api = {
        round2: round2,
        offsiteRateFor: offsiteRateFor,
        computeOrder: computeOrder,
        minimumItemPrice: minimumItemPrice
    };

    root.EtsyCalc = api;
    if (typeof module !== "undefined" && module.exports) {
        module.exports = api;
    }
})(typeof window !== "undefined" ? window : globalThis);
