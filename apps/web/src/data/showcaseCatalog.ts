export type VerticalKey =
  | 'COMERCIO_GESTAO'
  | 'GASTRONOMIA_EVENTOS'
  | 'MARKETPLACES'
  | 'IA_PRODUTIVIDADE'
  | 'EDUCACAO_GOV'
  | 'LOGISTICA_RH'
  | 'PETS_SOCIAL';

export interface VerticalMeta {
  label: string;
  dot: string;
  text: string;
  border: string;
}

export const VERTICALS: Record<VerticalKey, VerticalMeta> = {
  COMERCIO_GESTAO: {
    label: 'Gestão & Comércio',
    dot: 'bg-emerald-400',
    text: 'text-emerald-400',
    border: 'hover:border-emerald-400/40'
  },
  GASTRONOMIA_EVENTOS: {
    label: 'Gastronomia & Eventos',
    dot: 'bg-orange-400',
    text: 'text-orange-400',
    border: 'hover:border-orange-400/40'
  },
  MARKETPLACES: {
    label: 'Marketplaces & Serviços',
    dot: 'bg-emerald-400',
    text: 'text-emerald-400',
    border: 'hover:border-emerald-400/40'
  },
  IA_PRODUTIVIDADE: {
    label: 'IA & Produtividade',
    dot: 'bg-violet-400',
    text: 'text-violet-400',
    border: 'hover:border-violet-400/40'
  },
  EDUCACAO_GOV: {
    label: 'Educação & Gov',
    dot: 'bg-violet-400',
    text: 'text-violet-400',
    border: 'hover:border-violet-400/40'
  },
  LOGISTICA_RH: {
    label: 'Logística & RH',
    dot: 'bg-orange-400',
    text: 'text-orange-400',
    border: 'hover:border-orange-400/40'
  },
  PETS_SOCIAL: {
    label: 'Pets & Social',
    dot: 'bg-violet-400',
    text: 'text-violet-400',
    border: 'hover:border-violet-400/40'
  }
};

export interface ShowcaseMeta {
  slug: string;
  name: string;
  url: string;
  vertical: VerticalKey;
  featured: boolean;
  order: number;
  tagline: string;
  summary: string;
  audience: string;
  features: string[];
  tags: string[];
}

export const SHOWCASE_CATALOG: ShowcaseMeta[] = [
  {
    slug: 'meucomercio',
    name: 'Meu Comércio',
    url: 'https://meucomercio.genioplay.com.br',
    vertical: 'COMERCIO_GESTAO',
    featured: true,
    order: 1,
    tagline: 'PDV, estoque, financeiro e gestão completa para comércios de verdade.',
    summary:
      'Plataforma pensada para substituir cadernos e planilhas no varejo local. Centraliza vendas no balcão, controle de estoque em tempo real, contas a pagar/receber e visão clara do lucro diário.',
    audience: 'Mercadinhos, lojas de bairro, varejistas e pequenos comerciantes',
    features: [
      'Frente de caixa ágil com controle de vendas e pagamentos',
      'Gestão de estoque com alerta de reposição e histórico',
      'Controle financeiro com fluxo de caixa e margem real',
      'Painel gerencial simples para acompanhar o negócio no celular'
    ],
    tags: ['SaaS', 'PDV & Estoque', 'Financeiro', 'Next.js']
  },
  {
    slug: 'barberpro',
    name: 'BarberPro',
    url: 'https://barberpro.genioplay.com.br',
    vertical: 'COMERCIO_GESTAO',
    featured: true,
    order: 2,
    tagline: 'Agenda online, comissões e automação WhatsApp para barbearias.',
    summary:
      'Sistema completo para profissionalizar a operação da barbearia, reduzir faltas e aumentar o faturamento recorrente. O cliente agenda em segundos e o dono acompanha caixa, equipe e produtividade em tempo real.',
    audience: 'Barbearias independentes, redes de barbearias e estúdios masculinos',
    features: [
      'Agendamento online por barbeiro, serviço e horário disponível',
      'Lembretes e atendimento automático via WhatsApp (Evolution API)',
      'Cálculo automático de comissões e repasses da equipe',
      'Controle financeiro diário, clientes e histórico de cortes'
    ],
    tags: ['SaaS', 'WhatsApp API', 'Next.js', 'PostgreSQL']
  },
  {
    slug: 'pretobar',
    name: 'Preto Bar',
    url: 'https://pretobar.genioplay.com.br',
    vertical: 'GASTRONOMIA_EVENTOS',
    featured: true,
    order: 3,
    tagline: 'Experiência social, agenda cultural e gestão digital para bares.',
    summary:
      'Combina aplicativo interativo para frequentadores (check-in, resenha, promoções e cupons) com um painel administrativo completo para o bar controlar eventos, banners, cardápio e relacionamento com o público.',
    audience: 'Bares, restaurantes, casas de show e grupos gastronômicos',
    features: [
      'App social com check-in, publicações oficiais e interação do público',
      'Emissão e validação digital de cupons e promoções exclusivas',
      'Painel administrativo para gestão de agenda, banners e moderação',
      'Gestão de equipe e acessos com segurança reforçada'
    ],
    tags: ['App Social', 'Cupons', 'Next.js', 'NestJS']
  },
  {
    slug: 'pirambeira',
    name: 'Pirambeira',
    url: 'https://pirambeira.genioplay.com.br',
    vertical: 'GASTRONOMIA_EVENTOS',
    featured: true,
    order: 4,
    tagline: 'Comunidade, eventos e fidelização digital para estabelecimentos.',
    summary:
      'Transforma o público presencial em comunidade ativa. Reúne stories temporários, promoções, agenda de eventos e painel de gestão independente para fortalecer marca e recorrência de clientes.',
    audience: 'Bares, rooftops, restaurantes e produtores de eventos',
    features: [
      'Stories com expiração automática e feed de novidades oficiais',
      'Sistema completo de cupons promocionais e validação no local',
      'Painel administrativo para personalizar logo, capa, horários e contatos',
      'Controle de equipe com primeiro acesso seguro e gestão de permissões'
    ],
    tags: ['Comunidade', 'Eventos', 'Next.js', 'NestJS']
  },
  {
    slug: 'meifacil',
    name: 'MEI Fácil',
    url: 'https://meifacil.genioplay.com.br',
    vertical: 'COMERCIO_GESTAO',
    featured: true,
    order: 5,
    tagline: 'Organização financeira e rotina fiscal simplificada para MEIs.',
    summary:
      'Ajuda microempreendedores individuais a manter o negócio em dia sem depender de planilhas complexas. Centraliza cadastro via CPF/CNPJ, acompanhamento de obrigações e visão clara da saúde financeira.',
    audience: 'Microempreendedores individuais (MEIs) e autônomos',
    features: [
      'Acesso seguro com CPF/CNPJ e proteção criptografada',
      'Painel financeiro simplificado com receitas e despesas',
      'Acompanhamento de rotina e obrigações do MEI',
      'Área administrativa dedicada para gestão da operação'
    ],
    tags: ['Fintech / MEI', 'Next.js', 'PostgreSQL']
  },
  {
    slug: 'rag',
    name: 'RAG OS',
    url: 'https://rag.genioplay.com.br',
    vertical: 'IA_PRODUTIVIDADE',
    featured: true,
    order: 6,
    tagline: 'Workspace operacional de conhecimento e fluxos inteligentes.',
    summary:
      'Sistema operacional interno desenhado para organizar projetos, base de conhecimento e decisões técnicas com apoio de inteligência artificial e governança por organização.',
    audience: 'Times de tecnologia, fundadores e operações digitais',
    features: [
      'Workspace centralizado por organização e permissões de acesso',
      'Base de conhecimento estruturada e pronta para busca inteligente',
      'Painel administrativo para gestão de usuários e recursos',
      'Arquitetura moderna em Next.js + Prisma + PostgreSQL'
    ],
    tags: ['IA / RAG', 'Workspace', 'Next.js', 'Prisma']
  },
  {
    slug: 'trampos',
    name: 'Trampos',
    url: 'https://trampos.genioplay.com.br',
    vertical: 'MARKETPLACES',
    featured: true,
    order: 7,
    tagline: 'Marketplace de serviços e missões com confiança e agilidade.',
    summary:
      'Conecta clientes que precisam resolver tarefas com prestadores qualificados em uma experiência cinematográfica. Oferece fluxo ponta a ponta com publicação de missões, seleção de executores e painel de gestão.',
    audience: 'Clientes finais, prestadores autônomos e empresas de serviços',
    features: [
      'Landing page interativa com experiência visual guiada por scroll',
      'Cadastro de missões, candidaturas e gestão de execuções',
      'Painéis dedicados para cliente, executor e administrador',
      'Fluxo seguro e estruturado para acompanhamento de entregas'
    ],
    tags: ['Marketplace', '3D Scroll', 'Next.js', 'Prisma']
  },
  {
    slug: 'kandidatu',
    name: 'Kandidatu',
    url: 'https://kandidatu.genioplay.com.br',
    vertical: 'LOGISTICA_RH',
    featured: true,
    order: 8,
    tagline: 'Plataforma de recrutamento, vagas e gestão de candidatos.',
    summary:
      'Moderniza processos seletivos centralizando cadastro de vagas, triagem de perfis e acompanhamento de candidaturas em um portal rápido apoiado por backend Django robusto.',
    audience: 'Empresas contratantes, RHs e profissionais em busca de oportunidades',
    features: [
      'Gestão completa de vagas e fluxo de candidaturas',
      'Área dedicada para candidatos e painel administrativo Django',
      'API estruturada e pronta para integrações externas',
      'Autenticação segura com recuperação de acesso'
    ],
    tags: ['RH Tech', 'Django', 'Gunicorn', 'PostgreSQL']
  },
  {
    slug: 'deliveryguardian',
    name: 'DeliveryGuardian',
    url: 'https://deliveryguardian.genioplay.com.br',
    vertical: 'LOGISTICA_RH',
    featured: true,
    order: 9,
    tagline: 'Controle de rotas, entregas e operação logística em tempo real.',
    summary:
      'Dá visibilidade total para operações de entrega com gestão por perfil (Admin, Supervisor e Motorista). Reduz falhas na última milha e organiza clientes, veículos e rotas em um único painel.',
    audience: 'Transportadoras, distribuidoras e operações de delivery próprio',
    features: [
      'Painéis separados para Administrador, Supervisor e Motorista',
      'Gestão de rotas, clientes e rastreamento operacional',
      'Execução em cluster para alta disponibilidade na VPS',
      'Controle seguro de autenticação e permissões por papel'
    ],
    tags: ['Logística', 'Cluster', 'Next.js', 'Prisma']
  },
  {
    slug: 'techfix',
    name: 'TechFix (BuscadorTécnico)',
    url: 'https://techfix.genioplay.com.br',
    vertical: 'MARKETPLACES',
    featured: true,
    order: 10,
    tagline: 'Marketplace para encontrar e contratar técnicos especializados.',
    summary:
      'Facilita a ponte entre clientes que precisam de assistência técnica e profissionais qualificados. Conta com painel de técnico, área do cliente e gestão administrativa completa.',
    audience: 'Consumidores, empresas e técnicos de manutenção',
    features: [
      'Busca e descoberta de técnicos especializados por região e serviço',
      'Dashboard exclusivo para técnicos gerenciarem oportunidades',
      'Painel administrativo para moderação e controle da plataforma',
      'API NestJS escalável com cache Redis dedicado'
    ],
    tags: ['Marketplace', 'NestJS', 'Next.js', 'Redis']
  },
  {
    slug: 'escolatakir',
    name: 'EscolaTakir',
    url: 'https://escolatakir.genioplay.com.br',
    vertical: 'EDUCACAO_GOV',
    featured: true,
    order: 11,
    tagline: 'Sistema de gestão escolar multi-tenant com backend Java.',
    summary:
      'Estrutura completa para instituições de ensino gerenciarem alunos, professores, turmas, documentos e validação oficial de certificados com isolamento multi-tenant.',
    audience: 'Escolas, redes de ensino e órgãos educacionais',
    features: [
      'Arquitetura multi-tenant com isolamento por instituição',
      'Gestão acadêmica de alunos, turmas e funcionários',
      'API central em Java integrada ao portal de validação de certificados',
      'Controle de acesso por papel e geração de documentos'
    ],
    tags: ['EdTech', 'Multi-tenant', 'Java', 'Web']
  },
  {
    slug: 'genioplay',
    name: 'GenioPlay',
    url: 'https://genioplay.com.br',
    vertical: 'EDUCACAO_GOV',
    featured: false,
    order: 12,
    tagline: 'Plataforma principal de educação e painel admin-master.',
    summary:
      'Portal educacional central do ecossistema GenioPlay, conectando alunos, responsáveis e gestão administrativa com painéis dedicados por perfil.',
    audience: 'Alunos, responsáveis e gestores educacionais',
    features: [
      'Dashboards separados para aluno, responsável e admin-master',
      'Autenticação e recuperação de senha seguras',
      'Base escalável em Next.js + Prisma + PostgreSQL'
    ],
    tags: ['EdTech', 'Next.js', 'PostgreSQL']
  },
  {
    slug: 'matchanimal',
    name: 'MatchAnimal',
    url: 'https://matchanimal.genioplay.com.br',
    vertical: 'PETS_SOCIAL',
    featured: false,
    order: 13,
    tagline: 'Rede social e match para tutores e pets em tempo real.',
    summary:
      'Aplicativo voltado ao universo pet que conecta tutores e animais com interação instantânea, super matches diários e comunicação em tempo real via Socket.IO.',
    audience: 'Tutores de pets, ONGs e comunidades de animais',
    features: [
      'Sistema de descoberta e conexão (match) entre pets',
      'Mensagens e eventos em tempo real via Socket.IO',
      'Controle administrativo por allowlist de segurança'
    ],
    tags: ['Pets', 'Realtime', 'Socket.IO', 'NestJS']
  },
  {
    slug: 'richards',
    name: 'Richards (Justiceiros do X1)',
    url: 'https://richards.genioplay.com.br',
    vertical: 'EDUCACAO_GOV',
    featured: false,
    order: 14,
    tagline: 'Área de membros, cursos e gestão de resultados para alunos.',
    summary:
      'Plataforma de ensino prático com trilha de aulas, comunidade privada e controle financeiro individual de tráfego, faturamento e ROI por aluno.',
    audience: 'Infoprodutores, mentorias e comunidades pagas',
    features: [
      'Área de membros com gestão de múltiplos cursos e aulas',
      'Controle financeiro individual e privado por aluno',
      'Infraestrutura com Redis dedicado para alta performance'
    ],
    tags: ['LMS', 'Comunidade', 'Next.js', 'Redis']
  },
  {
    slug: 'mgbp',
    name: 'MGBP',
    url: 'https://mgbp.genioplay.com.br',
    vertical: 'EDUCACAO_GOV',
    featured: false,
    order: 15,
    tagline: 'Portal institucional com gestão de membros e diretoria.',
    summary:
      'Sistema completo para administração institucional com níveis de acesso separados para Administração, Presidência, Secretaria, Financeiro e Membros.',
    audience: 'Associações, organizações e entidades institucionais',
    features: [
      'Controle granular de papéis (Admin, Presidente, Secretário, Financeiro)',
      'Backend Django + Gunicorn integrado a frontend moderno',
      'Gestão centralizada de associados e registros'
    ],
    tags: ['Institucional', 'Django', 'PostgreSQL']
  },
  {
    slug: 'celebrate',
    name: 'Celebrate',
    url: 'https://celebrate.genioplay.com.br',
    vertical: 'GASTRONOMIA_EVENTOS',
    featured: false,
    order: 16,
    tagline: 'Convites digitais e gestão de eventos e convidados.',
    summary:
      'Organiza a experiência de celebrações e eventos sociais com confirmação de presença e painel administrativo dedicado.',
    audience: 'Organizadores de eventos, aniversários e celebrações',
    features: [
      'Página interativa do evento com experiência responsiva',
      'Painel administrativo para controle de dados e convidados',
      'API Node.js leve com banco PostgreSQL'
    ],
    tags: ['Eventos', 'Node.js', 'Prisma']
  },
  {
    slug: 'proximous',
    name: 'Proximous',
    url: 'https://proximous.genioplay.com.br',
    vertical: 'COMERCIO_GESTAO',
    featured: false,
    order: 17,
    tagline: 'Aplicação web e API Python para operação de proximidade.',
    summary:
      'Combina backend Python em tempo real com interface web dedicada para gestão e relacionamento ágil.',
    audience: 'Equipes e operações que precisam de resposta em tempo real',
    features: [
      'Backend Python com API e suporte a Socket.IO',
      'Interface web responsiva e rápida',
      'Banco PostgreSQL dedicado'
    ],
    tags: ['Python', 'Socket.IO', 'Web App']
  },
  {
    slug: 'vitrine',
    name: 'Vitrine',
    url: 'https://vitrine.genioplay.com.br',
    vertical: 'COMERCIO_GESTAO',
    featured: false,
    order: 18,
    tagline: 'Catálogo digital e vitrine de produtos com API Prisma.',
    summary:
      'Exibe produtos de forma profissional na internet com carregamento rápido e retaguarda estruturada em Node.js e Prisma.',
    audience: 'Lojistas e marcas que querem vender e exibir catálogo online',
    features: [
      'Catálogo digital otimizado para dispositivos móveis',
      'API REST estruturada com Prisma ORM',
      'Ambientes separados de produção e desenvolvimento'
    ],
    tags: ['E-commerce', 'Node.js', 'Prisma']
  },
  {
    slug: 'validacaocertificado',
    name: 'Validação de Certificados',
    url: 'https://validacaocertificado.genioplay.com.br',
    vertical: 'EDUCACAO_GOV',
    featured: false,
    order: 19,
    tagline: 'Consulta pública e autenticidade de certificados EscolaTakir.',
    summary:
      'Painel governamental integrado à API central do EscolaTakir para verificar em segundos a autenticidade de certificados emitidos.',
    audience: 'Órgãos públicos, empregadores e alunos',
    features: [
      'Verificação instantânea integrada à API central (Java)',
      'Interface pública limpa, rápida e acessível',
      'Segurança HTTPS e alta disponibilidade'
    ],
    tags: ['GovTech', 'Java API', 'SPA']
  }
];
