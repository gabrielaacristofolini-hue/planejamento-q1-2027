(function () {
  "use strict";

  var plano = window.PLANO;
  if (!plano) return;

  var regras = plano.regras;

  var brl0 = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
  var brl2 = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 2, maximumFractionDigits: 2 });
  var int = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });
  var pct = new Intl.NumberFormat("pt-BR", { style: "percent", maximumFractionDigits: 0 });

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function $(id) { return document.getElementById(id); }
  function setAll(sel, text) { document.querySelectorAll(sel).forEach(function (el) { el.textContent = text; }); }

  setAll("[data-piso-pct]", pct.format(regras.pisoInvestimento));
  setAll("[data-unicos-pct]", pct.format(regras.leadsUnicos));
  setAll("[data-periodo-dias]", plano.periodo.dias);

  // ---------- tabela ----------
  var notas = [];
  function ref(texto) {
    notas.push(texto);
    return '<sup class="ref">' + notas.length + "</sup>";
  }

  var total = { investimento: 0, piso: 0, leads: 0, unicos: 0 };

  $("goals-body").innerHTML = plano.operacoes.map(function (o) {
    var piso = o.investimento * regras.pisoInvestimento;
    var unicos = Math.round(o.leads * regras.leadsUnicos);
    total.investimento += o.investimento;
    total.piso += piso;
    total.leads += o.leads;
    total.unicos += unicos;

    var status = o.status && o.status !== "Ativa" ? '<span class="tag">' + esc(o.status) + "</span>" : "";
    return "<tr>" +
      '<th scope="row"><span class="op-dot c-' + esc(o.cor) + '" aria-hidden="true"></span>' +
        esc(o.nome) + status + '<span class="op-market">' + esc(o.mercado) + "</span></th>" +
      '<td class="num">' + brl0.format(o.investimento) + "</td>" +
      '<td class="num">' + brl0.format(piso) + "</td>" +
      '<td class="num">' + brl2.format(o.cpl) + (o.alerta ? ref(o.alerta) : "") + "</td>" +
      '<td class="num">' + int.format(o.leads) + (o.nota ? ref(o.nota) : "") + "</td>" +
      '<td class="num">' + int.format(unicos) + "</td>" +
      "</tr>";
  }).join("");

  $("goals-foot").innerHTML = "<tr>" +
    '<th scope="row">Total</th>' +
    '<td class="num">' + brl0.format(total.investimento) + "</td>" +
    '<td class="num">' + brl0.format(total.piso) + "</td>" +
    '<td class="num">—</td>' +
    '<td class="num">' + int.format(total.leads) + "</td>" +
    '<td class="num">' + int.format(total.unicos) + "</td>" +
    "</tr>";

  // ---------- regras ----------
  $("rules").innerHTML = [
    ["Investimento mínimo", pct.format(regras.pisoInvestimento) + " da meta"],
    ["Leads únicos", "≥ " + pct.format(regras.leadsUnicos) + " dos comprados"],
    ["ROAS do funil inicial", "≥ " + pct.format(regras.roasFunilInicial) + " (receita do dia: página de queda + automação + push)"]
  ].map(function (r) {
    return "<li><strong>" + esc(r[0]) + "</strong> " + esc(r[1]) + "</li>";
  }).join("");

  // ---------- notas ----------
  $("notes").innerHTML = notas.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("");
})();
