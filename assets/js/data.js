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
    diasEstaveis: 3 // dias sem aumento ao fim de cada faixa
  },

  // A meta diária é a mesma nos três cenários e é calculada para o mais rápido cumprir 100% do investimento meta, sem ultrapassar.
  // semanaMaximo = semana do trimestre em que a meta diária é atingida (7 = 12/02, 10 = 05/03, 13 = 26/03).
  // Cada operação tem a própria diretriz e pode ter o próprio prazo: inclua semanaMaximo em operacoes[].cenarios.
  cenarios: [
    { id: "negativo", nome: "Negativo", semanaMaximo: 13, retorno: "Abaixo de 70%", perda: "Perda inicial acima de 30%",
      conducao: "Aumento gradual até o fim do trimestre, enquanto o retorno é recuperado." },
    { id: "base", nome: "Padrão", semanaMaximo: 10, retorno: "Entre 70% e 80%", perda: "Perda inicial entre 20% e 30%",
      conducao: "Aumento em ritmo intermediário, com perda dentro do limite aceitável." },
    { id: "positivo", nome: "Positivo", semanaMaximo: 7, retorno: "Acima de 80%", perda: "Perda inicial abaixo de 20%",
      conducao: "Aumento mais rápido, para atingir a meta diária em meados de fevereiro e mantê-la até o fim do trimestre." }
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
      foco: "Escalar a operação de maior volume com CPL estável",
      cenarios: {
        negativo: { acao: "Aumentar o investimento de forma gradual, sem ficar abaixo do mínimo da operação, e priorizar, com a equipe de retenção, a recuperação do retorno." },
        base: { acao: "Aumentar o investimento de acordo com as etapas previstas e ampliar a DGEN em Gmail de forma gradual." },
        positivo: { acao: "Antecipar a meta diária, sem ultrapassar o investimento meta, e usar a margem de retorno para testar novos inventários de mídia." }
      },
      canais: {
        "Display": "Base do investimento, com as campanhas estáveis na conta principal.",
        "DGEN em Gmail": "Primeiro canal de DGEN da operação, testado em conta separada da principal.",
        "DGEN em Shorts": "Avaliar após os resultados do teste em Gmail."
      },
      dgen: ["Até 15%, em Gmail", "Até 30%", "Até 40%"], // participação máxima da DGEN em cada mês
      unicosNota: "Por ter o maior volume, esta operação será a primeira a utilizar a conversão exclusiva de leads únicos.",
      acoes: [
        "Iniciar a progressão com base em display e testar a DGEN em Gmail, em conta separada da principal.",
        "Ampliar a DGEN de acordo com o CPL máximo e adotar a conversão exclusiva de leads únicos como meta das campanhas.",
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
      foco: "Escalar o investimento com taxa de leads únicos de 80%",
      cenarios: {
        negativo: { acao: "Aumentar o investimento de forma gradual, sem ficar abaixo do mínimo da operação, e revisar página e monetização." },
        base: { acao: "Aumentar o investimento de acordo com as etapas previstas, com segmentação ampla e testes graduais em Shorts." },
        positivo: { acao: "Antecipar a meta diária, sem ultrapassar o investimento meta, desde que a taxa de leads únicos acompanhe o crescimento." }
      },
      canais: {
        "Display": "Base do investimento, com segmentação ampla e exclusão automática dos canais de baixo desempenho.",
        "DGEN em Gmail": "Avaliar após os resultados do teste em Shorts.",
        "DGEN em Shorts": "Primeiro canal de DGEN da operação, como fonte de leads novos com custo menor."
      },
      dgen: ["Até 15%, em Shorts", "Até 30%", "Até 40%"], // participação máxima da DGEN em cada mês
      unicosNota: "Nesta operação, a segmentação ampla é a principal medida para manter a taxa durante o aumento de investimento.",
      acoes: [
        "Iniciar a progressão em display, com segmentação ampla, e testar a DGEN em Shorts como fonte de leads novos.",
        "Ampliar Shorts de acordo com o CPL máximo e a taxa de leads únicos obtida no teste.",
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
      foco: "Escalar o volume de leads com equilíbrio entre display e DGEN",
      cenarios: {
        negativo: { acao: "Aumentar o investimento de forma gradual, sem ficar abaixo do mínimo da operação, e reduzir a DGEN até que o resultado se estabilize." },
        base: { acao: "Aumentar o investimento de acordo com as etapas previstas, com prioridade para o display e DGEN em até 40% do investimento." },
        positivo: { acao: "Antecipar a meta diária, sem ultrapassar o investimento meta, e ampliar a DGEN somente se o CPL compensar o retorno menor." }
      },
      canais: {
        "Display": "Principal canal da operação, com pelo menos 60% do investimento.",
        "DGEN em Gmail": "Compõe, junto com Shorts, até 40% do investimento.",
        "DGEN em Shorts": "Compõe, junto com Gmail, até 40% do investimento."
      },
      dgen: ["Até 40%", "Até 40%", "Até 40%"], // participação máxima da DGEN em cada mês
      acoes: [
        "Iniciar a progressão com prioridade para o display e manter a DGEN em até 40% do investimento.",
        "Distribuir os aumentos entre display e DGEN de acordo com o custo por lead único de cada canal.",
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
      foco: "Estruturar a operação e escalar o investimento com CPL estável",
      cenarios: {
        negativo: { acao: "Aumentar o investimento de forma gradual, sem ficar abaixo do mínimo da operação, e ajustar funil, página e e-mails com base nos primeiros resultados." },
        base: { acao: "Aumentar o investimento em display de acordo com as etapas previstas e testar Shorts após a estabilização do CPL." },
        positivo: { acao: "Antecipar a meta diária, sem ultrapassar o investimento meta, e ampliar os testes em Shorts." }
      },
      canais: {
        "Display": "Canal de entrada da operação, com público aberto.",
        "DGEN em Gmail": "Avaliar após os resultados do teste em Shorts.",
        "DGEN em Shorts": "Início dos testes em fevereiro, após a estabilização do CPL em display."
      },
      dgen: ["Somente display", "Até 15%, em Shorts", "Até 30%"], // participação máxima da DGEN em cada mês
      unicosNota: "A taxa deve ser medida desde o primeiro dia de investimento, antes do primeiro aumento.",
      acoes: [
        "Preparar contas, funil, páginas e e-mails do primeiro dia e iniciar o investimento em display.",
        "Testar a DGEN em Shorts após a estabilização do CPL em display e ampliar os canais aprovados.",
        "Concluir a progressão e manter o investimento estável, com ajustes entre os canais conforme o CPL e o retorno."
      ]
    }
  ],

  kpis: [
    { kpi: "CPL (CPA)", oque: "Custo médio de cada lead comprado. Indica a eficiência da compra.", controle: "Controlado pela compra", referencia: "Meta da operação. Considerado estável quando a média de 3 dias fica até 10% acima da meta.", referenciaOp: "{cpl}. Considerado estável quando a média de 3 dias fica até {cplLimite} (10% acima da meta)." },
    { kpi: "Leads únicos", oque: "Percentual dos leads comprados que ainda não constavam na base. Indica o crescimento real da base.", controle: "Controlado em parte pela compra", referencia: "80% dos leads comprados", referenciaOp: "80% dos leads comprados, com custo de até {custoUnico} por lead único." },
    { kpi: "Ganho na queda (ROAS)", oque: "Receita do quiz e da P1 dividida pelo investimento. Indica quanto do valor retorna antes dos e-mails.", controle: "Depende da monetização", referencia: "Cerca de 60%" },
    { kpi: "Retorno do funil inicial", oque: "Ganho na queda somado à receita dos e-mails do primeiro dia. Indica quanto do valor retorna no dia da compra.", controle: "Depende da monetização e do e-mail", referencia: "Mínimo de 70%" }
  ],

  // Leitura de cima para baixo: vale a primeira linha que se aplicar.
  decisoes: [
    { sinal: "CPL acima da meta", sinalOp: "CPL acima da meta de {cpl}", significa: "O custo está acima do previsto. O problema está na compra, etapa sob controle da equipe, e deve ser corrigido antes de qualquer aumento.", acao: "Não aumentar o investimento. Corrigir canal, público, horário ou criativo." },
    { sinal: "CPL na meta e leads únicos abaixo de 80%", significa: "O custo aparente é adequado, mas parte do investimento é usada em contatos que já existem, e a base não cresce no ritmo previsto.", acao: "Não aumentar o investimento. Ampliar o público e excluir os contatos que já estão na base." },
    { sinal: "CPL e leads únicos na meta, com funil inicial abaixo de 70%", significa: "A compra apresenta o resultado esperado. A queda de retorno tem origem na página ou no e-mail, e não nas campanhas.", acao: "Não alterar as campanhas. Seguir o ritmo do cenário Negativo e acionar monetização e retenção." },
    { sinal: "Todos os indicadores na meta", significa: "A compra e o retorno estão de acordo com o previsto. A operação tem condições de receber mais investimento.", acao: "Aplicar o aumento previsto para a etapa e o cenário em que a operação se encontra." }
  ],

  canais: [
    { canal: "Display", papel: "Principal canal de compra. Sustenta o volume de leads e a estabilidade do CPL.", teste: "Público aberto, com exclusão automática dos canais de baixo desempenho." },
    { canal: "DGEN em Gmail", papel: "Complementa o volume do display com anúncios exibidos no Gmail.", teste: "Campanha própria, fora da conta principal, para não interferir nas campanhas estáveis." },
    { canal: "DGEN em Shorts", papel: "Busca leads novos com custo menor, por meio dos vídeos curtos do YouTube.", teste: "Campanha própria, com início pelas operações que buscam mais leads novos." },
    { canal: "Pesquisa", papel: "Reativa contatos que deixaram de interagir com os e-mails. Não é utilizada como canal principal de compra.", teste: "Participação reduzida no investimento. Em público aberto, a concorrência com bancos eleva o custo." }
  ],
  // Retorno no funil inicial usado para calcular o CPL máximo em DGEN.
  dgenRetornos: [0.6, 0.5, 0.4],

  taxasUnicos: [0.8, 0.7, 0.6, 0.5],
  unicosAcompanhar: [
    { medida: "Taxa de leads únicos", conta: "Leads únicos ÷ leads comprados", alerta: "Abaixo de 80% por 3 dias consecutivos" },
    { medida: "Custo por lead único", conta: "Investimento ÷ leads únicos", alerta: "Acima do valor indicado para 80% na tabela abaixo", alertaOp: "Acima de {custoUnico}" },
    { medida: "Conversões do Google e leads na base", conta: "Conversões no Google ÷ leads comprados registrados na base", alerta: "Diferença superior a 10%" }
  ],
  unicosManter: [
    { causa: "Público muito restrito", acao: "Ampliar a segmentação antes de aumentar o investimento.", depende: "Compra" },
    { causa: "Anúncios exibidos a contatos que já estão na base", acao: "Excluir das campanhas de compra a lista de contatos existentes, com atualização semanal.", depende: "Retenção" },
    { causa: "Otimização do Google baseada em qualquer lead", acao: "Criar uma conversão exclusiva para leads únicos, inicialmente apenas para observação e, depois, como meta das campanhas.", depende: "Tecnologia" },
    { causa: "Reativação contabilizada junto com a compra", acao: "Medir separadamente as campanhas de reativação, para que não reduzam a taxa.", depende: "Compra" }
  ]
};
