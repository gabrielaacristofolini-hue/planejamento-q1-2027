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
  function nomeOp(o) {
    return '<th scope="row"><span class="op-dot c-' + esc(o.cor) + '" aria-hidden="true"></span>' +
      esc(o.nome) + '<span class="op-market">' + esc(o.mercado) + "</span></th>";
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

  var investimento = soma(ops, function (o) { return o.investimento; });
  var leadsUnicos = soma(ops, unicos);
  var diasTotal = soma(meses, function (m) { return m.dias; });

  setAll("[data-piso-pct]", pct.format(regras.pisoInvestimento));
  setAll("[data-unicos-pct]", pct.format(regras.leadsUnicos));
  setAll("[data-tolerancia-pct]", pct.format(regras.toleranciaFunil));

  // ---------- progressão semanal ----------
  var semanas = [];
  for (var d = 0; d < diasTotal; d += 7) semanas.push({ ini: d, dias: Math.min(7, diasTotal - d) });

  function data(dia) {
    var x = new Date(plano.inicio + "T12:00:00");
    x.setDate(x.getDate() + dia);
    return ("0" + x.getDate()).slice(-2) + "/" + ("0" + (x.getMonth() + 1)).slice(-2);
  }

  // Investimento de cada dia do trimestre. O aumento passa por faixas da meta diária: rápido no início, mais lento
  // nos valores altos, com dias estáveis entre uma faixa e outra. O diário máximo é o que fecha o total do cenário no prazo.
  // meta = diário máximo do cenário que cumpre 100%; sem ela, o próprio cenário é a referência.
  function progressao(o, c, meta) {
    var inicio = (o.semanaInicio - 1) * 7, fim = (c.semanaMaximo - 1) * 7, alvo = o.investimento * c.verba;

    function montar(max) {
      var ref = meta || max, de = o.inicioDia, etapas = [], peso = 0;
      regras.faixas.forEach(function (f, k) {
        var ate = k === regras.faixas.length - 1 ? max : Math.min(max, f.ate * ref);
        if (ate <= de) return;
        etapas.push({ faixa: k, de: de, ate: ate, peso: (ate - de) / f.ritmo });
        peso += (ate - de) / f.ritmo;
        de = ate;
      });
      var livres = fim - inicio - (etapas.length - 1) * regras.diasEstaveis, t = inicio;
      etapas.forEach(function (e) {
        e.ini = t;
        e.fim = t + livres * e.peso / peso;
        t = e.fim + regras.diasEstaveis;
      });
      var dias = [];
      for (var d = 0; d < diasTotal; d++) dias.push(d < inicio ? 0 : valor(d));
      function valor(d) {
        for (var i = 0; i < etapas.length; i++) {
          var e = etapas[i];
          if (d < e.fim) return d <= e.ini ? e.de : e.de + (e.ate - e.de) * (d - e.ini) / (e.fim - e.ini);
        }
        return max;
      }
      return { dias: dias, etapas: etapas, cheio: max, inicio: inicio, fim: fim };
    }

    var min = o.inicioDia, max = o.inicioDia * 50;
    for (var n = 0; n < 60; n++) {
      var meio = (min + max) / 2;
      if (soma(montar(meio).dias, Number) < alvo) min = meio; else max = meio;
    }
    return montar(max);
  }

  // Cada operação é independente: parte dos valores comuns e aceita ajustes próprios em operacoes[].cenarios.
  ops.forEach(function (o) {
    o.lista = cenarios.map(function (c) { return Object.assign({}, c, (o.cenarios || {})[c.id]); });
    var cheia = o.lista.reduce(function (a, b) { return b.verba > a.verba ? b : a; });
    cheia.plano = progressao(o, cheia);
    o.metaDiaria = cheia.plano.cheio;
    o.lista.forEach(function (c) { if (c !== cheia) c.plano = progressao(o, c, o.metaDiaria); });
  });

  function verbaMes(dias, mes) {
    var ini = soma(meses.slice(0, mes), function (m) { return m.dias; });
    return soma(dias.slice(ini, ini + meses[mes].dias), Number);
  }

  // ---------- metas ----------
  var notas = [];
  function ref(texto) {
    notas.push(texto);
    return '<sup class="ref">' + notas.length + "</sup>";
  }

  $("goals-body").innerHTML = ops.map(function (o) {
    return "<tr>" +
      nomeOp(o) +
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

  // ---------- cenários e progressão da operação selecionada ----------
  var atual;

  // Menor passo "redondo" (1, 2 ou 5 × 10ⁿ) que cobre o valor com até 5 linhas.
  function passo(max) {
    var base = Math.pow(10, Math.floor(Math.log(max / 5) / Math.LN10));
    return [1, 2, 5, 10].map(function (k) { return k * base; }).filter(function (p) { return p * 5 >= max; })[0];
  }

  function desenhar() {
    var box = $("ramp-chart"), W = box.clientWidth, H = 300;
    var m = { t: 16, r: 84, b: 44, l: 56 }, w = W - m.l - m.r, h = H - m.t - m.b;
    var maior = Math.max.apply(null, atual.lista.map(function (c) { return c.plano.cheio; }));
    var p = passo(maior), topo = Math.ceil(maior / p) * p;
    function x(d) { return m.l + w * d / (diasTotal - 1); }
    function y(v) { return m.t + h * (1 - v / topo); }
    var svg = "";
    for (var g = 0; g <= topo; g += p) {
      svg += '<line class="grid" x1="' + m.l + '" x2="' + (m.l + w) + '" y1="' + y(g) + '" y2="' + y(g) + '"/>' +
        '<text x="' + (m.l - 10) + '" y="' + (y(g) + 4) + '" text-anchor="end">' + int.format(g) + "</text>";
    }
    semanas.forEach(function (s, i) {
      if (W < 640 && i % 3) return;
      svg += '<text x="' + x(s.ini) + '" y="' + (H - 20) + '" text-anchor="middle">' + data(s.ini) + "</text>";
    });
    atual.lista.forEach(function (c) {
      var on = c.id === "base" ? " on" : "";
      var pontos = c.plano.dias.map(function (v, d) { return v ? x(d) + "," + y(v) : ""; }).filter(Boolean).join(" ");
      svg += '<polyline class="line' + on + '" points="' + pontos + '"/>' +
        c.plano.etapas.slice(0, -1).map(function (e) {
          return '<circle class="stop' + on + '" cx="' + x(e.fim + regras.diasEstaveis / 2) + '" cy="' + y(e.ate) + '" r="5"/>';
        }).join("") +
        '<text class="end' + on + '" x="' + (m.l + w + 10) + '" y="' + (y(c.plano.cheio) + 4) + '">' + esc(c.nome) + "</text>";
    });
    svg += '<g class="cursor" visibility="hidden"><line y1="' + m.t + '" y2="' + (m.t + h) + '"/></g>';
    box.innerHTML = '<svg width="' + W + '" height="' + H + '" role="img" aria-label="Investimento diário da operação ' + esc(atual.nome) + ' nos três cenários. Os valores estão na tabela semanal.">' + svg + '</svg><div class="tip" hidden></div>';

    var cur = box.querySelector(".cursor"), tip = box.querySelector(".tip");
    box.onpointermove = function (e) {
      var px = e.clientX - box.getBoundingClientRect().left;
      var i = Math.max(0, Math.min(diasTotal - 1, Math.round((px - m.l) / w * (diasTotal - 1))));
      cur.setAttribute("visibility", "visible");
      cur.setAttribute("transform", "translate(" + x(i) + ",0)");
      tip.hidden = false;
      tip.innerHTML = "<strong>" + data(i) + "</strong>" + atual.lista.slice().reverse().map(function (c) {
        var v = c.plano.dias[i];
        return "<span><i" + (c.id === "base" ? ' class="on"' : "") + "></i>" + esc(c.nome) + "<b>" + (v ? brl0.format(v) + "/dia" : "—") + "</b></span>";
      }).join("");
      tip.style.left = Math.min(Math.max(0, x(i) + (x(i) > W / 2 ? -tip.offsetWidth - 14 : 14)), W - tip.offsetWidth) + "px";
    };
    box.onpointerleave = function () { cur.setAttribute("visibility", "hidden"); tip.hidden = true; };
  }

  $("scenario-head").innerHTML = "<tr><td></td>" + cenarios.map(function (c) { return '<th scope="col">' + esc(c.nome) + "</th>"; }).join("") + "</tr>";
  $("ramp-head").innerHTML = '<tr><th scope="col">Cenário</th><th scope="col" class="num">Diário inicial</th>' + meses.map(function (m) {
    return '<th scope="col" class="num">' + esc(m.nome) + "</th>";
  }).join("") + '<th scope="col" class="num">Trimestre</th><th scope="col" class="num">Diário máximo</th></tr>';
  $("stages-head").innerHTML = '<tr><th scope="col">Etapa</th><th scope="col" class="num">Investimento diário</th><th scope="col">Ritmo</th>' + cenarios.map(function (c) {
    return '<th scope="col" class="num">' + esc(c.nome) + "</th>";
  }).join("") + "</tr>";
  $("week-head").innerHTML = colunas("R$ por dia", semanas, function (s) { return data(s.ini); });

  function mostrarOperacao(j) {
    var o = atual = ops[j];

    $("scenario-body").innerHTML = [
      ["Retorno do funil inicial", function (c) { return "<strong>" + esc(c.retorno) + "</strong>" + sub(esc(c.perda)); }],
      ["CPL", function () { return brl2.format(o.cpl); }],
      ["Investimento no trimestre", function (c) { return "<strong>" + brl0.format(o.investimento * c.verba) + "</strong>" + sub(pct.format(c.verba) + " da meta da operação"); }],
      ["Leads comprados", function (c) { return int.format(o.leads * c.verba); }],
      ["Leads únicos", function (c) { return int.format(unicos(o) * c.verba); }],
      ["Aumento do investimento diário", function (c) {
        var p = c.plano, d = p.dias;
        return "Cerca de " + pct.format(d[p.inicio + 7] / d[p.inicio] - 1) + " na primeira semana" + sub("e " + pct.format(p.cheio / d[p.fim - 7] - 1) + " na última, até " + data(p.fim));
      }],
      ["Diário máximo", function (c) { return brl0.format(c.plano.cheio) + "/dia"; }],
      ["Diretriz", function (c) { return esc(c.acao); }]
    ].map(function (l) {
      return '<tr><th scope="row">' + esc(l[0]) + "</th>" + o.lista.map(function (c) { return "<td>" + l[1](c) + "</td>"; }).join("") + "</tr>";
    }).join("");

    // Etapas: cada faixa de aumento e o período estável que vem depois dela.
    var faixas = regras.faixas;
    function limite(k) { return k === faixas.length - 1 ? o.metaDiaria : faixas[k].ate * o.metaDiaria; }
    function etapa(c, k) { return c.plano.etapas.filter(function (e) { return e.faixa === k; })[0]; }
    function seguinte(c, e) { return c.plano.etapas[c.plano.etapas.indexOf(e) + 1]; }
    function periodo(a, b) { return data(a) + " a " + data(b); }
    $("stages-body").innerHTML = faixas.map(function (f, k) {
      var de = k ? limite(k - 1) : o.inicioDia;
      var linha = '<tr><th scope="row">' + esc(f.nome) + "</th>" + num(brl0.format(de) + " a " + brl0.format(limite(k))) + "<td>" + esc(f.descricao) + "</td>" +
        o.lista.map(function (c) {
          var e = etapa(c, k);
          if (!e) return num("Não atinge");
          var ultimo = seguinte(c, e) ? Math.ceil(e.fim) - 1 : c.plano.fim;
          var ini = k && e.ini !== c.plano.inicio ? Math.ceil(e.ini - regras.diasEstaveis) + regras.diasEstaveis : e.ini;
          return num(periodo(ini, ultimo) + (e.ate < limite(k) - 1 ? sub("até " + brl0.format(e.ate) + "/dia") : ""));
        }).join("") + "</tr>";
      if (k === faixas.length - 1) return linha;
      return linha + '<tr class="pause"><th scope="row">Estabilização</th>' + num(brl0.format(limite(k)) + "/dia") + "<td>Sem aumento</td>" + o.lista.map(function (c) {
        var e = etapa(c, k);
        if (!e || !seguinte(c, e)) return num("—");
        var d = Math.ceil(e.fim);
        return num(periodo(d, d + regras.diasEstaveis - 1));
      }).join("") + "</tr>";
    }).join("");
    $("stages-meta").textContent = "Meta diária da operação " + o.nome + ": " + brl0.format(o.metaDiaria) + ".";

    $("ramp-body").innerHTML = o.lista.map(function (c) {
      var p = c.plano;
      return '<tr><th scope="row">' + esc(c.nome) + sub(pct.format(c.verba) + " da meta") + "</th>" +
        num(brl0.format(o.inicioDia) + "/dia" + sub("a partir de " + data(p.inicio))) +
        meses.map(function (m, i) { return num(brl0.format(verbaMes(p.dias, i))); }).join("") +
        num("<strong>" + brl0.format(soma(meses, function (m) { return verbaMes(p.dias, meses.indexOf(m)); })) + "</strong>" + sub(int.format(unicos(o) * c.verba) + " únicos")) +
        num(brl0.format(p.cheio) + "/dia" + sub("a partir de " + data(p.fim))) + "</tr>";
    }).join("");
    $("ramp-origem").textContent = "Origem do diário inicial: " + o.origemInicio + ".";

    $("week-body").innerHTML = o.lista.map(function (c) {
      return '<tr><th scope="row">' + esc(c.nome) + "</th>" + semanas.map(function (s) { var v = c.plano.dias[s.ini]; return num(v ? int.format(v) : "—"); }).join("") + "</tr>";
    }).join("");

    setAll("span[data-op]", o.nome);
    document.querySelectorAll("[data-op-botoes] button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(Number(b.dataset.op) === j));
    });
    desenhar();
  }

  document.querySelectorAll("[data-op-botoes]").forEach(function (grupo) {
    grupo.innerHTML = ops.map(function (o, j) {
      return '<button type="button" data-op="' + j + '">' + esc(o.nome) + " · " + esc(o.mercado) + "</button>";
    }).join("");
    grupo.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (b) mostrarOperacao(Number(b.dataset.op));
    });
  });
  mostrarOperacao(0);
  window.addEventListener("resize", desenhar);

  // ---------- KPIs e decisões ----------
  $("kpis-body").innerHTML = linhas(plano.kpis, ["kpi", "oque", "controle", "referencia"]);
  $("decisions").innerHTML = plano.decisoes.map(function (x) {
    return "<li><h4>" + esc(x.sinal) + "</h4><p>" + esc(x.significa) + '</p><p class="do">' + esc(x.acao) + "</p></li>";
  }).join("");

  // ---------- canais ----------
  $("channels-body").innerHTML = linhas(plano.canais, ["canal", "papel", "teste"]);
  $("stage-head").innerHTML = colunas("Operação", meses, function (m) { return esc(m.nome); });
  $("stage-body").innerHTML = ops.map(function (o) {
    return "<tr>" + nomeOp(o) + o.dgen.map(function (t) { return num(esc(t)); }).join("") + "</tr>";
  }).join("");

  // Mesma perda inicial por lead: CPL × (1 - tolerância) = CPL da DGEN × (1 - ganho da DGEN).
  $("dgen-head").innerHTML = '<tr><th scope="col">Operação</th><th scope="col" class="num">CPL meta<span class="th-sub">com retorno de ' +
    pct.format(regras.toleranciaFunil) + "</span></th>" + plano.dgenRetornos.map(function (r) {
      return '<th scope="col" class="num">CPL máximo<span class="th-sub">com retorno de ' + pct.format(r) + "</span></th>";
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
  $("ops").innerHTML = ops.map(function (o) {
    return '<article class="op-card c-top-' + esc(o.cor) + '"><p class="op-card-name">' + esc(o.nome) + " · " + esc(o.mercado) + "</p><h3>" + esc(o.foco) + "</h3>" +
      '<h4>Situação atual</h4><p>' + esc(o.hoje) + "</p><h4>Ações</h4><ul>" + itens(o.acoes) + "</ul>" +
      '<p class="watch"><strong>Ponto de atenção:</strong> ' + esc(o.atencao) + "</p>" +
      "<dl>" + o.lista.map(function (c) {
        return "<div><dt>" + esc(c.nome) + "</dt><dd>" + brl0.format(c.plano.cheio) + "/dia</dd></div>";
      }).join("") + "</dl></article>";
  }).join("");
  $("fronts-body").innerHTML = linhas(plano.frentes, ["frente", "porque", "depende", "quando"]);

  // ---------- menu ----------
  var links = [].slice.call(document.querySelectorAll(".menu a"));
  function marcarSecao() {
    var atual = null;
    links.forEach(function (a) {
      if ($(a.getAttribute("href").slice(1)).getBoundingClientRect().top <= 120) atual = a;
    });
    // No fim da página a última seção pode ser curta demais para chegar ao topo.
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) atual = links[links.length - 1];
    links.forEach(function (a) {
      if (a === atual) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", marcarSecao, { passive: true });
  window.addEventListener("resize", marcarSecao);
  marcarSecao();
})();
