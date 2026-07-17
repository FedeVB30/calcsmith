// CalcSmith runtime — wires forms to formulas, formats results. Zero dependencies.
(function () {
  "use strict";

  function parseNum(raw) {
    if (raw === "" || raw == null) return NaN;
    return parseFloat(String(raw).replace(",", "."));
  }

  function formatter(cfg) {
    var nf = new Intl.NumberFormat(cfg.locale, { maximumFractionDigits: 2 });
    var cf = new Intl.NumberFormat(cfg.locale, { style: "currency", currency: cfg.currency });
    var pf = new Intl.NumberFormat(cfg.locale, { style: "percent", maximumFractionDigits: 2 });
    var inf = new Intl.NumberFormat(cfg.locale, { maximumFractionDigits: 0 });
    return function (value, format) {
      if (typeof value === "string") return value;
      if (!isFinite(value)) return "—";
      switch (format) {
        case "currency": return cf.format(value);
        case "percent": return pf.format(value); // expects a fraction: 0.153 → 15.3%
        case "integer": return inf.format(value);
        default: return nf.format(value);
      }
    };
  }

  function setup(form) {
    var cfg;
    try { cfg = JSON.parse(form.getAttribute("data-config")); } catch (e) { return; }
    var formula = (window.CalcSmith && window.CalcSmith.formulas || {})[cfg.slug];
    if (!formula) return;
    var out = form.querySelector(".results");
    var fmt = formatter(cfg);

    function compute() {
      var values = {};
      for (var i = 0; i < cfg.fields.length; i++) {
        var f = cfg.fields[i];
        var el = form.querySelector("#" + f.id);
        if (!el) return;
        if (f.type === "select") { values[f.id] = el.value; continue; }
        var v = parseNum(el.value);
        if (isNaN(v)) {
          if (f.required) { out.innerHTML = ""; out.classList.remove("on"); return; }
          v = null;
        }
        values[f.id] = v;
      }
      var rows;
      try { rows = formula(values); } catch (e) { rows = null; }
      if (!rows || !rows.length) { out.innerHTML = ""; out.classList.remove("on"); return; }
      var html = "";
      for (var j = 0; j < rows.length; j++) {
        var r = rows[j];
        html += '<div class="row' + (j === 0 ? " main" : "") + '">' +
          '<span class="rlabel">' + r.label + "</span>" +
          '<span class="rvalue">' + fmt(r.value, r.format) + "</span>" +
          (r.hint ? '<span class="rhint">' + r.hint + "</span>" : "") +
          "</div>";
      }
      out.innerHTML = html;
      out.classList.add("on");
    }

    form.addEventListener("input", compute);
    form.addEventListener("change", compute);
    form.addEventListener("submit", function (e) { e.preventDefault(); compute(); });
    compute(); // show results for default values right away
  }

  document.addEventListener("DOMContentLoaded", function () {
    var forms = document.querySelectorAll(".calc-form");
    for (var i = 0; i < forms.length; i++) setup(forms[i]);
  });
})();
