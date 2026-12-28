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
    toleranciaFunil: 0.7,   // ganho mínimo no funil inicial (queda + automação do dia)
    // Progressão: faixas da meta diária. ritmo = velocidade do aumento em R$ por dia, em relação à primeira faixa.
    faixas: [
      { ate: 0.5, ritmo: 1, nome: "Etapa 1 · até 50% da meta diária", descricao: "Aumento mais rápido" },
      { ate: 0.8, ritmo: 0.75, nome: "Etapa 2 · de 50% a 80%", descricao: "Aumento 25% mais lento que na etapa 1" },
      { ate: 1, ritmo: 0.5, nome: "Etapa 3 · de 80% a 100%", descricao: "Aumento 50% mais lento que na etapa 1" }
    ],
    diasEstaveis: 4 // período de 3 a 5 dias; o cálculo usa 4. dias sem aumento ao fim de cada faixa
  },

  // verba = parte da meta de investimento; metaEm = data em que o diário máximo é atingido. O ritmo do aumento é calculado.
  // Cada operação tem a própria diretriz e pode ter os próprios números: inclua verba ou metaEm em operacoes[].cenarios.
  cenarios: [
    { id: "negativo", nome: "Negativo", verba: 0.6, metaEm: "2027-03-26", retorno: "Abaixo de 60%",
      conducao: "Aumento gradual do valor diário até o fim de março, para completar o investimento mínimo enquanto o retorno é recuperado." },
    { id: "base", nome: "Mediano", verba: 0.8, metaEm: "2027-03-15", retorno: "Entre 60% e 70%",
      conducao: "Aumento do valor diário em ritmo intermediário até a metade de março, com foco em levar o retorno a 70%. Depois, o valor é mantido." },
    { id: "positivo", nome: "Positivo", verba: 1, metaEm: "2027-02-28", retorno: "A partir de 70%",
      conducao: "Aumento mais rápido do valor diário até o fim de fevereiro. Em março, o valor é mantido para completar 100% da meta." }
  ],

  // Cada operação tem a própria aba. inicioDia = investimento no primeiro dia; semanaInicio = semana do trimestre em que começa.
  // canais = diretriz de cada canal na operação. Para mudar só uma operação, inclua nela uma cópia de kpis, decisoes, unicosAcompanhar
  // ou unicosManter, ou um campo regras com o que for diferente (faixas, diasEstaveis). O que não estiver nela vem da parte comum.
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
      cenarios: {
        negativo: { acao: "Aumentar o investimento de forma gradual, até o mínimo da operação, e priorizar, com monetização e retenção, a recuperação do retorno." },
        base: { acao: "Aumentar o investimento em ritmo intermediário e ampliar a DGEN em Gmail e Discover conforme a receita da automação." },
        positivo: { acao: "Cumprir a meta total e usar o retorno obtido para ampliar a DGEN e testar novos canais." }
      },
      canais: { // complemento da diretriz comum de cada canal
        "Display": "É a base do investimento da operação.",
        "DGEN em Gmail e Discover": "Primeira frente de DGEN da operação.",
        "DGEN em YouTube (Shorts)": "Início após os primeiros resultados em Gmail e Discover."
      },
      dgen: ["Até 10%, em Gmail e Discover", "Até 20%", "De 20% a 30%"], // participação da DGEN em cada mês
      unicosNota: "Por ter o maior volume, esta operação será a primeira a utilizar a conversão exclusiva de leads únicos.",
      acoes: [
        "Iniciar a progressão com base em display e abrir a DGEN em Gmail e Discover, em campanha separada e com teste de um QUIZ externo.",
        "Ampliar Gmail e Discover conforme a receita da automação, iniciar Shorts dentro do CPL máximo e adotar a conversão exclusiva de leads únicos como meta das campanhas.",
        "Concluir a progressão e manter o investimento estável, com ajustes entre os canais conforme o CPL e o retorno."
      ]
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
      cenarios: {
        negativo: { acao: "Aumentar o investimento de forma gradual, até o mínimo da operação, e revisar aquisição e monetização na QUEDA." },
        base: { acao: "Aumentar o investimento em ritmo intermediário, com segmentação ampla e testes graduais em Shorts." },
        positivo: { acao: "Cumprir a meta total, com a taxa de leads únicos acompanhando o crescimento." }
      },
      canais: { // complemento da diretriz comum de cada canal
        "Display": "É a base do investimento, com segmentação ampla dentro desse público.",
        "DGEN em Gmail e Discover": "Início após os primeiros resultados em Shorts.",
        "DGEN em YouTube (Shorts)": "Primeira frente de DGEN da operação."
      },
      dgen: ["Até 10%, em Shorts", "Até 20%", "De 20% a 30%"], // participação da DGEN em cada mês
      unicosNota: "Nesta operação, a segmentação ampla é a principal medida para manter a taxa durante o aumento de investimento.",
      acoes: [
        "Iniciar a progressão em display, com segmentação ampla, e abrir a DGEN em Shorts, em campanha separada.",
        "Ampliar Shorts de acordo com o CPL máximo e iniciar Gmail e Discover com teste de um QUIZ externo.",
        "Concluir a progressão e manter o investimento estável, com prioridade para os canais de menor custo por lead único."
      ]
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
      nota: "O CPL meta da operação está sujeito a revisão. Os demais valores são recalculados a partir dele.",
      cenarios: {
        negativo: { acao: "Aumentar o investimento de forma gradual, até o mínimo da operação, e reduzir a DGEN até que o resultado se estabilize." },
        base: { acao: "Aumentar o investimento em ritmo intermediário, com prioridade para o display e DGEN em até 20% do investimento." },
        positivo: { acao: "Cumprir a meta total e ampliar a DGEN até 30% quando o CPL compensar o retorno menor." }
      },
      canais: { // complemento da diretriz comum de cada canal
        "Display": "Concentra pelo menos 70% do investimento da operação.",
        "DGEN em Gmail e Discover": "Divide com Shorts até 30% do investimento, conforme o CPL e o retorno.",
        "DGEN em YouTube (Shorts)": "Divide com Gmail e Discover até 30% do investimento, conforme o CPL e o retorno."
      },
      dgen: ["Até 15%", "Até 20%", "De 20% a 30%"], // participação da DGEN em cada mês
      acoes: [
        "Iniciar a progressão com prioridade para o display e manter a DGEN em até 15% do investimento.",
        "Distribuir os aumentos entre display e DGEN de acordo com o CPL máximo e o custo por lead único.",
        "Concluir a progressão e manter o investimento estável, com ajustes entre os canais conforme o CPL e o retorno."
      ]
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
      cenarios: {
        negativo: { acao: "Aumentar o investimento de forma gradual, até o mínimo da operação, e ajustar funil, página e e-mails com base nos primeiros resultados." },
        base: { acao: "Aumentar o investimento em display em ritmo intermediário e testar Shorts após a estabilização do CPL." },
        positivo: { acao: "Cumprir a meta total e ampliar os testes em Shorts." }
      },
      canais: { // complemento da diretriz comum de cada canal
        "Display": "É o canal de entrada da operação.",
        "DGEN em Gmail e Discover": "Início após os primeiros resultados em Shorts.",
        "DGEN em YouTube (Shorts)": "Início em fevereiro, após a estabilização do CPL em display."
      },
      dgen: ["Somente display", "Até 15%, em Shorts", "De 20% a 30%"], // participação da DGEN em cada mês
      unicosNota: "A taxa deve ser medida desde o primeiro dia de investimento, antes do primeiro aumento.",
      acoes: [
        "Preparar contas, funil, páginas e automação de e-mail e iniciar o investimento em display.",
        "Abrir a DGEN em Shorts, em campanha separada, após a estabilização do CPL em display.",
        "Concluir a progressão e manter o investimento estável, com ajustes entre os canais conforme o CPL e o retorno."
      ]
    }
  ],

  kpis: [
    { kpi: "CPL (CPA)", oque: "Custo médio de cada lead comprado. Indica a eficiência da compra.", controle: "Controlado pela compra", referencia: "Meta da operação. Considerado estável quando a média de 3 dias fica até 10% acima da meta.", referenciaOp: "{cpl}. Considerado estável quando a média de 3 dias fica até {cplLimite} (10% acima da meta)." },
    { kpi: "Leads únicos", oque: "Percentual dos leads comprados que ainda não constavam na base. Indica o crescimento real da base.", controle: "Controlado em parte pela compra e em parte por tecnologia", referencia: "80% dos leads comprados", referenciaOp: "80% dos leads comprados, com custo de até {custoUnico} por lead único." },
    { kpi: "Ganho na QUEDA (ROAS)", oque: "Receita do QUIZ e das QUEDAS dividida pelo investimento. Indica quanto do valor retorna antes dos e-mails.", controle: "Depende da monetização e também da aquisição, pelo perfil do lead comprado", referencia: "Entre 60% e 80%. Acima disso, o resultado é considerado muito bom." },
    { kpi: "Retorno do funil inicial", oque: "Ganho na QUEDA somado à receita dos e-mails da automação. Indica quanto do valor retorna no dia da compra.", controle: "Depende da monetização e da retenção", referencia: "Mínimo aceitável de 70%" }
  ],

  // Leitura de cima para baixo: vale a primeira linha que se aplicar. \n separa parágrafos e **texto** fica em destaque.
  decisoes: [
    { sinal: "CPL acima da meta", sinalOp: "CPL acima da meta de {cpl}", significa: "O custo está acima do previsto. O problema está na compra, etapa sob controle da equipe, e deve ser corrigido antes do aumento, exceto quando a campanha ainda não tem dados suficientes para otimizar.", acao: "Não aumentar o investimento. Corrigir canal, público, horário ou criativo.\nExceção: momentos em que é necessário mais volume para gerar dados e reduzir o custo por lead, como em campanhas com investimento ainda baixo." },
    { sinal: "CPL na meta e leads únicos abaixo de 80%", significa: "O custo aparente é adequado, mas parte do investimento é usada em e-mails que já existem na base. O aumento é possível, desde que acompanhado da busca por uma solução para atingir os 80%.", acao: "Aumentar o investimento de forma mais cautelosa.\nAnalisar se é necessário mudar o funil, as regras de validação da API de e-mail, os canais de compra ou o público-alvo, buscando excluir os e-mails já existentes." },
    { sinal: "CPL e leads únicos na meta, com funil inicial abaixo de 70%", significa: "A compra apresenta o resultado esperado em custo e em leads únicos. É necessário analisar onde está o gargalo: na QUEDA, quando o ROAS está baixo e a automação de e-mail não consegue completar os 70%, ou na própria automação.", acao: "Gargalo na QUEDA: analisar com monetização se o problema está no lead comprado ou na monetização. Em ambos os casos, definir uma solução conjunta para que, com a automação em bom resultado, o retorno chegue a 70%.\nGargalo na automação: manter o ritmo do investimento e acionar a equipe de retenção." },
    { sinal: "Todos os indicadores na meta", significa: "A compra e o retorno estão de acordo com o previsto. A operação tem condições de receber mais investimento.", acao: "Aplicar o aumento previsto para a etapa e o cenário em que a operação se encontra.\nDependendo do quanto o cenário estiver positivo, o aumento pode ser mais agressivo." }
  ],

  canais: [
    { canal: "Display", papel: "Principal canal de compra. Sustenta o volume de leads e a estabilidade do CPL.", teste: "Público de finanças e de sites de cartão de crédito ou semelhantes. Excluir canais com retorno ruim: ROAS baixo, custo por lead muito alto ou alto volume de leads duplicados*." },
    { canal: "DGEN em Gmail e Discover", papel: "Busca maior retorno em retenção, com leads que potencialmente geram mais receita na automação de e-mail e na retenção como um todo.", teste: "Campanha separada, com teste de um QUIZ externo para isolar esses leads e medir a receita da automação. Quanto maior essa receita em relação à do display, maior pode ser o CPL." },
    { canal: "DGEN em YouTube (Shorts)", papel: "Busca um volume maior de leads por um custo menor, especificamente em Shorts.", teste: "Campanha separada, com CPL menor que o da meta. O volume adicional deve compensar uma perda 10 a 20 pontos percentuais maior, desde que o lead seja proporcionalmente mais barato." },
    { canal: "Pesquisa", papel: "Busca maior ganho no funil inicial, principalmente na QUEDA, com públicos mais quentes: pessoas que pesquisam ativamente pelo tema e que, em alguma medida, já passaram pelo funil.", teste: "**Não utilizar público aberto**, em que a concorrência, especialmente a dos bancos, leva vantagem. O CPL pode ser um pouco maior, desde que compensado pelo ROAS." }
  ],
  // Retorno no funil inicial usado para calcular o CPL máximo em display e Shorts, quando inferior ao da meta.
  dgenRetornos: [0.6, 0.5, 0.4],
  displayRetornoMinimo: 0.6, // o CPL do display não reduz além desta faixa; abaixo dela, somente Shorts
  shortsAbaixo: 0.05, // com o mesmo retorno da meta, o CPL de Shorts deve ficar 5% abaixo

  taxasUnicos: [0.8, 0.7, 0.6, 0.5],
  unicosAcompanhar: [
    { medida: "Taxa de leads únicos", conta: "Leads únicos ÷ leads comprados", alerta: "Abaixo de 80% por 3 dias consecutivos" },
    { medida: "Custo por lead único", conta: "Investimento ÷ leads únicos", alerta: "Acima do valor indicado para 80% na tabela abaixo", alertaOp: "Acima de {custoUnico}" },
    { medida: "Conversões do Google e leads na base", conta: "Conversões no Google ÷ leads comprados registrados na base", alerta: "Diferença superior a 10%" }
  ],
  unicosManter: [
    { causa: "Público muito restrito", acao: "Ampliar a segmentação antes de aumentar o investimento.", depende: "Aquisição" },
    { causa: "Anúncios exibidos a e-mails que já estão na base", acao: "Buscar formas de deixar de comprar o público já adquirido, com listas de e-mails existentes fornecidas pela retenção. O Google não oferece mais uma forma exata de fazer essa exclusão.", depende: "Aquisição e retenção" },
    { causa: "Otimização do Google baseada em qualquer lead", acao: "Criar uma conversão exclusiva para leads únicos, inicialmente apenas para observação e, depois, como meta das campanhas.", depende: "Aquisição / traqueamento e tecnologia" }
  ]
};
