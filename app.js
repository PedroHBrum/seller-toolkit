/* Fee & Profit Calculator (home page). Needs rates.js, calc.js and site.js loaded first. */
(function () {
    "use strict";

    function $(id) { return document.getElementById(id); }

    function money(v) {
        return (v < 0 ? "-" : "") + "$" + Math.abs(v).toFixed(2);
    }

    function pct(rate) {
        return String(parseFloat((rate * 100).toFixed(2))) + "%";
    }

    function readInputs() {
        return {
            itemPrice: $("item-price").value,
            shippingCharged: $("shipping-charged").value,
            itemCost: $("item-cost").value,
            shippingCost: $("shipping-cost").value,
            offsiteOption: $("offsite-ads").value,
            currencyConversion: $("currency-conversion").checked
        };
    }

    // Keep the fee labels in sync with rates.js so a rate change is made in one place.
    function applyLabels() {
        var c = ETSY_CONFIG;
        $("lbl-listing").textContent = "Listing Fee ($" + c.listingFee.toFixed(2) + "):";
        $("lbl-transaction").textContent = "Transaction Fee (" + pct(c.transactionRate) + "):";
        $("lbl-processing").textContent = "Payment Processing (" + pct(c.processingRate) + " + $" + c.processingFixed.toFixed(2) + "):";
        $("lbl-conversion").textContent = "Currency Conversion (" + pct(c.currencyConversionRate) + "):";
        $("lbl-conversion-check").textContent = "Apply " + pct(c.currencyConversionRate) + " Currency Conversion Fee";
        var select = $("offsite-ads");
        select.querySelector('option[value="15"]').textContent = pct(c.offsiteAdsStandard) + " Fee (Shops under $10k/year)";
        select.querySelector('option[value="12"]').textContent = pct(c.offsiteAdsHighVolume) + " Fee (Shops over $10k/year)";
    }

    function setColor(el, color) {
        el.style.color = color;
    }

    function render() {
        var input = readInputs();
        var order = EtsyCalc.computeOrder(input, ETSY_CONFIG);

        $("res-revenue").textContent = money(order.revenue);
        $("res-listing").textContent = money(order.listing);
        $("res-transaction").textContent = money(order.transaction);
        $("res-processing").textContent = money(order.processing);
        $("res-conversion").textContent = money(order.conversion);
        $("res-offsite").textContent = money(order.offsite);
        $("res-total-fees").textContent = money(order.totalFees);
        $("res-profit").textContent = money(order.netProfit);
        $("res-margin").textContent = order.margin.toFixed(1) + "%";

        var color = order.isEmpty ? "#64748b" : (order.netProfit < 0 ? "#b91c1c" : "#15803d");
        setColor($("res-profit"), color);
        setColor($("res-margin"), color);

        renderTargetPrice(input);
    }

    function renderTargetPrice(input) {
        var recEl = $("res-recommended-price");
        var noteEl = $("res-recommended-note");
        var result = EtsyCalc.minimumItemPrice(input, $("target-margin").value, ETSY_CONFIG);

        if (result.impossible) {
            recEl.textContent = "Impossible";
            noteEl.textContent = "Target margin + Etsy fee % exceeds 100%. Lower your target margin.";
            return;
        }

        recEl.textContent = money(result.itemPrice);
        var shipping = parseFloat(input.shippingCharged) || 0;
        if (result.shippingCoversAll) {
            noteEl.textContent = "The $" + shipping.toFixed(2) + " shipping you charge already covers your costs at this margin.";
        } else {
            noteEl.textContent = "Assuming $" + shipping.toFixed(2) + " shipping charged to buyer (margin on total order).";
        }
    }

    document.addEventListener("DOMContentLoaded", function () {
        applyLabels();
        document.querySelectorAll("#calc-inputs input, #calc-inputs select").forEach(function (el) {
            el.addEventListener("input", render);
            el.addEventListener("change", render);
        });
        render();
    });
})();
