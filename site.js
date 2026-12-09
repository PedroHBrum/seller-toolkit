/* Small shared behaviours for every page:
 *  - mobile menu toggle
 *  - fills the fee-schedule date and the official Etsy link from rates.js
 *    ([data-last-updated] and [data-official-fees] elements)
 */
(function () {
    "use strict";

    document.addEventListener("DOMContentLoaded", function () {
        var toggle = document.querySelector(".menu-toggle");
        var links = document.getElementById("nav-links");
        if (toggle && links) {
            toggle.setAttribute("aria-expanded", "false");
            toggle.addEventListener("click", function () {
                var open = links.classList.toggle("open");
                toggle.setAttribute("aria-expanded", open ? "true" : "false");
            });
        }

        if (typeof ETSY_CONFIG !== "undefined") {
            document.querySelectorAll("[data-last-updated]").forEach(function (el) {
                el.textContent = ETSY_CONFIG.lastUpdated;
            });
            document.querySelectorAll("[data-official-fees]").forEach(function (el) {
                el.href = ETSY_CONFIG.officialUrl;
            });
        }
    });
})();
