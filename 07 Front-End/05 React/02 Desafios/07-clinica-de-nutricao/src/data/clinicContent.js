export const clinicContent = {
  site: {
    name: 'Clínica Essentia Nutrição',
    shortName: 'Essentia Nutrição',
    location: 'Brasília, DF',
    address: 'SGAS 915, Bloco C, Sala 204 - Asa Sul, Brasília - DF',
    mapsUrl: 'https://maps.google.com/?q=SGAS+915,+Bloco+C,+Sala+204,+Asa+Sul,+Bras%C3%ADlia+-+DF',
    phoneDisplay: '(00) 00000-0000',
    phoneHref: 'tel:0000000000000',
    email: 'usuario-08@example.com',
    emailHref: 'mailto:usuario-08@example.com',
    whatsapp: {
      number: '0000000000000',
      baseUrl: 'https://wa.me/0000000000000',
    },
    socials: {
      instagram: 'https://www.instagram.com',
      facebook: 'https://www.facebook.com',
      linkedin: 'https://www.linkedin.com',
    },
  },
  seo: {
    title: 'Clínica Essentia Nutrição | Atendimento Nutricional em Brasília',
    description:
      'Clínica de nutrição em Brasília com atendimento personalizado, planos alimentares baseados em evidências e acompanhamento contínuo.',
    canonicalUrl: 'https://www.essentianutricao.com.br/brasilia',
    ogImage: 'https://www.essentianutricao.com.br/og-cover.png',
    twitterHandle: '@essentianutricao',
  },
  navigation: [
    { label: 'Início', href: '#home' },
    { label: 'Sobre', href: '#sobre' },
    { label: 'Serviços', href: '#servicos' },
    { label: 'Equipe', href: '#equipe' },
    { label: 'Depoimentos', href: '#depoimentos' },
    { label: 'Contato', href: '#contato' },
  ],
  hero: {
    eyebrow: 'Atendimento clínico de nutrição em Brasília/DF',
    title: 'Planos alimentares baseados em evidências para sua rotina.',
    lead:
      'Acompanhamento individual, educação nutricional e metas realistas para saúde, performance e bem-estar.',
    primaryCta: 'Agendar consulta',
    secondaryCta: 'Ver serviços',
    stats: [
      { label: 'Planos 100% personalizados', icon: 'evidence' },
      { label: 'Acompanhamento mensal', icon: 'calendar' },
      { label: 'Equipe multidisciplinar', icon: 'team' },
    ],
    highlight: {
      eyebrow: 'Atendimento premium',
      title: 'Plano clínico personalizado',
      description:
        'Cada paciente recebe uma estratégia alimentar alinhada a exames, rotina e metas de curto e longo prazo.',
      items: [
        'Consulta com avaliação completa',
        'Plano alimentar com ajustes contínuos',
        'Acompanhamento por metas e indicadores',
      ],
    },
  },
  about: {
    eyebrow: 'Sobre a clínica',
    title: 'Atendimento humano, ciência aplicada e resultados consistentes.',
    subtitle:
      'Consultório especializado em estratégias nutricionais personalizadas para diferentes objetivos e fases da vida.',
    description:
      'Nossa equipe integra avaliação clínica, educação alimentar e acompanhamento contínuo para transformar hábitos sem dietas extremas. Cada consulta é construída com base em dados, preferências alimentares e rotina real do paciente.',
    pillars: [
      {
        title: 'Missão',
        description:
          'Ajudar pessoas a alcançarem saúde e bem-estar por meio de nutrição consciente e acessível.',
      },
      {
        title: 'Visão',
        description:
          'Ser referência em atendimento nutricional humanizado e baseado em evidências em Brasília/DF.',
      },
      {
        title: 'Propósito',
        description:
          'Transformar a relação com a alimentação e ampliar a autonomia do paciente.',
      },
    ],
  },
  services: {
    eyebrow: 'Serviços',
    title: 'Programas personalizados para diferentes objetivos.',
    subtitle:
      'Estratégias estruturadas para saúde clínica,\nperformance e bem-estar em todas as fases da vida.',
    items: [
      {
        title: 'Avaliação Nutricional Completa',
        description: 'Anamnese, exames e bioimpedância para entender seu metabolismo.',
        chips: ['Anamnese detalhada', 'Bioimpedância', 'Metas realistas'],
        icon: 'assessment',
      },
      {
        title: 'Emagrecimento Sustentável',
        description: 'Estratégias sem dietas restritivas, com foco em comportamento alimentar.',
        chips: ['Reeducação alimentar', 'Planejamento semanal', 'Ajustes contínuos'],
        icon: 'metabolic-health',
      },
      {
        title: 'Nutrição Esportiva',
        description: 'Planejamento para performance, recuperação e composição corporal.',
        chips: ['Periodização', 'Suplementação segura', 'Energia e recuperação'],
        icon: 'sports',
      },
      {
        title: 'Saúde da Mulher',
        description: 'Planos para diferentes fases do ciclo, gestação e menopausa.',
        chips: ['Equilíbrio hormonal', 'Fertilidade', 'Sintomas do ciclo'],
        icon: 'women-health',
      },
      {
        title: 'Doenças Metabólicas',
        description: 'Acompanhamento para diabetes, dislipidemia e hipertensão.',
        chips: ['Controle glicêmico', 'Saúde cardiovascular', 'Monitoramento'],
        icon: 'clinical-care',
      },
      {
        title: 'Alimentação Vegetariana',
        description: 'Cardápios completos e práticos para vegetarianos e veganos.',
        chips: ['Proteínas vegetais', 'Micronutrientes', 'Praticidade'],
        icon: 'plant-based',
      },
    ],
  },
  professionals: {
    eyebrow: 'Equipe',
    title: 'Profissionais especializados e focados em resultados reais.',
    subtitle: 'Nutricionistas com experiência clínica\ne acompanhamento humanizado.',
    inPersonNote: 'Atendimento presencial em Brasília/DF',
    items: [
      {
        name: 'Dra. Helena Azevedo',
        specialty: 'Nutrição Clínica Funcional',
        bio: 'Especialista em metabolismo e saúde intestinal, com foco em resultados sustentáveis.',
        image: {
          src: '/1.jpg',
          alt: 'Dra. Helena Azevedo em consultório de nutrição',
        },
      },
      {
        name: 'Dr. Caio Martins',
        specialty: 'Nutrição Esportiva',
        bio: 'Estratégias de performance para amadores e atletas, com acompanhamento de carga.',
        image: {
          src: '/2.jpg',
          alt: 'Dr. Caio Martins durante atendimento nutricional esportivo',
        },
      },
      {
        name: 'Dra. Larissa Prado',
        specialty: 'Saúde da Mulher',
        bio: 'Atuação em equilíbrio hormonal e nutrição nas diferentes fases da vida.',
        image: {
          src: '/3.jpg',
          alt: 'Dra. Larissa Prado em avaliação clínica nutricional',
        },
      },
    ],
  },
  testimonials: {
    eyebrow: 'Depoimentos',
    title: 'Histórias reais de transformação com acompanhamento próximo.',
    subtitle: 'Resultados que respeitam rotina, preferências\ne bem-estar de cada paciente.',
    items: [
      {
        name: 'Mariana S.',
        quote:
          'Consegui reorganizar minha alimentação sem cortar tudo o que gosto. O plano é realista.',
      },
      {
        name: 'Rafael P.',
        quote:
          'Minha performance nos treinos melhorou muito com os ajustes de energia e recuperação.',
      },
      {
        name: 'Ana e Lucas',
        quote:
          'Atendimento humano e plano prático para a rotina da família. Foi um divisor de águas.',
      },
    ],
  },
  contact: {
    eyebrow: 'Contato',
    title: 'Agende sua consulta e comece sua jornada nutricional.',
    subtitle: 'Atendimento presencial em Brasília/DF e acompanhamento online.',
    infoTitle: 'Canais diretos da clínica',
    infoDescription:
      'Use os canais abaixo para tirar dúvidas e confirmar os horários de atendimento da equipe.',
    hoursLabel: 'Horários',
    hoursValue: 'Seg a Sex: 8h às 19h | Sáb: 9h às 13h',
    phoneLabel: 'Telefone',
    emailLabel: 'E-mail',
    addressLabel: 'Endereço',
    mapAriaLabel: 'Abrir endereço da clínica no mapa',
    whatsappButtonLabel: 'Falar no WhatsApp',
    emailButtonLabel: 'Enviar e-mail',
    onlineSupportNote:
      'Atendimento remoto disponível com o mesmo padrão clínico do acompanhamento presencial.',
  },
  contactForm: {
    title: 'Solicite seu plano inicial',
    description:
      'Preencha os dados para gerar uma mensagem pronta com suas informações e seu objetivo principal.',
    submitLabel: 'Gerar mensagem de atendimento',
    consentLabel:
      'Autorizo o contato da equipe da clínica pelos canais informados para retorno do atendimento.',
    fields: {
      name: {
        label: 'Nome completo',
        placeholder: 'Digite seu nome',
        autoComplete: 'name',
      },
      email: {
        label: 'E-mail',
        placeholder: 'usuario-09@example.com',
        autoComplete: 'email',
      },
      phone: {
        label: 'Telefone com DDD',
        placeholder: '(00) 00000-0000',
        autoComplete: 'tel',
      },
      goal: {
        label: 'Objetivo principal',
        placeholder: 'Selecione um objetivo',
      },
      message: {
        label: 'Mensagem para a equipe',
        placeholder: 'Descreva sua rotina, desafios e metas.',
        autoComplete: 'off',
      },
    },
    goalOptions: [
      { value: 'emagrecimento', label: 'Emagrecimento saudável' },
      { value: 'ganho-massa', label: 'Ganho de massa muscular' },
      { value: 'nutricao-clinica', label: 'Nutrição clínica e saúde metabólica' },
      { value: 'nutricao-esportiva', label: 'Performance esportiva' },
      { value: 'reeducacao', label: 'Reeducação alimentar' },
    ],
    validation: {
      nameRequired: 'Informe seu nome completo.',
      nameMin: 'Digite pelo menos 3 caracteres no nome.',
      emailRequired: 'Informe seu e-mail.',
      emailInvalid: 'Digite um e-mail válido.',
      phoneRequired: 'Informe seu telefone com DDD.',
      phoneInvalid: 'Digite um telefone válido com DDD.',
      goalRequired: 'Selecione seu objetivo principal.',
      goalInvalid: 'Selecione um objetivo válido da lista.',
      messageRequired: 'Escreva uma mensagem para nossa equipe.',
      messageMin: 'Descreva seu contexto com pelo menos 20 caracteres.',
      consentRequired: 'É necessário autorizar o contato para enviar.',
    },
    feedback: {
      invalid: 'Revise os campos destacados para continuar.',
      success: 'Dados validados. Escolha um canal para enviar sua mensagem.',
    },
    channelLinks: {
      whatsappLabel: 'Abrir WhatsApp',
      emailLabel: 'Abrir e-mail',
    },
    mail: {
      subject: 'Novo contato - Clínica Essentia Nutrição (Brasília/DF)',
    },
  },
};
