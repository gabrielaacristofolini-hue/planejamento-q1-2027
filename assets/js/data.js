/*
 * Fonte única do planejamento.
 * Edite só este arquivo para atualizar números e textos: totais, semanas, meses e limites são calculados a partir daqui.
 */
window.PLANO = {
  inicio: "2027-01-01",
  meses: [
    { nome: "Janeiro", dias: 31 },
    { nome: "Fevereiro", dias: 28 },
    { nome: "Março", dias: 31 }
  ],

  regras: {
    pisoInvestimento: 0.6, // investimento mínimo aceitável = 60% da meta
    leadsUnicos: 0.8,      // 80% dos leads comprados precisam ser únicos
    toleranciaFunil: 0.7   // ganho mínimo no funil inicial (queda + automação do dia)
  },

  // verba = parte da meta de investimento; degrau = aumento máximo da verba diária por semana.
  // O CPL fica na meta em todos. O que muda é o retorno e, com ele, até onde a verba sobe.
  cenarios: [
    {
      id: "negativo", nome: "Negativo", verba: 0.6, degrau: 0.1, queda: 0.5, automacao: 0.1,
      quando: "Funil inicial abaixo de 70%",
      acao: "Subir só o necessário para entregar o mínimo e concentrar esforço em página, monetização e e-mail."
    },
    {
      id: "base", nome: "Base", verba: 0.8, degrau: 0.15, queda: 0.6, automacao: 0.1,
      quando: "Funil inicial entre 70% e 80%",
      acao: "Subir um degrau por semana e abrir espaço para DGEN aos poucos."
    },
    {
      id: "positivo", nome: "Positivo", verba: 1, degrau: 0.2, queda: 0.65, automacao: 0.15,
      quando: "Funil inicial em 80% ou mais",
      acao: "Acelerar até a meta cheia e usar a folga de retorno para testar mais inventário."
    }
  ],
  cenarioInicial: "base",

  // inicioDia = verba diária na primeira semana; semanaInicio = semana do trimestre em que começa a gastar.
  operacoes: [
    {
      nome: "JN US CC",
      mercado: "Estados Unidos",
      cor: "verde",
      investimento: 2325000,
      cpl: 7.75,
      leads: 300000,
      inicioDia: 10000,
      semanaInicio: 1,
      origemInicio: "Limite de gasto atual",
      foco: "Voltar aos 70% e destravar a verba",
      hoje: "A retenção caiu em 16/12 e o funil inicial ficou abaixo de 70%. Por isso o gasto está segurado em 10 mil.",
      acoes: [
        "Combinar com a retenção como sair dos 10 mil. Até no cenário Negativo a verba precisa subir 10% por semana.",
        "Rodar o funil novo e a DGEN em Gmail fora da conta principal, que está estável.",
        "Ser a primeira a usar a conversão só de lead único, por ter o maior volume."
      ],
      atencao: "Se a verba ficar parada em 10 mil por dia, o trimestre fecha em R$ 900 mil: 39% da meta, abaixo do mínimo de 60%."
    },
    {
      nome: "JN DE CC",
      mercado: "Alemanha",
      cor: "roxo",
      investimento: 261885,
      cpl: 13,
      leads: 20145,
      inicioDia: 1000,
      semanaInicio: 1,
      origemInicio: "Gasto recente por dia",
      nota: "Alemanha: a meta foi passada como cerca de 20 mil leads. 20.145 é o investimento dividido pelo CPL.",
      foco: "Levar os leads únicos de cerca de 50% para 80%",
      hoje: "A retenção está muito boa e o display roda entre R$ 11 e R$ 13 por conversão. O público fechado repete lead e limita o gasto.",
      acoes: [
        "Abrir a segmentação, com exclusão automática dos canais que convertem abaixo de 50%.",
        "Testar Shorts como fonte de lead novo e mais barato.",
        "Tirar o público fechado da madrugada local, quando o lead chega a R$ 30."
      ],
      atencao: "Se a taxa de únicos só chegar a 80% em março, a média do trimestre fica abaixo da meta. A correção precisa vir em janeiro."
    },
    {
      nome: "MG BR CC",
      mercado: "Brasil",
      cor: "laranja",
      investimento: 168750,
      cpl: 0.75,
      leads: 225000,
      inicioDia: 750,
      semanaInicio: 1,
      origemInicio: "Proposta, a confirmar",
      alerta: "Brasil: CPL em revisão, porque o cálculo considerou outro modelo de lead.",
      foco: "Fechar o CPL certo e estabilizar as campanhas",
      hoje: "As campanhas seguem perto de 60% display e 40% DGEN, e a DGEN ainda oscila.",
      acoes: [
        "Recalcular leads ou verba assim que o CPL for corrigido.",
        "Dar mais volume ao display enquanto a DGEN não estabilizar.",
        "Só aumentar a DGEN se o CPL compensar o retorno menor."
      ],
      atencao: "Todos os números do Brasil nesta página usam o CPL de R$ 0,75 e mudam quando ele for corrigido."
    },
    {
      nome: "JN AU CC",
      mercado: "Austrália",
      cor: "grafite",
      investimento: 337818,
      cpl: 13,
      leads: 25986,
      inicioDia: 2000,
      semanaInicio: 3,
      origemInicio: "Proposta, a confirmar",
      status: "A iniciar",
      nota: "Austrália: a meta foi passada como 279 leads por dia. Pelo investimento dividido pelo CPL, a média é de 289 por dia.",
      foco: "Entrar no ar até a terceira semana de janeiro",
      hoje: "A operação ainda não começou. Não há histórico de CPL, retorno ou leads únicos.",
      acoes: [
        "Preparar contas, funil, páginas e os e-mails do primeiro dia antes de gastar.",
        "Começar por display aberto e testar Shorts em seguida.",
        "Medir leads únicos desde o primeiro dia, antes de escalar."
      ],
      atencao: "Para chegar à meta cheia sem degraus acima de 20%, ela precisa entrar já com cerca de R$ 2 mil por dia. Cada semana de atraso encarece a subida."
    }
  ],

  kpis: [
    { kpi: "CPL (CPA)", oque: "Quanto custa cada lead comprado", controle: "Controlamos na compra", referencia: "Meta da operação. Estável = média de 3 dias até 10% acima dela" },
    { kpi: "Leads únicos", oque: "Parte dos leads que ainda não estava na base", controle: "Controlamos em parte", referencia: "80% dos leads comprados" },
    { kpi: "Ganho na queda (ROAS)", oque: "Receita do quiz e da P1 ÷ investimento", controle: "Oscila com a monetização", referencia: "Em torno de 60%" },
    { kpi: "Ganho no funil inicial", oque: "Ganho na queda + e-mails do primeiro dia", controle: "Oscila com a queda e o e-mail", referencia: "Tolerância até 70%" }
  ],

  // Leitura de cima para baixo: vale a primeira linha que se aplicar.
  decisoes: [
    { sinal: "CPL acima da meta", significa: "O problema está na compra, que é a parte que controlamos.", acao: "Não subir. Corrigir canal, público, horário ou criativo." },
    { sinal: "CPL na meta, únicos abaixo de 80%", significa: "O lead parece barato, mas a base não cresce.", acao: "Não subir. Abrir o público e excluir quem já está na base." },
    { sinal: "CPL e únicos na meta, funil inicial abaixo de 70%", significa: "A compra está certa. O retorno caiu na página ou no e-mail.", acao: "Não mexer nas campanhas. Seguir o ritmo do cenário Negativo e acionar monetização e retenção." },
    { sinal: "Tudo na meta", significa: "Há espaço para escalar.", acao: "Subir o degrau semanal do cenário em que a operação está." }
  ],

  canais: [
    { canal: "Display", papel: "Base do volume e do CPL estável", teste: "Público aberto, com exclusão automática dos canais ruins" },
    { canal: "DGEN em Gmail", papel: "Volume extra além do display", teste: "Campanha própria, fora da conta principal" },
    { canal: "DGEN em Shorts", papel: "Lead novo e mais barato", teste: "Começar por Alemanha e Austrália" },
    { canal: "Pesquisa", papel: "Só reativar quem parou de interagir com os e-mails", teste: "Fatia pequena da verba. Aberta, disputa com banco e fica cara" }
  ],
  // Ganho no funil inicial usado para calcular até quanto pagar por lead em DGEN.
  dgenRetornos: [0.6, 0.5, 0.4],
  dgenFases: [
    { quando: "Janeiro", titulo: "Testar com até 15% da verba", texto: "Gmail e Shorts em campanhas separadas, para saber qual dos dois traz lead barato. O Brasil já está perto de 40% e só segura." },
    { quando: "Fevereiro", titulo: "Subir para até 30%", texto: "Só o que ficou abaixo do CPL máximo da tabela, com taxa de únicos igual ou melhor que a do display." },
    { quando: "Março", titulo: "Chegar a até 40%", texto: "Só se a operação inteira continuar fechando em 70% no funil inicial. Se cair, a fatia da DGEN é a primeira a voltar." }
  ],

  taxasUnicos: [0.8, 0.7, 0.6, 0.5],
  unicosAcompanhar: [
    { medida: "Taxa de únicos", conta: "Leads únicos ÷ leads comprados", alerta: "Abaixo de 80% por 3 dias seguidos" },
    { medida: "Custo por lead único", conta: "Investimento ÷ leads únicos", alerta: "Acima do valor da coluna de 80% na tabela abaixo" },
    { medida: "Google × base", conta: "Conversões no Google ÷ leads comprados na base", alerta: "Diferença maior que 10%" }
  ],
  unicosManter: [
    { causa: "Público fechado demais", acao: "Abrir a segmentação antes de subir verba. É a principal suspeita na Alemanha.", depende: "Compra" },
    { causa: "Quem já está na base vê o anúncio de novo", acao: "Excluir das campanhas de compra a lista de quem já é lead, atualizada toda semana.", depende: "Retenção" },
    { causa: "O Google aprende com qualquer lead", acao: "Criar uma conversão só para lead único. Primeiro só para observar; depois, como meta das campanhas.", depende: "Tecnologia" },
    { causa: "Reativação misturada com compra", acao: "Medir à parte as campanhas para quem já foi lead, para não derrubar a taxa.", depende: "Compra" }
  ],

  frentes: [
    { frente: "Corrigir o CPL do Brasil", porque: "Sem ele, verba e volume de leads do Brasil não são confiáveis.", depende: "Revisão da meta", quando: "Antes de janeiro" },
    { frente: "Definir quando os EUA saem dos 10 mil", porque: "Parada nesse valor, a operação não chega nem ao mínimo.", depende: "Gestão e retenção", quando: "Antes de janeiro" },
    { frente: "Confiar no retorno diário", porque: "O BI mostra conta com gasto e sem receita. O cenário é decidido por esse número.", depende: "Dados", quando: "Início de janeiro" },
    { frente: "Bater conversão do Google com lead comprado", porque: "Na Alemanha os dois volumes parecem diferentes.", depende: "Compra e dados", quando: "Início de janeiro" },
    { frente: "Conversão só de lead único", porque: "Ensina o Google a buscar lead novo. A API que avisa o duplicado mudou.", depende: "Tecnologia", quando: "Janeiro" },
    { frente: "Listas de exclusão e de reativação", porque: "Separa quem interagiu ou não com os e-mails em 30, 90 e 180 dias.", depende: "Retenção", quando: "Janeiro" },
    { frente: "Contas reserva liberadas", porque: "Contas novas já travaram. Na escala, isso para a operação.", depende: "Liberação de contas", quando: "Janeiro" },
    { frente: "Anúncios HTML5", porque: "Abre mais formatos no display. Testar primeiro em uma conta secundária.", depende: "Aprovação do Google", quando: "Janeiro" }
  ]
};
