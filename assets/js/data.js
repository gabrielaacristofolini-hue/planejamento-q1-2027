/*
 * Fonte única dos números do planejamento.
 * Edite só este arquivo para atualizar metas: o restante do site é calculado a partir daqui.
 */
window.PLANO = {
  periodo: {
    label: "Q1 2027",
    inicio: "2027-01-01",
    fim: "2027-03-31",
    dias: 90 // jan 31 + fev 28 + mar 31
  },

  regras: {
    pisoInvestimento: 0.6, // investimento mínimo aceitável = 60% da meta
    leadsUnicos: 0.8,      // 80% dos leads comprados precisam ser únicos
    roasFunilInicial: 0.7  // ROAS mínimo no funil inicial (receita do próprio dia)
  },

  operacoes: [
    {
      id: "us",
      nome: "JN US CC",
      mercado: "Estados Unidos",
      cor: "verde",
      investimento: 2325000,
      cpl: 7.75,
      leads: 300000,
      status: "Ativa"
    },
    {
      id: "de",
      nome: "JN DE CC",
      mercado: "Alemanha",
      cor: "roxo",
      investimento: 261885,
      cpl: 13,
      leads: 20145,
      status: "Ativa",
      nota: "Meta anotada como ~20 mil leads; 20.145 = investimento ÷ CPL."
    },
    {
      id: "br",
      nome: "MG BR CC",
      mercado: "Brasil",
      cor: "laranja",
      investimento: 168750,
      cpl: 0.75,
      leads: 225000,
      status: "Ativa",
      alerta: "CPL em revisão: o cálculo considerou outro modelo de lead."
    },
    {
      id: "au",
      nome: "JN AU CC",
      mercado: "Austrália",
      cor: "grafite",
      investimento: 337818,
      cpl: 13,
      leads: 25986,
      status: "A iniciar",
      nota: "Meta informada: 279 leads/dia. Pela verba ÷ CPL, a média é 289/dia."
    }
  ]
};
