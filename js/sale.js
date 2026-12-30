// Chrome Premium sale: while one is on, swaps the regular price for the
// sale price in every element marked data-sale. The page's own text is the
// regular price, $4.99, so with no sale set this does nothing.
// To run one: SALE = { price: "$2.99", regular: "$4.99", through: "March 1", ends: new Date(2027, 2, 2) }
// The Payhip price itself is changed by hand on Payhip, and the Chrome
// extension has the same switch in chrome-only/scripts/license.js.
(function () {
  "use strict";
  var SALE = null;
  if (!SALE) return;
  if (Date.now() >= SALE.ends.getTime()) {
    // After the sale: show any "this sale ended" notes (the sale post).
    var ended = document.querySelectorAll('[data-sale="ended"]');
    for (var k = 0; k < ended.length; k++) ended[k].hidden = false;
    return;
  }
  var nodes = document.querySelectorAll("[data-sale]");
  for (var i = 0; i < nodes.length; i++) {
    var el = nodes[i], kind = el.getAttribute("data-sale");
    if (kind === "price") {
      // The element's text is the regular price, optionally with more
      // text around it: swap the number only.
      for (var n = el.firstChild; n; n = n.nextSibling) {
        if (n.nodeType === 3 && n.nodeValue.indexOf(SALE.regular) !== -1) {
          n.nodeValue = n.nodeValue.replace(SALE.regular, SALE.price);
        }
      }
    } else if (kind === "note") {
      el.textContent = "On sale: " + SALE.price + " through " + SALE.through + ", then " + SALE.regular + ".";
      el.hidden = false;
    }
  }
})();
