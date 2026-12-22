(function () {
  "use strict";

  var plano = window.PLANO;
  if (!plano) return;

  var regras = plano.regras;
  var meses = plano.periodo.meses;
  var ops = plano.operacoes;
  var retornoDia = regras.ganhoNaQueda + regras.automacaoDia;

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
  function soma(lista, fn) { return lista.reduce(function (t, x) { return t + fn(x); }, 0); }
  function num(html) { return '<td class="num">' + html + "</td>"; }
  function sub(texto) { return '<span class="cell-sub">' + texto + "</span>"; }
  function nomeOp(o, extra) {
    return '<th scope="row"><span class="op-dot c-' + esc(o.cor) + '" aria-hidden="true"></span>' +
      esc(o.nome) + (extra || "") + '<span class="op-market">' + esc(o.mercado) + "</span></th>";
  }
  function linhaTotal(celulas) { return '<tr><th scope="row">Total</th>' + celulas.map(num).join("") + "</tr>"; }

  function unicos(o) { return Math.round(o.leads * regras.leadsUnicos); }

  setAll("[data-piso-pct]", pct.format(regras.pisoInvestimento));
  setAll("[data-unicos-pct]", pct.format(regras.leadsUnicos));
  setAll("[data-periodo-dias]", plano.periodo.dias);
  setAll("[data-queda-pct]", pct.format(regras.ganhoNaQueda));
  setAll("[data-automacao-pct]", "+" + pct.format(regras.automacaoDia));
  setAll("[data-dia-pct]", pct.format(retornoDia));
  setAll("[data-resto-pct]", pct.format(1 - retornoDia));

  // ---------- metas ----------
  var notas = [];
  function ref(texto) {
    notas.push(texto);
    return '<sup class="ref">' + notas.length + "</sup>";
  }

  $("goals-body").innerHTML = ops.map(function (o) {
    return "<tr>" +
      nomeOp(o, o.status ? '<span class="tag">' + esc(o.status) + "</span>" : "") +
      num(brl0.format(o.investimento)) +
      num(brl0.format(o.investimento * regras.pisoInvestimento)) +
      num(brl2.format(o.cpl) + (o.alerta ? ref(o.alerta) : "")) +
      num(int.format(o.leads) + (o.nota ? ref(o.nota) : "")) +
      num(int.format(unicos(o))) +
      "</tr>";
  }).join("");

  var investimento = soma(ops, function (o) { return o.investimento; });
  var leadsUnicos = soma(ops, unicos);

  $("goals-foot").innerHTML = linhaTotal([
    brl0.format(investimento),
    brl0.format(investimento * regras.pisoInvestimento),
    "—",
    int.format(soma(ops, function (o) { return o.leads; })),
    int.format(leadsUnicos)
  ]);

  $("notes").innerHTML = notas.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("");

  // ---------- retorno ----------
  $("return-body").innerHTML = ops.map(function (o) {
    var falta = o.investimento * (1 - retornoDia);
    return "<tr>" + nomeOp(o) +
      num(brl0.format(o.investimento)) +
      num(brl0.format(o.investimento * retornoDia)) +
      num(brl0.format(falta)) +
      num(brl2.format(o.cpl * (1 - retornoDia) / regras.leadsUnicos)) +
      "</tr>";
  }).join("");
  $("return-foot").innerHTML = linhaTotal([
    brl0.format(investimento),
    brl0.format(investimento * retornoDia),
    brl0.format(investimento * (1 - retornoDia)),
    "—"
  ]);

  // ---------- cenários e progressão ----------
  $("ramp-head").innerHTML = '<tr><th scope="col">Operação</th>' + meses.map(function (m) {
    return '<th scope="col" class="num">' + esc(m.nome) + '<span class="th-sub">' + esc(m.fase) + "</span></th>";
  }).join("") + '<th scope="col" class="num">Trimestre</th></tr>';

  function verbaMes(o, i, cenario) { return o.investimento * cenario.pct * o.curva[i]; }
  function porDia(valor, i) { return sub(brl0.format(valor / meses[i].dias) + "/dia"); }

  function mostrarCenario(id) {
    var c = plano.cenarios.filter(function (x) { return x.id === id; })[0];

    $("ramp-body").innerHTML = ops.map(function (o) {
      return "<tr>" + nomeOp(o) + meses.map(function (m, i) {
        var v = verbaMes(o, i, c);
        return num(brl0.format(v) + porDia(v, i));
      }).join("") +
        num(brl0.format(o.investimento * c.pct) + sub(int.format(unicos(o) * c.pct) + " únicos")) + "</tr>";
    }).join("");

    $("ramp-foot").innerHTML = linhaTotal(meses.map(function (m, i) {
      var v = soma(ops, function (o) { return verbaMes(o, i, c); });
      return brl0.format(v) + porDia(v, i);
    }).concat(brl0.format(investimento * c.pct) + sub(int.format(leadsUnicos * c.pct) + " únicos")));

    document.querySelectorAll("#scenarios button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.id === id));
    });
  }

  $("scenarios").innerHTML = plano.cenarios.map(function (c) {
    return '<button type="button" data-id="' + esc(c.id) + '">' + esc(c.nome) + " · " + pct.format(c.pct) + "</button>";
  }).join("");
  $("scenarios").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) mostrarCenario(b.dataset.id);
  });
  mostrarCenario(plano.cenarioInicial);

  // ---------- plano por operação ----------
  $("ops").innerHTML = ops.map(function (o) {
    return '<article class="op-card"><p class="op-card-name"><span class="op-dot c-' + esc(o.cor) + '" aria-hidden="true"></span>' +
      esc(o.nome) + "</p><h3>" + esc(o.foco) + "</h3><p>" + esc(o.hoje) + "</p><ul>" +
      o.acoes.map(function (a) { return "<li>" + esc(a) + "</li>"; }).join("") + "</ul></article>";
  }).join("");

  // ---------- decisões e frentes ----------
  function linhas(lista, campos) {
    return lista.map(function (x) {
      return '<tr><th scope="row">' + esc(x[campos[0]]) + "</th>" + campos.slice(1).map(function (k) {
        return "<td>" + esc(x[k]) + "</td>";
      }).join("") + "</tr>";
    }).join("");
  }
  $("decisions-body").innerHTML = linhas(plano.decisoes, ["sinal", "leitura", "acao"]);
  $("fronts-body").innerHTML = linhas(plano.frentes, ["frente", "depende", "quando"]);
})();
