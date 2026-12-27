// The free no-buy calendar (/no-buy/). Days and the want list live in
// this browser's localStorage and are never sent anywhere.
(function () {
  "use strict";
  var KEY = "notyet.nobuy.v1", $ = function (id) { return document.getElementById(id); };
  var S = { d: {}, w: [] }, canSave = true;
  try {
    var raw = JSON.parse(localStorage.getItem(KEY) || "{}") || {};
    Object.keys(raw.d || {}).forEach(function (k) { if (/^\d{4}-\d\d-\d\d$/.test(k)) S.d[k] = 1; });
    S.w = (Array.isArray(raw.w) ? raw.w : []).filter(function (x) { return x && typeof x.n === "string"; }).slice(0, 200)
      .map(function (x) { return { n: x.n.slice(0, 80), p: Math.max(0, +x.p || 0), a: String(x.a || "").slice(0, 10), g: x.g ? 1 : 0 }; });
  } catch (e) { canSave = false; }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); }
    catch (e) { canSave = false; }
    if (!canSave) $("nb-status").textContent = "This browser isn't letting the page save, so your days will be gone when you close it. Print the month to keep it.";
  }
  function two(n) { return (n < 10 ? "0" : "") + n; }
  function key(y, m, d) { return y + "-" + two(m + 1) + "-" + two(d); }
  function money(n) { return "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); }

  var now = new Date(), Y = now.getFullYear(), M = now.getMonth();
  // In the last days of December people come to set up January.
  if (M === 11 && now.getDate() >= 26 && !Object.keys(S.d).some(function (k) { return k.indexOf(Y + "-12") === 0; })) { Y += 1; M = 0; }

  ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].forEach(function (d) {
    var s = document.createElement("span"); s.textContent = d; $("nb-week").appendChild(s);
  });

  function facts() {
    var days = new Date(Y, M + 1, 0).getDate(), n = 0, run = 0, best = 0;
    for (var d = 1; d <= days; d++) {
      if (S.d[key(Y, M, d)]) { n++; run++; best = Math.max(best, run); } else run = 0;
    }
    $("nb-count").textContent = n + " of " + days;
    $("nb-run").textContent = best + (best === 1 ? " day" : " days");
    $("nb-saved").textContent = money(S.w.reduce(function (t, x) { return t + (x.g ? x.p : 0); }, 0));
  }
  function month() {
    var first = new Date(Y, M, 1), days = new Date(Y, M + 1, 0).getDate(), g = $("nb-grid"), t = new Date();
    $("nb-month").textContent = first.toLocaleDateString("en-US", { month: "long", year: "numeric" });
    g.textContent = "";
    for (var i = 0; i < first.getDay(); i++) g.appendChild(document.createElement("span"));
    for (var d = 1; d <= days; d++) {
      var b = document.createElement("button"), k = key(Y, M, d), when = new Date(Y, M, d);
      b.type = "button"; b.className = "nb-day"; b.textContent = d; b.dataset.k = k;
      b.setAttribute("aria-label", when.toLocaleDateString("en-US", { month: "long", day: "numeric" }) + ", no-buy day");
      b.setAttribute("aria-pressed", S.d[k] ? "true" : "false");
      if (when.toDateString() === t.toDateString()) b.classList.add("today");
      if (when > t) b.disabled = true;
      g.appendChild(b);
    }
    facts();
  }
  function list() {
    var u = $("nb-list"); u.textContent = "";
    S.w.forEach(function (x, i) {
      var li = document.createElement("li"), n = document.createElement("span"), s = document.createElement("small"),
        a = document.createElement("button"), r = document.createElement("button");
      n.className = "nb-name"; n.textContent = x.n; s.textContent = [x.p ? money(x.p) : "", x.a ? "added " + new Date(x.a + "T12:00").toLocaleDateString("en-US", { month: "short", day: "numeric" }) : ""].filter(Boolean).join(", ");
      n.appendChild(s); if (x.g) li.className = "let-go";
      a.type = r.type = "button"; a.textContent = x.g ? "Want it again" : "Let it go"; a.dataset.go = i;
      r.textContent = "\u00d7"; r.className = "nb-x"; r.dataset.rm = i; r.setAttribute("aria-label", "Remove " + x.n);
      li.appendChild(n); li.appendChild(a); li.appendChild(r); u.appendChild(li);
    });
    $("nb-empty").hidden = !!S.w.length;
    facts();
  }
  function move(by) { var d = new Date(Y, M + by, 1); Y = d.getFullYear(); M = d.getMonth(); month(); }

  $("nb-prev").addEventListener("click", function () { move(-1); });
  $("nb-next").addEventListener("click", function () { move(1); });
  $("nb-grid").addEventListener("click", function (e) {
    var b = e.target.closest(".nb-day"); if (!b || b.disabled) return;
    var k = b.dataset.k; if (S.d[k]) delete S.d[k]; else S.d[k] = 1;
    b.setAttribute("aria-pressed", S.d[k] ? "true" : "false"); save(); facts();
    if (window.nyTrack && !move.sent) { move.sent = true; window.nyTrack("demo", "no-buy-calendar"); }
  });
  $("nb-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var n = $("nb-item").value.trim(); if (!n) return;
    var t = new Date(), p = parseFloat($("nb-price").value.replace(/[^0-9.]/g, "")) || 0;
    S.w.unshift({ n: n.slice(0, 80), p: Math.min(p, 9999999), a: key(t.getFullYear(), t.getMonth(), t.getDate()), g: 0 });
    S.w = S.w.slice(0, 200); $("nb-item").value = $("nb-price").value = ""; $("nb-item").focus(); save(); list();
  });
  $("nb-list").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.dataset.go) { var x = S.w[+b.dataset.go]; x.g = x.g ? 0 : 1; } else S.w.splice(+b.dataset.rm, 1);
    save(); list();
  });
  $("nb-print").addEventListener("click", function () { window.print(); });
  month(); list();
})();
