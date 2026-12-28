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

  var pct1 = new Intl.NumberFormat("pt-BR", { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 });

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  // Texto com **trecho em destaque**.
  function forte(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>"); }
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
        return "<td>" + forte(x[k]) + "</td>";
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

  // Número do dia no trimestre (0 = primeiro dia).
  function dia(iso) { return Math.round((new Date(iso + "T12:00:00") - new Date(plano.inicio + "T12:00:00")) / 864e5); }

  // Arredonda as durações para dias inteiros, com pelo menos 1 dia cada, sem alterar o total.
  function diasInteiros(lista) {
    var n = lista.map(function (v) { return Math.max(1, Math.floor(v)); });
    var falta = Math.round(soma(lista, Number)) - soma(n, Number);
    lista.map(function (v, i) { return { i: i, resto: v - n[i] }; }).sort(function (a, b) { return b.resto - a.resto; })
      .slice(0, Math.max(0, falta)).forEach(function (x) { n[x.i]++; });
    return n;
  }

  // Investimento de cada dia do trimestre. O aumento passa por faixas da meta diária: rápido no início, mais lento
  // nos valores altos, com dias estáveis entre uma faixa e outra.
  // O diário máximo é o que fecha o total do cenário (verba) no prazo (metaEm). As faixas são sempre calculadas sobre a meta
  // diária da operação, que é o diário máximo do cenário que cumpre 100%; sem o parâmetro meta, o próprio cenário é a referência.
  function progressao(o, c, meta) {
    var r = Object.assign({}, regras, o.regras);
    var inicio = (o.semanaInicio - 1) * 7, fim = dia(c.metaEm), alvo = o.investimento * c.verba;

    function montar(max, duracoes) {
      var ref = meta || max, de = o.inicioDia, etapas = [], peso = 0;
      r.faixas.forEach(function (f, k) {
        var ate = k === r.faixas.length - 1 ? max : Math.min(max, f.ate * ref);
        if (ate <= de) return;
        etapas.push({ faixa: k, de: de, ate: ate, peso: (ate - de) / f.ritmo });
        peso += (ate - de) / f.ritmo;
        de = ate;
      });
      var livres = fim - inicio - (etapas.length - 1) * r.diasEstaveis, t = inicio;
      etapas.forEach(function (e, i) {
        e.ini = t; // último dia no valor anterior; o aumento começa no dia seguinte
        e.fim = t + (duracoes ? duracoes[i] : livres * e.peso / peso);
        t = e.fim + r.diasEstaveis;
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

    function resolver(min, max, duracoes) {
      for (var n = 0; n < 60; n++) {
        var meio = (min + max) / 2;
        if (soma(montar(meio, duracoes).dias, Number) < alvo) min = meio; else max = meio;
      }
      return montar(max, duracoes);
    }

    // Primeiro acha a duração ideal de cada etapa; depois arredonda para dias inteiros e recalcula o diário máximo.
    var ideal = resolver(o.inicioDia, o.inicioDia * 50), ultima = ideal.etapas[ideal.etapas.length - 1];
    var duracoes = diasInteiros(ideal.etapas.map(function (e) { return e.fim - e.ini; }));
    return resolver(Math.max(ideal.cheio * 0.9, ultima.de * 1.0001), Math.min(ideal.cheio * 1.1, meta ? r.faixas[ultima.faixa].ate * meta : Infinity), duracoes);
  }

  // Cada operação é independente: parte dos valores comuns e aceita ajustes próprios em operacoes[].cenarios.
  ops.forEach(function (o) {
    o.lista = cenarios.map(function (c) { return Object.assign({}, c, (o.cenarios || {})[c.id]); });
    var cheia = o.lista.reduce(function (a, b) { return b.verba > a.verba ? b : a; });
    o.metaDiaria = progressao(o, cheia).cheio;
    o.lista.forEach(function (c) { c.plano = progressao(o, c, o.metaDiaria); });
  });

  function verbaMes(dias, mes) {
    var ini = soma(meses.slice(0, mes), function (m) { return m.dias; });
    return soma(dias.slice(ini, ini + meses[mes].dias), Number);
  }

  // ---------- tabelas usadas na aba geral e nas abas das operações ----------
  function lista(o, nome) { return (o && o[nome]) || plano[nome]; }

  // Troca {cpl}, {custoUnico} etc. pelos valores da operação.
  function texto(o, item, campo) {
    var t = (o && item[campo + "Op"]) || item[campo];
    return o ? t.replace(/\{(\w+)\}/g, function (m, k) { return o.v[k]; }) : t;
  }
  function tabela(o, nome, campos) {
    return linhas(lista(o, nome).map(function (x) {
      var y = {};
      campos.forEach(function (c) { y[c] = texto(o, x, c); });
      return y;
    }), campos);
  }
  function criterios(o) {
    return lista(o, "decisoes").map(function (x) {
      return "<li><h4>" + esc(texto(o, x, "sinal")) + "</h4><p>" + esc(texto(o, x, "significa")) + '</p><div class="do">' + texto(o, x, "acao").split("\n").map(function (p) { return "<p>" + forte(p) + "</p>"; }).join("") + "</div></li>";
    }).join("");
  }
  // Mesma perda inicial por lead: CPL × (1 - retorno mínimo) = CPL da DGEN × (1 - retorno da DGEN).
  function cplDgen(o, retorno) { return o.cpl * (1 - regras.toleranciaFunil) / (1 - retorno); }

  ops.forEach(function (o) {
    var pos = o.lista[o.lista.length - 1].plano, dias = diasTotal - pos.inicio;
    function cen(id) { return o.lista.filter(function (c) { return c.id === id; })[0].plano; }
    function fim(id) { return data(cen(id).fim); }
    function maximo(id) { return brl0.format(cen(id).cheio); }
    var acumulado = soma(pos.dias.slice(0, pos.fim + 1), Number);
    o.aba = o.nome.toLowerCase().replace(/\s+/g, "-");
    o.v = {
      mercado: o.mercado,
      cpl: brl2.format(o.cpl),
      cplLimite: brl2.format(o.cpl * 1.1),
      custoUnico: brl2.format(o.cpl / regras.leadsUnicos),
      perda: brl2.format(o.cpl * (1 - regras.toleranciaFunil)),
      dgen50: brl2.format(cplDgen(o, 0.5)),
      maxNegativo: maximo("negativo"), maxBase: maximo("base"),
      inicio: brl0.format(o.inicioDia),
      dataInicio: data(pos.inicio),
      metaDiaria: brl0.format(o.metaDiaria),
      acumulado: brl0.format(acumulado),
      acumuladoPct: pct.format(acumulado / o.investimento),
      restante: brl0.format(o.investimento - acumulado),
      mediaMinimo: brl0.format(o.investimento * regras.pisoInvestimento / dias),
      mediaMeta: brl0.format(o.investimento / dias),
      fimNegativo: fim("negativo"), fimBase: fim("base"), fimPositivo: fim("positivo")
    };
  });

  // ---------- aba geral ----------
  function link(o) {
    return '<th scope="row"><span class="op-dot c-' + esc(o.cor) + '" aria-hidden="true"></span><a href="#' + o.aba + '">' + esc(o.nome) +
      '</a><span class="op-market">' + esc(o.mercado) + "</span></th>";
  }

  $("goals-body").innerHTML = ops.map(function (o) {
    return "<tr>" + link(o) +
      num(brl0.format(o.investimento)) +
      num(brl0.format(o.investimento * regras.pisoInvestimento)) +
      num(brl2.format(o.cpl)) +
      num(int.format(o.leads)) +
      num(int.format(unicos(o))) + "</tr>";
  }).join("");
  $("goals-foot").innerHTML = linhaTotal([
    brl0.format(investimento),
    brl0.format(investimento * regras.pisoInvestimento),
    "—",
    int.format(soma(ops, function (o) { return o.leads; })),
    int.format(leadsUnicos)
  ]);
  $("notes").innerHTML = itens(ops.filter(function (o) { return o.nota; }).map(function (o) { return o.nome + ": " + o.nota; }));

  var cabecaCenarios = "<tr><td></td>" + cenarios.map(function (c) { return '<th scope="col">' + esc(c.nome) + "</th>"; }).join("") + "</tr>";
  function linhasCenario(itensLinha, colunasCenario) {
    return itensLinha.map(function (l) {
      return '<tr><th scope="row">' + esc(l[0]) + "</th>" + colunasCenario.map(function (c) { return "<td>" + l[1](c) + "</td>"; }).join("") + "</tr>";
    }).join("");
  }
  function linhaRetorno(c) { return "<strong>" + esc(c.retorno) + "</strong>"; }

  $("rules-head").innerHTML = cabecaCenarios;
  $("rules-body").innerHTML = linhasCenario([
    ["Retorno do funil inicial", linhaRetorno],
    ["Investimento no trimestre", function (c) { return pct.format(c.verba) + " da meta da operação"; }],
    ["Diário máximo atingido em", function (c) { return "<strong>" + data(dia(c.metaEm)) + "</strong>"; }],
    ["Investimento total completado em", function () { return "<strong>" + data(diasTotal - 1) + "</strong>"; }],
    ["Condução", function (c) { return esc(c.conducao); }]
  ], cenarios);

  $("speed-body").innerHTML = regras.faixas.map(function (f, k) {
    var fim = k === regras.faixas.length - 1 ? "Manter o investimento estável até o fim do trimestre" : "Estabilização de 3 a 5 dias antes da etapa seguinte";
    return '<tr><th scope="row">' + esc(f.nome) + "</th><td>" + esc(f.descricao) + "</td><td>" + fim + "</td></tr>";
  }).join("");

  $("overview-head").innerHTML = '<tr><th scope="col">Operação</th><th scope="col" class="num">Diário inicial</th>' + cenarios.map(function (c) {
    return '<th scope="col" class="num">' + esc(c.nome) + '<span class="th-sub">diário máximo</span></th>';
  }).join("") + "</tr>";
  $("overview-body").innerHTML = ops.map(function (o) {
    return "<tr>" + link(o) + num(o.v.inicio + sub("em " + o.v.dataInicio)) + o.lista.map(function (c) {
      return num(brl0.format(c.plano.cheio) + sub("em " + data(c.plano.fim)));
    }).join("") + "</tr>";
  }).join("");

  var camposKpi = ["kpi", "oque", "controle", "referencia"], camposMedida = ["medida", "conta", "alerta"], camposCausa = ["causa", "acao", "depende"];
  $("kpis-body").innerHTML = tabela(null, "kpis", camposKpi);
  $("decisions").innerHTML = criterios(null);
  $("channels-body").innerHTML = linhas(plano.canais, ["canal", "papel", "teste"]);
  $("track-body").innerHTML = tabela(null, "unicosAcompanhar", camposMedida);
  $("keep-body").innerHTML = tabela(null, "unicosManter", camposCausa);

  function colunaCpl(nome, sob) { return '<th scope="col" class="num">' + nome + '<span class="th-sub">' + sob + "</span></th>"; }
  var retornoMeta = "retorno de " + pct.format(regras.toleranciaFunil);
  $("dgen-head").innerHTML = '<tr><th scope="col">Operação</th>' + colunaCpl("Display", retornoMeta) + colunaCpl("Shorts", retornoMeta) + plano.dgenRetornos.map(function (r) {
    return colunaCpl(r >= plano.displayRetornoMinimo ? "Display ou Shorts" : "Shorts", "retorno de " + pct.format(r));
  }).join("") + "</tr>";
  function linhaDgen(o) {
    return "<tr>" + nomeOp(o) + num(brl2.format(o.cpl)) + num(brl2.format(o.cpl * (1 - plano.shortsAbaixo))) +
      plano.dgenRetornos.map(function (r) { return num(brl2.format(cplDgen(o, r))); }).join("") + "</tr>";
  }
  $("dgen-body").innerHTML = ops.map(linhaDgen).join("");

  $("stage-head").innerHTML = colunas("Operação", meses, function (m) { return esc(m.nome); });
  function linhaEtapa(o) { return "<tr>" + nomeOp(o) + o.dgen.map(function (t) { return num(esc(t)); }).join("") + "</tr>"; }
  $("stage-body").innerHTML = ops.map(linhaEtapa).join("");

  $("unique-head").innerHTML = colunas("Custo por lead único", plano.taxasUnicos, function (t) { return pct.format(t) + " únicos"; });
  function linhaUnico(o) {
    return "<tr>" + nomeOp(o) + plano.taxasUnicos.map(function (t) { return num(brl2.format(o.cpl / t)); }).join("") + "</tr>";
  }
  $("unique-body").innerHTML = ops.map(linhaUnico).join("");

  // ---------- aba da operação ----------
  var atual;

  // Menor passo "redondo" (1, 2 ou 5 × 10ⁿ) que cobre o valor com até 5 linhas.
  function passo(max) {
    var base = Math.pow(10, Math.floor(Math.log(max / 5) / Math.LN10));
    return [1, 2, 5, 10].map(function (k) { return k * base; }).filter(function (p) { return p * 5 >= max; })[0];
  }

  // ---------- gráfico com os períodos do cenário selecionado ----------
  var ativo = "positivo";

  // Períodos de um cenário, em ordem: aumento, estabilização, aumento... até a manutenção final.
  function periodos(c) {
    var lista = [], etapas = c.plano.etapas;
    etapas.forEach(function (e, i) {
      var prox = etapas[i + 1];
      lista.push({ sobe: true, ini: i ? e.ini + 1 : e.ini, fim: e.fim, de: e.de, ate: e.ate, aumentos: e.fim - e.ini });
      lista.push({ final: !prox, ini: e.fim + 1, fim: prox ? prox.ini : diasTotal - 1, de: e.ate, ate: e.ate });
    });
    return lista;
  }

  function desenhar() {
    var box = $("ramp-chart"), W = box.clientWidth, H = 340, largo = W >= 640;
    var m = { t: 40, r: 20, b: 34, l: 56 }, w = W - m.l - m.r, h = H - m.t - m.b;
    var p = passo(atual.metaDiaria), topo = Math.ceil(atual.metaDiaria / p) * p;
    var sel = atual.lista.filter(function (c) { return c.id === ativo; })[0];
    function x(d) { return m.l + w * d / (diasTotal - 1); }
    function y(v) { return m.t + h * (1 - v / topo); }
    function rotulo(d, v, texto) {
      var px = x(d), fim = px + 70 > W;
      return '<text class="mark" text-anchor="' + (fim ? "end" : "middle") + '" x="' + (fim ? W - 4 : px) + '" y="' + (y(v) - 14) + '">' + texto + "</text>";
    }
    var svg = "";
    periodos(sel).forEach(function (s, i) {
      var a = x(s.sobe && !i ? s.ini : s.ini - 1), b = x(s.fim);
      if (!s.sobe) svg += '<rect class="hold" x="' + a + '" y="' + (m.t - 12) + '" width="' + (b - a) + '" height="' + (h + 12) + '"/>';
      svg += '<text class="step" text-anchor="middle" x="' + (a + b) / 2 + '" y="' + (m.t - 20) + '">' + (i + 1) + "</text>";
    });
    for (var g = 0; g <= topo; g += p) {
      svg += '<line class="grid" x1="' + m.l + '" x2="' + (m.l + w) + '" y1="' + y(g) + '" y2="' + y(g) + '"/>' +
        '<text x="' + (m.l - 10) + '" y="' + (y(g) + 4) + '" text-anchor="end">' + int.format(g) + "</text>";
    }
    semanas.forEach(function (s, i) {
      if (!largo && i % 3) return;
      svg += '<text x="' + x(s.ini) + '" y="' + (H - 10) + '" text-anchor="middle">' + data(s.ini) + "</text>";
    });
    atual.lista.filter(function (c) { return c !== sel; }).concat(sel).forEach(function (c) {
      var on = c === sel ? " on" : "";
      svg += '<polyline class="line' + on + '" points="' + c.plano.dias.map(function (v, d) { return v ? x(d) + "," + y(v) : ""; }).filter(Boolean).join(" ") + '"/>';
      if (!on) {
        svg += '<text class="other" text-anchor="end" x="' + (m.l + w) + '" y="' + (y(c.plano.cheio) - 9) + '">' + esc(c.nome) + "</text>";
        return;
      }
      c.plano.etapas.forEach(function (e, i) {
        var ultima = i === c.plano.etapas.length - 1;
        svg += '<circle class="stop on" cx="' + x(e.fim) + '" cy="' + y(e.ate) + '" r="5"/>';
        if (largo || ultima) svg += rotulo(e.fim, e.ate, brl0.format(e.ate));
      });
    });
    svg += '<g class="cursor" visibility="hidden"><line y1="' + m.t + '" y2="' + (m.t + h) + '"/></g>';
    box.innerHTML = '<svg width="' + W + '" height="' + H + '" role="img" aria-label="Investimento diário da operação ' + esc(atual.nome) + ' no cenário ' + esc(sel.nome) + ', comparado aos demais. Os períodos estão na tabela abaixo.">' + svg + '</svg><div class="tip" hidden></div>';

    var cur = box.querySelector(".cursor"), tip = box.querySelector(".tip");
    box.onpointermove = function (e) {
      var px = e.clientX - box.getBoundingClientRect().left;
      var i = Math.max(0, Math.min(diasTotal - 1, Math.round((px - m.l) / w * (diasTotal - 1))));
      var v = sel.plano.dias[i], antes = sel.plano.dias[i - 1];
      cur.setAttribute("visibility", "visible");
      cur.setAttribute("transform", "translate(" + x(i) + ",0)");
      tip.hidden = false;
      tip.innerHTML = "<strong>" + data(i) + " · " + esc(sel.nome) + "</strong>" + (!v ? "Sem investimento" :
        "<span>Investimento<b>" + brl0.format(v) + "</b></span><span>Aumento no dia<b>" + (antes && v - antes > 0.5 ? "+ " + brl0.format(v - antes) + " (" + pct1.format(v / antes - 1) + ")" : "—") + "</b></span>");
      tip.style.left = Math.min(Math.max(0, x(i) + (x(i) > W / 2 ? -tip.offsetWidth - 14 : 14)), W - tip.offsetWidth) + "px";
    };
    box.onpointerleave = function () { cur.setAttribute("visibility", "hidden"); tip.hidden = true; };

    $("scenario-buttons").innerHTML = atual.lista.slice().reverse().map(function (c) {
      return '<button type="button" data-cenario="' + c.id + '" aria-pressed="' + (c === sel) + '">' + esc(c.nome) + "</button>";
    }).join("");
    $("steps-body").innerHTML = periodos(sel).map(function (s, i) {
      var n = s.fim - s.ini + 1;
      return "<tr" + (s.sobe ? "" : ' class="pause"') + '><th scope="row"><span class="step-n">' + (i + 1) + "</span> " + data(s.ini) + " a " + data(s.fim) + sub(n + (n > 1 ? " dias" : " dia")) + "</th>" +
        "<td>" + (s.sobe ? "Aumentar todos os dias" : s.final ? "Manter até o fim do trimestre" : "Manter e verificar os indicadores") + "</td>" +
        num((s.sobe ? "De " + brl0.format(s.de) + " a <strong>" + brl0.format(s.ate) + "</strong>" : "<strong>" + brl0.format(s.ate) + "</strong>") + sub((s.sobe ? "chega a " : "") + pct.format(s.ate / atual.metaDiaria) + " da meta diária")) +
        num(s.sobe ? "<strong>+ " + brl0.format((s.ate - s.de) / s.aumentos) + " por dia</strong>" + sub("média de " + pct1.format(Math.pow(s.ate / s.de, 1 / s.aumentos) - 1) + " ao dia") : "Sem aumento") + "</tr>";
    }).join("");
  }
  $("scenario-buttons").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    ativo = b.dataset.cenario;
    desenhar();
    $("scenario-buttons").querySelector('[aria-pressed="true"]').focus();
  });

  $("scenario-head").innerHTML = cabecaCenarios;
  $("ramp-head").innerHTML = '<tr><th scope="col">Cenário</th><th scope="col" class="num">Diário inicial</th>' + meses.map(function (m) {
    return '<th scope="col" class="num">' + esc(m.nome) + "</th>";
  }).join("") + '<th scope="col" class="num">Trimestre</th><th scope="col" class="num">Diário máximo</th></tr>';
  $("week-head").innerHTML = colunas("R$ por dia", semanas, function (s) { return data(s.ini); });
  ["dgen-head", "stage-head", "unique-head"].forEach(function (id) { $("op-" + id).innerHTML = $(id).innerHTML; });

  function mostrarOperacao(o) {
    atual = o;
    setAll("[data-op]", o.nome);
    document.querySelectorAll("[data-v]").forEach(function (el) { el.textContent = o.v[el.dataset.v]; });

    $("op-facts").innerHTML = [
      ["Investimento meta", brl0.format(o.investimento)],
      ["Investimento mínimo", brl0.format(o.investimento * regras.pisoInvestimento)],
      ["CPL meta", o.v.cpl],
      ["Leads comprados", int.format(o.leads)],
      ["Leads únicos", int.format(unicos(o))],
      ["Meta diária", o.v.metaDiaria]
    ].map(function (f) { return "<div><dt>" + f[0] + "</dt><dd>" + f[1] + "</dd></div>"; }).join("");
    $("op-nota").textContent = o.nota || "";
    $("op-nota").hidden = !o.nota;

    $("scenario-body").innerHTML = linhasCenario([
      ["Retorno do funil inicial", linhaRetorno],
      ["CPL", function () { return o.v.cpl; }],
      ["Investimento no trimestre", function (c) { return "<strong>" + brl0.format(o.investimento * c.verba) + "</strong>" + sub(pct.format(c.verba) + " da meta da operação, completados em " + data(diasTotal - 1)); }],
      ["Leads comprados", function (c) { return int.format(o.leads * c.verba); }],
      ["Leads únicos", function (c) { return int.format(unicos(o) * c.verba); }],
      ["Aumento do investimento diário", function (c) {
        var p = c.plano, d = p.dias;
        return "Cerca de " + pct.format(d[p.inicio + 7] / d[p.inicio] - 1) + " na primeira semana" + sub("e " + pct.format(p.cheio / d[p.fim - 7] - 1) + " na última, até " + data(p.fim));
      }],
      ["Diário máximo", function (c) { return "<strong>" + brl0.format(c.plano.cheio) + "/dia</strong>" + sub("atingido em " + data(c.plano.fim)); }],
      ["Diretriz", function (c) { return esc(c.acao); }]
    ], o.lista);

    $("ramp-body").innerHTML = o.lista.map(function (c) {
      var p = c.plano;
      return '<tr><th scope="row">' + esc(c.nome) + sub(pct.format(c.verba) + " da meta") + "</th>" +
        num(brl0.format(o.inicioDia) + "/dia" + sub("a partir de " + data(p.inicio))) +
        meses.map(function (m, i) { return num(brl0.format(verbaMes(p.dias, i))); }).join("") +
        num("<strong>" + brl0.format(o.investimento * c.verba) + "</strong>" + sub(int.format(unicos(o) * c.verba) + " únicos")) +
        num(brl0.format(p.cheio) + "/dia" + sub("a partir de " + data(p.fim))) + "</tr>";
    }).join("");
    $("week-body").innerHTML = o.lista.map(function (c) {
      return '<tr><th scope="row">' + esc(c.nome) + "</th>" + semanas.map(function (s) {
        var v = c.plano.dias[s.ini];
        return num(v ? int.format(v) : "—");
      }).join("") + "</tr>";
    }).join("");

    $("op-kpis-body").innerHTML = tabela(o, "kpis", camposKpi);
    $("op-decisions").innerHTML = criterios(o);
    $("op-channels-body").innerHTML = linhas(plano.canais.map(function (c) {
      return { canal: c.canal, papel: c.papel, teste: c.teste + (o.canais[c.canal] ? " " + o.canais[c.canal] : "") };
    }), ["canal", "papel", "teste"]);
    $("op-dgen-body").innerHTML = linhaDgen(o);
    $("op-stage-body").innerHTML = linhaEtapa(o);
    $("op-track-body").innerHTML = tabela(o, "unicosAcompanhar", camposMedida);
    $("op-keep-body").innerHTML = tabela(o, "unicosManter", camposCausa);
    $("op-unique-body").innerHTML = linhaUnico(o);
    $("op-unicos-nota").textContent = o.unicosNota || "";
    $("op-lista").innerHTML = meses.map(function (m, i) {
      return '<tr><th scope="row">' + esc(m.nome) + "</th><td>" + esc(o.acoes[i]) + "</td></tr>";
    }).join("");
  }

  // ---------- abas ----------
  // Endereços: #geral, #geral/metas, #jn-us-cc, #jn-us-cc/progressao.
  var secoes = {
    geral: [["metas", "Metas"], ["cenarios", "Cenários e progressão"], ["kpis", "KPIs"], ["canais", "Display e DGEN"], ["unicos", "Leads únicos"]],
    operacao: [["metas", "Metas"], ["cenarios", "Cenários"], ["progressao", "Progressão"], ["kpis", "KPIs"], ["canais", "Display e DGEN"], ["unicos", "Leads únicos"], ["acoes", "Ações previstas"]]
  };
  var links = [], titulo = document.title, aba;

  $("tabs").innerHTML = '<a href="#geral">Geral</a>' + ops.map(function (o) {
    return '<a href="#' + o.aba + '">' + esc(o.nome) + "</a>";
  }).join("");

  function abrir() {
    var partes = location.hash.slice(1).split("/");
    var o = ops.filter(function (x) { return x.aba === partes[0]; })[0];
    var nova = o ? o.aba : "geral", prefixo = o ? "op-" : "";
    var secao = o || partes[0] === "geral" ? partes[1] : partes[0]; // aceita também os endereços antigos, como #metas

    if (nova !== aba) {
      var primeira = !aba;
      aba = nova;
      $("geral").hidden = !!o;
      $("operacao").hidden = !o;
      if (o) mostrarOperacao(o);
      atual = o;
      if (o) desenhar();
      document.title = (o ? o.nome + " · " : "") + titulo;
      $("tabs").querySelectorAll("a").forEach(function (a) {
        if (a.getAttribute("href") === "#" + aba) {
          a.setAttribute("aria-current", "page");
          a.parentNode.scrollLeft = a.offsetLeft - 16;
        } else a.removeAttribute("aria-current");
      });
      $("menu").innerHTML = secoes[o ? "operacao" : "geral"].map(function (s) {
        return '<a href="#' + aba + "/" + s[0] + '" data-alvo="' + prefixo + s[0] + '">' + s[1] + "</a>";
      }).join("");
      links = [].slice.call($("menu").children);
      // Ao trocar de aba, volta ao início dela sem esconder as abas.
      var topo = $("nav").parentNode.querySelector(".hero").offsetHeight;
      if (!primeira && window.scrollY > topo) window.scrollTo(0, topo);
    }
    var alvo = secao && $(prefixo + secao);
    if (alvo) alvo.scrollIntoView();
    marcarSecao();
  }

  function marcarSecao() {
    var ativa = null, limite = $("nav").offsetHeight + 80;
    links.forEach(function (a) { if ($(a.dataset.alvo).getBoundingClientRect().top <= limite) ativa = a; });
    // No fim da página a última seção pode ser curta demais para chegar ao topo.
    if (window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) ativa = links[links.length - 1];
    links.forEach(function (a) {
      if (a === ativa) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
  }

  // Clicar de novo no mesmo atalho não muda o endereço, mas precisa rolar até a seção.
  document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (a && a.getAttribute("href") === location.hash) { e.preventDefault(); abrir(); }
  });
  window.addEventListener("hashchange", abrir);
  window.addEventListener("scroll", marcarSecao, { passive: true });
  window.addEventListener("resize", function () { if (atual) desenhar(); marcarSecao(); });
  abrir();
  // As fontes podem mudar a altura do texto depois da abertura: reposiciona a seção de um link direto.
  if (document.fonts && location.hash.indexOf("/") > 0) {
    var mexeu = false;
    ["wheel", "touchstart", "keydown", "pointerdown"].forEach(function (t) { window.addEventListener(t, function () { mexeu = true; }, { once: true, passive: true }); });
    document.fonts.ready.then(function () { if (!mexeu) abrir(); });
  }
})();
