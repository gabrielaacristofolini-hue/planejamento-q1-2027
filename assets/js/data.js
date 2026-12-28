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
      quando: "Retorno do funil inicial abaixo de 70%",
      acao: "Aumentar o investimento apenas o necessário para atingir o mínimo e priorizar melhorias em página, monetização e e-mail."
    },
    {
      id: "base", nome: "Base", verba: 0.8, degrau: 0.15, queda: 0.6, automacao: 0.1,
      quando: "Retorno do funil inicial entre 70% e 80%",
      acao: "Aumentar o investimento semanalmente e ampliar a participação da DGEN de forma gradual."
    },
    {
      id: "positivo", nome: "Positivo", verba: 1, degrau: 0.2, queda: 0.65, automacao: 0.15,
      quando: "Retorno do funil inicial de 80% ou mais",
      acao: "Acelerar o aumento até a meta total e usar a margem de retorno para testar novos inventários de mídia."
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
      origemInicio: "Limite atual de gasto",
      foco: "Recuperar o retorno de 70% e liberar o investimento",
      hoje: "O resultado da retenção caiu em 16/12 e o retorno do funil inicial ficou abaixo de 70%. Por isso, o investimento está limitado a R$ 10 mil por dia.",
      acoes: [
        "Definir com a equipe de retenção as condições para superar esse limite. Mesmo no cenário Negativo, o investimento precisa aumentar 10% por semana.",
        "Testar o novo funil e a DGEN em Gmail fora da conta principal, que está estável.",
        "Iniciar por esta operação o uso da conversão exclusiva de leads únicos, por ter o maior volume."
      ],
      atencao: "Com o investimento mantido em R$ 10 mil por dia, o trimestre encerraria em R$ 900 mil, equivalente a 39% da meta e abaixo do mínimo de 60%."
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
      origemInicio: "Investimento recente",
      nota: "Alemanha: a meta informada foi de cerca de 20 mil leads. O valor de 20.145 resulta da divisão do investimento pelo CPL.",
      foco: "Elevar a taxa de leads únicos de cerca de 50% para 80%",
      hoje: "A retenção apresenta desempenho muito bom, e o display opera entre R$ 11 e R$ 13 por conversão. O público restrito gera leads duplicados e limita o investimento.",
      acoes: [
        "Ampliar a segmentação, com exclusão automática dos canais que convertem abaixo de 50%.",
        "Testar Shorts como fonte de leads novos com custo menor.",
        "Pausar o público restrito na madrugada local, período em que o custo por lead chega a R$ 30."
      ],
      atencao: "Se a taxa de 80% for alcançada apenas em março, a média do trimestre ficará abaixo da meta. A correção precisa ocorrer em janeiro."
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
      alerta: "Brasil: CPL em revisão, pois o cálculo considerou outro modelo de lead.",
      foco: "Corrigir o CPL de referência e estabilizar as campanhas",
      hoje: "O investimento está distribuído em cerca de 60% em display e 40% em DGEN, que ainda apresenta oscilação.",
      acoes: [
        "Recalcular o volume de leads ou o investimento após a correção do CPL.",
        "Ampliar a participação do display até que a DGEN se estabilize.",
        "Aumentar a DGEN somente se o CPL compensar o retorno menor."
      ],
      atencao: "Todos os valores do Brasil nesta página consideram o CPL de R$ 0,75 e serão atualizados após a correção."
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
      nota: "Austrália: a meta informada foi de 279 leads por dia. Pela divisão do investimento pelo CPL, a média é de 289 por dia.",
      foco: "Iniciar a operação até a terceira semana de janeiro",
      hoje: "A operação ainda não foi iniciada. Não há histórico de CPL, retorno ou leads únicos.",
      acoes: [
        "Preparar contas, funil, páginas e e-mails do primeiro dia antes do início do investimento.",
        "Iniciar com display em público aberto e testar Shorts em seguida.",
        "Medir a taxa de leads únicos desde o primeiro dia, antes de aumentar o investimento."
      ],
      atencao: "Para atingir a meta total com aumentos de até 20% por semana, a operação precisa iniciar com cerca de R$ 2 mil por dia. Cada semana de atraso exige um aumento mais acelerado."
    }
  ],

  kpis: [
    { kpi: "CPL (CPA)", oque: "Custo de cada lead comprado", controle: "Controlado pela compra", referencia: "Meta da operação. Considerado estável quando a média de 3 dias fica até 10% acima da meta" },
    { kpi: "Leads únicos", oque: "Percentual de leads que ainda não constavam na base", controle: "Controlado em parte pela compra", referencia: "80% dos leads comprados" },
    { kpi: "Ganho na queda (ROAS)", oque: "Receita do quiz e da P1 dividida pelo investimento", controle: "Depende da monetização", referencia: "Cerca de 60%" },
    { kpi: "Retorno do funil inicial", oque: "Ganho na queda somado à receita dos e-mails do primeiro dia", controle: "Depende da monetização e do e-mail", referencia: "Mínimo de 70%" }
  ],

  // Leitura de cima para baixo: vale a primeira linha que se aplicar.
  decisoes: [
    { sinal: "CPL acima da meta", significa: "O problema está na compra, etapa sob controle da equipe.", acao: "Não aumentar o investimento. Corrigir canal, público, horário ou criativo." },
    { sinal: "CPL na meta e leads únicos abaixo de 80%", significa: "O custo aparente é adequado, mas a base não cresce no ritmo previsto.", acao: "Não aumentar o investimento. Ampliar o público e excluir os contatos que já estão na base." },
    { sinal: "CPL e leads únicos na meta, com funil inicial abaixo de 70%", significa: "A compra está adequada. A queda de retorno tem origem na página ou no e-mail.", acao: "Não alterar as campanhas. Seguir o ritmo do cenário Negativo e acionar monetização e retenção." },
    { sinal: "Todos os indicadores na meta", significa: "A operação tem condições de escalar.", acao: "Aplicar o aumento semanal previsto no cenário em que a operação se encontra." }
  ],

  canais: [
    { canal: "Display", papel: "Sustenta o volume e a estabilidade do CPL", teste: "Público aberto, com exclusão automática dos canais de baixo desempenho" },
    { canal: "DGEN em Gmail", papel: "Complementa o volume do display", teste: "Campanha própria, fora da conta principal" },
    { canal: "DGEN em Shorts", papel: "Busca leads novos com custo menor", teste: "Início por Alemanha e Austrália" },
    { canal: "Pesquisa", papel: "Reativa contatos que deixaram de interagir com os e-mails", teste: "Participação reduzida no investimento. Em público aberto, a concorrência com bancos eleva o custo" }
  ],
  // Retorno no funil inicial usado para calcular o CPL máximo em DGEN.
  dgenRetornos: [0.6, 0.5, 0.4],
  dgenFases: [
    { quando: "Janeiro", titulo: "Teste com até 15% do investimento", texto: "Gmail e Shorts em campanhas separadas, para identificar qual deles apresenta o menor custo por lead. O Brasil, que já opera com cerca de 40% em DGEN, mantém a participação atual." },
    { quando: "Fevereiro", titulo: "Ampliação para até 30%", texto: "Somente nas campanhas com CPL abaixo do máximo indicado na tabela e taxa de leads únicos igual ou superior à do display." },
    { quando: "Março", titulo: "Ampliação para até 40%", texto: "Somente se a operação mantiver 70% de retorno no funil inicial. Em caso de queda, a participação da DGEN é a primeira a ser reduzida." }
  ],

  taxasUnicos: [0.8, 0.7, 0.6, 0.5],
  unicosAcompanhar: [
    { medida: "Taxa de leads únicos", conta: "Leads únicos ÷ leads comprados", alerta: "Abaixo de 80% por 3 dias consecutivos" },
    { medida: "Custo por lead único", conta: "Investimento ÷ leads únicos", alerta: "Acima do valor indicado para 80% na tabela abaixo" },
    { medida: "Conversões do Google e leads na base", conta: "Conversões no Google ÷ leads comprados registrados na base", alerta: "Diferença superior a 10%" }
  ],
  unicosManter: [
    { causa: "Público muito restrito", acao: "Ampliar a segmentação antes de aumentar o investimento. É a principal hipótese para a Alemanha.", depende: "Compra" },
    { causa: "Anúncios exibidos a contatos que já estão na base", acao: "Excluir das campanhas de compra a lista de contatos existentes, com atualização semanal.", depende: "Retenção" },
    { causa: "Otimização do Google baseada em qualquer lead", acao: "Criar uma conversão exclusiva para leads únicos, inicialmente apenas para observação e, depois, como meta das campanhas.", depende: "Tecnologia" },
    { causa: "Reativação contabilizada junto com a compra", acao: "Medir separadamente as campanhas de reativação, para que não reduzam a taxa.", depende: "Compra" }
  ],

  frentes: [
    { frente: "Corrigir o CPL do Brasil", porque: "Sem a correção, o investimento e o volume de leads da operação não são confiáveis.", depende: "Revisão da meta", quando: "Antes de janeiro" },
    { frente: "Definir a liberação do investimento nos EUA", porque: "Com o limite atual de R$ 10 mil por dia, a operação não atinge o investimento mínimo.", depende: "Gestão e retenção", quando: "Antes de janeiro" },
    { frente: "Validar os dados de retorno diário", porque: "O BI apresenta conta com gasto e sem receita. A definição do cenário depende desse indicador.", depende: "Dados", quando: "Início de janeiro" },
    { frente: "Conciliar conversões do Google e leads comprados", porque: "Na Alemanha, os dois volumes aparentam divergência.", depende: "Compra e dados", quando: "Início de janeiro" },
    { frente: "Criar a conversão exclusiva de leads únicos", porque: "Direciona a otimização do Google para leads novos. A API que identifica duplicados foi alterada.", depende: "Tecnologia", quando: "Janeiro" },
    { frente: "Criar listas de exclusão e de reativação", porque: "Separam os contatos por interação com os e-mails em 30, 90 e 180 dias.", depende: "Retenção", quando: "Janeiro" },
    { frente: "Liberar contas reserva", porque: "Contas novas já apresentaram bloqueio. Durante a escala, isso pode interromper a operação.", depende: "Liberação de contas", quando: "Janeiro" },
    { frente: "Aprovar anúncios em HTML5", porque: "Ampliam os formatos disponíveis em display. O teste inicial será em uma conta secundária.", depende: "Aprovação do Google", quando: "Janeiro" }
  ]
};
