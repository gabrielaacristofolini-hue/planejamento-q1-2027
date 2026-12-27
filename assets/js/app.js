(function () {
  "use strict";

  var plano = window.PLANO;
  if (!plano) return;

  var regras = plano.regras;
  var meses = plano.meses;
  var ops = plano.operacoes;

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
  function linhas(lista, campos) {
    return lista.map(function (x) {
      return '<tr><th scope="row">' + esc(x[campos[0]]) + "</th>" + campos.slice(1).map(function (k) {
        return "<td>" + esc(x[k]) + "</td>";
      }).join("") + "</tr>";
    }).join("");
  }
  function itens(lista) { return lista.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join(""); }
  function colunas(primeira, lista, fn) {
    return '<tr><th scope="col">' + primeira + "</th>" + lista.map(function (x, i) {
      return '<th scope="col" class="num">' + fn(x, i) + "</th>";
    }).join("") + "</tr>";
  }

  var cenarios = plano.cenarios;
  function unicos(o) { return Math.round(o.leads * regras.leadsUnicos); }
  function funil(c) { return c.queda + c.automacao; }

  var investimento = soma(ops, function (o) { return o.investimento; });
  var leadsUnicos = soma(ops, unicos);
  var diasTotal = soma(meses, function (m) { return m.dias; });

  setAll("[data-piso-pct]", pct.format(regras.pisoInvestimento));
  setAll("[data-unicos-pct]", pct.format(regras.leadsUnicos));
  setAll("[data-tolerancia-pct]", pct.format(regras.toleranciaFunil));
  setAll("[data-periodo-dias]", diasTotal);
  setAll("[data-investimento]", brl0.format(investimento));
  setAll("[data-minimo]", brl0.format(investimento * regras.pisoInvestimento));

  // ---------- progressão semanal ----------
  var semanas = [];
  for (var d = 0; d < diasTotal; d += 7) semanas.push({ ini: d, dias: Math.min(7, diasTotal - d) });

  function data(dia) {
    var x = new Date(plano.inicio + "T12:00:00");
    x.setDate(x.getDate() + dia);
    return ("0" + x.getDate()).slice(-2) + "/" + ("0" + (x.getMonth() + 1)).slice(-2);
  }

  // Sobe um degrau por semana até um teto (o "volume cheio"), escolhido para o trimestre fechar na verba do cenário.
  function progressao(o, c) {
    var alvo = o.investimento * c.verba;
    var livre = semanas.map(function (s, i) {
      var k = i + 1 - o.semanaInicio;
      return k < 0 ? 0 : o.inicioDia * Math.pow(1 + c.degrau, k);
    });
    function total(teto) { return soma(semanas.map(function (s, i) { return s.dias * Math.min(livre[i], teto); }), Number); }
    var min = 0, max = Math.max.apply(null, livre);
    var viavel = total(max) >= alvo;
    for (var n = 0; viavel && n < 60; n++) {
      var meio = (min + max) / 2;
      if (total(meio) < alvo) min = meio; else max = meio;
    }
    var porDia = livre.map(function (v) { return Math.min(v, max); });
    return { porDia: porDia, cheio: max, semanaCheia: porDia.findIndex(function (v) { return v >= max - 0.01; }), viavel: viavel };
  }

  cenarios.forEach(function (c) {
    c.planos = ops.map(function (o) { return progressao(o, c); });
    c.total = semanas.map(function (s, i) { return soma(c.planos, function (p) { return p.porDia[i]; }); });
  });

  function verbaMes(porDia, mes) {
    var ini = soma(meses.slice(0, mes), function (m) { return m.dias; }), fim = ini + meses[mes].dias, t = 0;
    for (var dia = ini; dia < fim; dia++) t += porDia[Math.floor(dia / 7)];
    return t;
  }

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

  $("goals-foot").innerHTML = linhaTotal([
    brl0.format(investimento),
    brl0.format(investimento * regras.pisoInvestimento),
    "—",
    int.format(soma(ops, function (o) { return o.leads; })),
    int.format(leadsUnicos)
  ]);
  $("notes").innerHTML = itens(notas);

  // ---------- retorno ----------
  // Supõe que só o lead único gera receita nova depois do primeiro dia.
  $("email-head").innerHTML = colunas("Operação", cenarios, function (c) {
    return esc(c.nome) + '<span class="th-sub">funil inicial em ' + pct.format(funil(c)) + "</span>";
  });
  $("email-body").innerHTML = ops.map(function (o) {
    return "<tr>" + nomeOp(o) + cenarios.map(function (c) {
      return num(brl2.format(o.cpl * (1 - funil(c)) / regras.leadsUnicos));
    }).join("") + "</tr>";
  }).join("");

  // ---------- cenários ----------
  $("scenario-head").innerHTML = '<tr><td></td>' + cenarios.map(function (c) { return '<th scope="col">' + esc(c.nome) + "</th>"; }).join("") + "</tr>";
  $("scenario-body").innerHTML = [
    ["Quando estamos nele", function (c) { return esc(c.quando); }],
    ["Ganho no funil inicial", function (c) { return "<strong>" + pct.format(funil(c)) + "</strong>" + sub(pct.format(c.queda) + " na queda + " + pct.format(c.automacao) + " na automação"); }],
    ["CPL", function () { return "Na meta"; }],
    ["Investimento no trimestre", function (c) { return "<strong>" + brl0.format(investimento * c.verba) + "</strong>" + sub(pct.format(c.verba) + " da meta"); }],
    ["Leads únicos", function (c) { return int.format(leadsUnicos * c.verba); }],
    ["Aumento da verba diária", function (c) { return "Até " + pct.format(c.degrau) + " por semana"; }],
    ["Falta recuperar com e-mails", function (c) { return brl0.format(investimento * c.verba * (1 - funil(c))); }],
    ["O que fazer", function (c) { return esc(c.acao); }]
  ].map(function (l) {
    return '<tr><th scope="row">' + esc(l[0]) + "</th>" + cenarios.map(function (c) { return "<td>" + l[1](c) + "</td>"; }).join("") + "</tr>";
  }).join("");

  // ---------- gráfico ----------
  var atual;
  function mil(v) { return v ? int.format(v / 1000) + " mil" : "0"; }

  function desenhar() {
    var box = $("ramp-chart"), W = box.clientWidth, H = 300;
    var m = { t: 16, r: 84, b: 44, l: 56 }, w = W - m.l - m.r, h = H - m.t - m.b;
    var topo = Math.ceil(Math.max.apply(null, cenarios.map(function (c) { return Math.max.apply(null, c.total); })) / 10000) * 10000;
    function x(i) { return m.l + w * i / (semanas.length - 1); }
    function y(v) { return m.t + h * (1 - v / topo); }
    var svg = "";
    for (var g = 0; g <= topo; g += 10000) {
      svg += '<line class="grid" x1="' + m.l + '" x2="' + (m.l + w) + '" y1="' + y(g) + '" y2="' + y(g) + '"/>' +
        '<text x="' + (m.l - 10) + '" y="' + (y(g) + 4) + '" text-anchor="end">' + mil(g) + "</text>";
    }
    semanas.forEach(function (s, i) {
      if (W < 640 && i % 3) return;
      svg += '<text x="' + x(i) + '" y="' + (H - 20) + '" text-anchor="middle">' + data(s.ini) + "</text>";
    });
    cenarios.slice().sort(function (a, b) { return (a === atual) - (b === atual); }).forEach(function (c) {
      var fim = c.total[c.total.length - 1];
      svg += '<polyline class="line' + (c === atual ? " on" : "") + '" points="' + c.total.map(function (v, i) { return x(i) + "," + y(v); }).join(" ") + '"/>' +
        '<text class="end' + (c === atual ? " on" : "") + '" x="' + (m.l + w + 10) + '" y="' + (y(fim) + 4) + '">' + esc(c.nome) + "</text>";
    });
    svg += '<g class="cursor" visibility="hidden"><line y1="' + m.t + '" y2="' + (m.t + h) + '"/><circle r="5"/></g>';
    box.innerHTML = '<svg width="' + W + '" height="' + H + '" role="img" aria-label="Verba diária total por semana nos três cenários. Os valores do cenário escolhido estão na tabela semanal.">' + svg + '</svg><div class="tip" hidden></div>';

    var cur = box.querySelector(".cursor"), tip = box.querySelector(".tip");
    box.onpointermove = function (e) {
      var px = e.clientX - box.getBoundingClientRect().left;
      var i = Math.max(0, Math.min(semanas.length - 1, Math.round((px - m.l) / w * (semanas.length - 1))));
      cur.setAttribute("visibility", "visible");
      cur.setAttribute("transform", "translate(" + x(i) + ",0)");
      cur.querySelector("circle").setAttribute("cy", y(atual.total[i]));
      tip.hidden = false;
      tip.innerHTML = "<strong>Semana de " + data(semanas[i].ini) + "</strong>" + cenarios.slice().reverse().map(function (c) {
        return "<span><i" + (c === atual ? ' class="on"' : "") + "></i>" + esc(c.nome) + "<b>" + brl0.format(c.total[i]) + "/dia</b></span>";
      }).join("");
      tip.style.left = Math.min(Math.max(0, x(i) + (x(i) > W / 2 ? -tip.offsetWidth - 14 : 14)), W - tip.offsetWidth) + "px";
    };
    box.onpointerleave = function () { cur.setAttribute("visibility", "hidden"); tip.hidden = true; };
  }

  // ---------- tabelas da progressão ----------
  $("ramp-head").innerHTML = '<tr><th scope="col">Operação</th><th scope="col" class="num">Começa em</th>' + meses.map(function (m) {
    return '<th scope="col" class="num">' + esc(m.nome) + "</th>";
  }).join("") + '<th scope="col" class="num">Trimestre</th><th scope="col" class="num">Volume cheio</th></tr>';
  $("week-head").innerHTML = colunas("R$ por dia", semanas, function (s) { return data(s.ini); });

  function mostrarCenario(id) {
    atual = cenarios.filter(function (x) { return x.id === id; })[0];
    var c = atual;

    $("ramp-body").innerHTML = ops.map(function (o, j) {
      var p = c.planos[j];
      return "<tr>" + nomeOp(o) + num(brl0.format(o.inicioDia) + "/dia" + sub(esc(o.origemInicio))) +
        meses.map(function (m, i) { return num(brl0.format(verbaMes(p.porDia, i))); }).join("") +
        num("<strong>" + brl0.format(soma(meses, function (m) { return verbaMes(p.porDia, meses.indexOf(m)); })) + "</strong>" + sub(int.format(unicos(o) * c.verba) + " únicos")) +
        num(p.viavel ? brl0.format(p.cheio) + "/dia" + sub("a partir de " + data(semanas[p.semanaCheia].ini)) : "Não chega na verba") + "</tr>";
    }).join("");
    $("ramp-foot").innerHTML = linhaTotal([brl0.format(c.total[0]) + "/dia"].concat(
      meses.map(function (m, i) { return brl0.format(verbaMes(c.total, i)); }),
      brl0.format(investimento * c.verba) + sub(int.format(leadsUnicos * c.verba) + " únicos"),
      brl0.format(Math.max.apply(null, c.total)) + "/dia"));

    $("week-body").innerHTML = ops.map(function (o, j) {
      return '<tr><th scope="row">' + esc(o.nome) + "</th>" + c.planos[j].porDia.map(function (v) { return num(v ? int.format(v) : "—"); }).join("") + "</tr>";
    }).join("");
    $("week-foot").innerHTML = linhaTotal(c.total.map(function (v) { return int.format(v); }));

    setAll("[data-cenario]", c.nome);
    document.querySelectorAll("#scenarios button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.id === id));
    });
    desenhar();
  }

  $("scenarios").innerHTML = cenarios.map(function (c) {
    return '<button type="button" data-id="' + esc(c.id) + '">' + esc(c.nome) + " · " + pct.format(c.verba) + " da meta</button>";
  }).join("");
  $("scenarios").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) mostrarCenario(b.dataset.id);
  });
  mostrarCenario(plano.cenarioInicial);
  window.addEventListener("resize", desenhar);

  // ---------- KPIs e decisões ----------
  $("kpis-body").innerHTML = linhas(plano.kpis, ["kpi", "oque", "controle", "referencia"]);
  $("decisions").innerHTML = plano.decisoes.map(function (x) {
    return "<li><h4>" + esc(x.sinal) + "</h4><p>" + esc(x.significa) + '</p><p class="do">' + esc(x.acao) + "</p></li>";
  }).join("");

  // ---------- canais ----------
  $("channels-body").innerHTML = linhas(plano.canais, ["canal", "papel", "teste"]);
  $("dgen-steps").innerHTML = plano.dgenFases.map(function (f) {
    return '<div><p class="when">' + esc(f.quando) + "</p><h4>" + esc(f.titulo) + "</h4><p>" + esc(f.texto) + "</p></div>";
  }).join("");

  // Mesma perda inicial por lead: CPL × (1 - tolerância) = CPL da DGEN × (1 - ganho da DGEN).
  $("dgen-head").innerHTML = '<tr><th scope="col">Operação</th><th scope="col" class="num">CPL meta<span class="th-sub">com funil inicial em ' +
    pct.format(regras.toleranciaFunil) + "</span></th>" + plano.dgenRetornos.map(function (r) {
      return '<th scope="col" class="num">CPL máximo<span class="th-sub">se a DGEN voltar ' + pct.format(r) + "</span></th>";
    }).join("") + "</tr>";
  $("dgen-body").innerHTML = ops.map(function (o) {
    return "<tr>" + nomeOp(o) + num(brl2.format(o.cpl)) + plano.dgenRetornos.map(function (r) {
      return num(brl2.format(o.cpl * (1 - regras.toleranciaFunil) / (1 - r)));
    }).join("") + "</tr>";
  }).join("");

  // ---------- leads únicos ----------
  $("track-body").innerHTML = linhas(plano.unicosAcompanhar, ["medida", "conta", "alerta"]);
  $("keep-body").innerHTML = linhas(plano.unicosManter, ["causa", "acao", "depende"]);
  $("unique-head").innerHTML = colunas("Custo por lead único", plano.taxasUnicos, function (t) { return pct.format(t) + " únicos"; });
  $("unique-body").innerHTML = ops.map(function (o) {
    return "<tr>" + nomeOp(o) + plano.taxasUnicos.map(function (t) { return num(brl2.format(o.cpl / t)); }).join("") + "</tr>";
  }).join("");

  // ---------- operações e pendências ----------
  $("ops").innerHTML = ops.map(function (o, j) {
    return '<article class="op-card c-top-' + esc(o.cor) + '"><p class="op-card-name">' + esc(o.nome) + " · " + esc(o.mercado) + "</p><h3>" + esc(o.foco) + "</h3>" +
      '<h4>Hoje</h4><p>' + esc(o.hoje) + "</p><h4>O que fazer</h4><ul>" + itens(o.acoes) + "</ul>" +
      '<p class="watch"><strong>Atenção:</strong> ' + esc(o.atencao) + "</p>" +
      "<dl>" + cenarios.map(function (c) {
        return "<div><dt>" + esc(c.nome) + "</dt><dd>" + brl0.format(c.planos[j].cheio) + "/dia</dd></div>";
      }).join("") + "</dl></article>";
  }).join("");
  $("fronts-body").innerHTML = linhas(plano.frentes, ["frente", "porque", "depende", "quando"]);

  // ---------- menu ----------
  if ("IntersectionObserver" in window) {
    var links = {};
    document.querySelectorAll(".menu a").forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
    var obs = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        Object.keys(links).forEach(function (k) { links[k].removeAttribute("aria-current"); });
        links[e.target.id].setAttribute("aria-current", "true");
      });
    }, { rootMargin: "-20% 0px -75% 0px" });
    Object.keys(links).forEach(function (k) { obs.observe($(k)); });
  }
})();
