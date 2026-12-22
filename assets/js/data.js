/*
 * Fonte única do planejamento.
 * Edite só este arquivo para atualizar números e textos: o restante do site é calculado a partir daqui.
 */
window.PLANO = {
  periodo: {
    dias: 90,
    meses: [
      { nome: "Janeiro", dias: 31, fase: "Arrumar e testar" },
      { nome: "Fevereiro", dias: 28, fase: "Escalar o que passou" },
      { nome: "Março", dias: 31, fase: "Volume cheio" }
    ]
  },

  regras: {
    pisoInvestimento: 0.6, // investimento mínimo aceitável = 60% da meta
    leadsUnicos: 0.8,      // 80% dos leads comprados precisam ser únicos
    ganhoNaQueda: 0.6,     // retorno no próprio funil de compra (quiz + P1), sem retenção
    automacaoDia: 0.1      // retorno dos e-mails do primeiro dia
    // meta do dia = ganhoNaQueda + automacaoDia = 70%
  },

  // Parte da meta de investimento gasta em cada cenário.
  cenarios: [
    { id: "piso", nome: "Piso", pct: 0.6 },
    { id: "base", nome: "Base", pct: 0.8 },
    { id: "meta", nome: "Meta", pct: 1 }
  ],
  cenarioInicial: "base",

  // curva = quanto da verba do trimestre entra em janeiro, fevereiro e março (soma 1).
  operacoes: [
    {
      nome: "JN US CC",
      mercado: "Estados Unidos",
      cor: "verde",
      investimento: 2325000,
      cpl: 7.75,
      leads: 300000,
      curva: [0.25, 0.33, 0.42],
      foco: "Voltar aos 70% antes de subir verba",
      hoje: "A retenção caiu em 16/12 e o retorno do dia ficou abaixo de 70%.",
      acoes: [
        "Segurar o gasto enquanto o retorno do dia estiver abaixo da meta.",
        "Rodar o funil novo e comparar com o atual.",
        "Ser a primeira a receber a conversão só de lead único, por ter o maior volume."
      ]
    },
    {
      nome: "JN DE CC",
      mercado: "Alemanha",
      cor: "roxo",
      investimento: 261885,
      cpl: 13,
      leads: 20145,
      curva: [0.25, 0.33, 0.42],
      nota: "Meta anotada como ~20 mil leads; 20.145 = investimento ÷ CPL.",
      foco: "Levar os leads únicos de cerca de 50% para 80%",
      hoje: "Retenção boa e display com CPL de R$ 11 a R$ 13, mas muito duplicado e dificuldade de gastar mais.",
      acoes: [
        "Abrir a segmentação, com exclusão automática dos canais que convertem abaixo de 50%.",
        "Testar vídeo e Shorts como segundo inventário.",
        "Não rodar público fechado na madrugada local."
      ]
    },
    {
      nome: "MG BR CC",
      mercado: "Brasil",
      cor: "laranja",
      investimento: 168750,
      cpl: 0.75,
      leads: 225000,
      curva: [0.3, 0.32, 0.38],
      alerta: "CPL em revisão: o cálculo considerou outro modelo de lead.",
      foco: "Fechar o CPL certo e estabilizar as campanhas",
      hoje: "O CPL de R$ 0,75 está em revisão, então o volume de leads ainda pode mudar.",
      acoes: [
        "Começar com 60% da verba em display e 40% em geração de demanda.",
        "Aumentar a parte de display se a geração de demanda continuar oscilando.",
        "Recalcular a meta de leads assim que o CPL for corrigido."
      ]
    },
    {
      nome: "JN AU CC",
      mercado: "Austrália",
      cor: "grafite",
      investimento: 337818,
      cpl: 13,
      leads: 25986,
      status: "A iniciar",
      curva: [0.15, 0.35, 0.5],
      nota: "Meta informada: 279 leads/dia. Pela verba ÷ CPL, a média é 289/dia.",
      foco: "Colocar no ar em janeiro com verba pequena",
      hoje: "A operação ainda não começou.",
      acoes: [
        "Preparar conta, funil, páginas e os e-mails do primeiro dia.",
        "Começar por display e testar vídeo e Shorts em seguida.",
        "Escalar em fevereiro só se bater 70% de retorno e 80% de únicos."
      ]
    }
  ],

  // Leitura diária: retorno do dia, ganho na queda e leads únicos.
  decisoes: [
    { sinal: "Retorno do dia ≥ 70% e únicos ≥ 80%", leitura: "Está saudável", acao: "Subir a verba em degraus." },
    { sinal: "Retorno do dia ≥ 70% e únicos < 80%", leitura: "Paga a conta, mas não cresce a base", acao: "Manter a verba, abrir o público e excluir quem já está na base." },
    { sinal: "Retorno do dia < 70% e queda ≥ 60%", leitura: "A compra está boa, o e-mail do dia não", acao: "Segurar a verba e revisar a automação." },
    { sinal: "Retorno do dia < 70% e queda < 60%", leitura: "O problema começa na compra ou na página", acao: "Segurar a verba e corrigir CPL, canais e página." }
  ],

  frentes: [
    { frente: "Corrigir o CPL do Brasil", depende: "Revisão da meta", quando: "Antes de janeiro" },
    { frente: "Acompanhar queda, automação e únicos por dia", depende: "BI: há conta com gasto e sem receita", quando: "Início de janeiro" },
    { frente: "Enviar ao Google só a conversão de lead único", depende: "Tecnologia: resposta de duplicado da API", quando: "Janeiro" },
    { frente: "Excluir a base atual das campanhas de compra", depende: "Listas de e-mail atualizadas", quando: "Janeiro" },
    { frente: "Liberar anúncios HTML5", depende: "Aprovação em uma conta de teste", quando: "Janeiro" },
    { frente: "Reativar quem não interage com e-mail, via Shorts e pesquisa", depende: "Listas de 30, 90 e 180 dias e verba pequena", quando: "Fevereiro" }
  ]
};
