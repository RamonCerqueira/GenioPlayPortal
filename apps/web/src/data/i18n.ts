import type { ShowcaseMeta, VerticalKey } from './showcaseCatalog';

export type Locale = 'pt' | 'en' | 'es' | 'zh';

export interface LocaleOption {
  code: Locale;
  short: string;
  label: string;
}

export const LOCALE_OPTIONS: LocaleOption[] = [
  { code: 'pt', short: 'PT', label: 'Português' },
  { code: 'en', short: 'EN', label: 'English' },
  { code: 'es', short: 'ES', label: 'Español' },
  { code: 'zh', short: '中文', label: '中文' }
];

export interface UiCopy {
  metaTitle: string;
  nav: {
    brandSub: string;
    featured: string;
    catalog: string;
    creator: string;
    stack: string;
    restrictedArea: string;
  };
  hero: {
    badge: (count: number) => string;
    titlePart1: string;
    titleHighlight1: string;
    titlePart2: string;
    titleHighlight2: string;
    titlePart3: string;
    titleHighlight3: string;
    titleEnd: string;
    subtitle: string;
    ctaPrimary: string;
    ctaSecondary: (count: number) => string;
  };
  featured: {
    eyebrow: string;
    title: string;
    subtitle: string;
    live: string;
    viewDetails: string;
    visit: string;
  };
  catalog: {
    eyebrow: string;
    title: string;
    searchPlaceholder: string;
    all: string;
    flagships: string;
    open: string;
    coverAlt: (name: string) => string;
  };
  creator: {
    eyebrow: string;
    roleLine: string;
    github: string;
    vercelPortfolio: string;
    bio: string;
    currentBadge: string;
    experienceRole: string;
    experienceBullets: string[];
    corporateTitle: string;
    corporateNote: (count: number) => string;
    educationTitle: string;
    education: Array<{ degree: string; school: string }>;
    skillsTitle: string;
    skills: Array<{ label: string; value: string }>;
  };
  stack: {
    eyebrow: string;
    title: string;
    subtitle: string;
    items: Array<{ title: string; items: string; color: string }>;
  };
  footer: {
    creditPrefix: string;
    creditRole: string;
    countLabel: (count: number) => string;
  };
  modal: {
    audienceLabel: string;
    featuresLabel: string;
    close: string;
    visitPlatform: string;
  };
  verticals: Record<VerticalKey, string>;
}

export const UI_COPY: Record<Locale, UiCopy> = {
  pt: {
    metaTitle: 'GenioPlay — Portfólio & Plataforma de Operações',
    nav: {
      brandSub: '/ Produtos',
      featured: 'Carros-chefe',
      catalog: 'Catálogo',
      creator: 'Ramon Cerqueira',
      stack: 'Engenharia',
      restrictedArea: 'Área Restrita'
    },
    hero: {
      badge: (count) => `${count} plataformas em produção`,
      titlePart1: 'Produtos ',
      titleHighlight1: 'SaaS',
      titlePart2: ' prontos para vender, experiências ',
      titleHighlight2: 'reais',
      titlePart3: ' e software que ',
      titleHighlight3: 'escala',
      titleEnd: '.',
      subtitle:
        'Conheça o ecossistema GenioPlay: sistemas de gestão comercial, barbearias, gastronomia, marketplaces, educação, logística e inteligência artificial operando todos os dias na nuvem.',
      ctaPrimary: 'Ver carros-chefe',
      ctaSecondary: (count) => `Explorar todos (${count})`
    },
    featured: {
      eyebrow: 'Portfólio Comercial',
      title: 'Carros-chefe do ecossistema',
      subtitle:
        'Clique em qualquer plataforma para ver para quem serve, principais funcionalidades e acessar o sistema no ar.',
      live: 'No ar',
      viewDetails: 'Ver detalhes →',
      visit: 'Visitar'
    },
    catalog: {
      eyebrow: 'Catálogo Completo',
      title: 'Todas as soluções por segmento',
      searchPlaceholder: 'Buscar produto, segmento ou função...',
      all: 'Todos',
      flagships: 'Carros-chefe',
      open: 'Abrir',
      coverAlt: (name) => `Capa do projeto ${name}`
    },
    creator: {
      eyebrow: 'Criador & Arquitetura',
      roleLine: 'Desenvolvedor Senior Fullstack · Salvador, BA',
      github: 'GitHub',
      vercelPortfolio: 'Portfólio Vercel',
      bio: 'Desenvolvedor Senior Fullstack com atuação ponta a ponta em arquitetura, frontend, backend, banco de dados, integrações, publicação e sustentação em produção. Combina visão de produto e UI/UX com engenharia sólida em sistemas web, SaaS, PWAs, APIs e infraestrutura Linux/Windows em VPS.',
      currentBadge: 'Atual',
      experienceRole: 'Desenvolvedor Fullstack · Salvador - BA',
      experienceBullets: [
        'Evolução e modernização de sistemas empresariais em C#, ASP.NET WebForms e .NET Framework',
        'Aplicações modernas com React, Next.js, TypeScript, Node.js, NestJS, Python, Django e Flask',
        'Modelagem e otimização de SQL Server e PostgreSQL (Prisma, Sequelize, Entity Framework)',
        'Publicação e sustentação em VPS com Nginx, PM2, IIS, SSL, DNS e Linux'
      ],
      corporateTitle: 'Projetos verificados em produção na Vercel',
      corporateNote: (count) => `+ ${count} repositórios públicos no GitHub`,
      educationTitle: 'Formação Acadêmica',
      education: [
        { degree: 'Desenvolvimento Web', school: 'Anhanguera · Jan/2024 – Jun/2026' },
        { degree: 'CST – Desenvolvedor Full Stack', school: 'Estácio · Jan/2023 – Dez/2024' },
        { degree: 'Técnico em Informática', school: 'Fundação Baiana de Engenharia · 2010 – 2012' }
      ],
      skillsTitle: 'Competências Técnicas',
      skills: [
        { label: 'Frontend & UI', value: 'React, Next.js, TypeScript, Tailwind CSS, Shadcn/UI, Framer Motion, PWA' },
        { label: 'Backend & APIs', value: 'Node.js, NestJS, Python, Django, DRF, Flask, C#, ASP.NET' },
        { label: 'Dados & Mobile', value: 'SQL Server, PostgreSQL, Prisma, React Native, Expo, Capacitor' },
        { label: 'Infra & DevOps', value: 'Linux, Windows Server, VPS, Nginx, PM2, IIS, SSL/HTTPS, Docker, Git' }
      ]
    },
    stack: {
      eyebrow: 'Engenharia',
      title: 'Arquitetura pronta para escalar negócios',
      subtitle:
        'Cada solução é entregue com código moderno, banco isolado, certificado SSL automático e monitoramento contínuo.',
      items: [
        { title: '01 · Interface & Produto', items: 'Next.js · React · TypeScript · Tailwind CSS', color: 'border-emerald-400/50' },
        { title: '02 · Backend & APIs', items: 'NestJS · Node.js · Django · Python · Java', color: 'border-orange-400/50' },
        { title: '03 · Dados & Tempo Real', items: 'PostgreSQL · Prisma ORM · Redis · Socket.IO', color: 'border-violet-400/50' },
        { title: '04 · Cloud & Operação', items: 'Linux VPS · Docker · Nginx · SSL · PM2 · systemd', color: 'border-white/25' }
      ]
    },
    footer: {
      creditPrefix: 'Idealizado e desenvolvido por',
      creditRole: '(Desenvolvedor Senior Fullstack)',
      countLabel: (count) => `${count} plataformas no ar`
    },
    modal: {
      audienceLabel: 'Para quem serve',
      featuresLabel: 'Principais funcionalidades',
      close: 'Fechar',
      visitPlatform: 'Acessar plataforma'
    },
    verticals: {
      COMERCIO_GESTAO: 'Gestão & Comércio',
      GASTRONOMIA_EVENTOS: 'Gastronomia & Eventos',
      MARKETPLACES: 'Marketplaces & Serviços',
      IA_PRODUTIVIDADE: 'IA & Produtividade',
      EDUCACAO_GOV: 'Educação & Gov',
      LOGISTICA_RH: 'Logística & RH',
      PETS_SOCIAL: 'Pets & Social'
    }
  },
  en: {
    metaTitle: 'GenioPlay — Portfolio & Operations Platform',
    nav: {
      brandSub: '/ Products',
      featured: 'Flagships',
      catalog: 'Catalog',
      creator: 'Ramon Cerqueira',
      stack: 'Engineering',
      restrictedArea: 'Admin Area'
    },
    hero: {
      badge: (count) => `${count} platforms in production`,
      titlePart1: 'Ready-to-sell ',
      titleHighlight1: 'SaaS',
      titlePart2: ' products, ',
      titleHighlight2: 'real',
      titlePart3: ' experiences, and software that ',
      titleHighlight3: 'scales',
      titleEnd: '.',
      subtitle:
        'Explore the GenioPlay ecosystem: retail management, barbershops, hospitality, marketplaces, education, logistics, and AI platforms running live in the cloud every day.',
      ctaPrimary: 'View flagships',
      ctaSecondary: (count) => `Explore all (${count})`
    },
    featured: {
      eyebrow: 'Commercial Portfolio',
      title: 'Ecosystem flagships',
      subtitle:
        'Click any platform to see who it serves, its core features, and open the live system.',
      live: 'Live',
      viewDetails: 'View details →',
      visit: 'Visit'
    },
    catalog: {
      eyebrow: 'Full Catalog',
      title: 'All solutions by segment',
      searchPlaceholder: 'Search product, segment, or feature...',
      all: 'All',
      flagships: 'Flagships',
      open: 'Open',
      coverAlt: (name) => `${name} project cover`
    },
    creator: {
      eyebrow: 'Creator & Architecture',
      roleLine: 'Senior Fullstack Developer · Salvador, Brazil',
      github: 'GitHub',
      vercelPortfolio: 'Vercel Portfolio',
      bio: 'Senior Fullstack Developer working end-to-end across architecture, frontend, backend, databases, integrations, deployment, and production operations. Combines product vision and UI/UX with solid engineering in web systems, SaaS, PWAs, APIs, and Linux/Windows VPS infrastructure.',
      currentBadge: 'Current',
      experienceRole: 'Fullstack Developer · Salvador, Brazil',
      experienceBullets: [
        'Evolution and modernization of enterprise systems in C#, ASP.NET WebForms, and .NET Framework',
        'Modern applications built with React, Next.js, TypeScript, Node.js, NestJS, Python, Django, and Flask',
        'Database modeling and optimization for SQL Server and PostgreSQL (Prisma, Sequelize, Entity Framework)',
        'VPS deployment and operations with Nginx, PM2, IIS, SSL, DNS, and Linux'
      ],
      corporateTitle: 'Verified live projects on Vercel',
      corporateNote: (count) => `+ ${count} public repositories on GitHub`,
      educationTitle: 'Education',
      education: [
        { degree: 'Web Development', school: 'Anhanguera · Jan 2024 – Jun 2026' },
        { degree: 'Degree in Full Stack Development', school: 'Estácio · Jan 2023 – Dec 2024' },
        { degree: 'IT Technician', school: 'Fundação Baiana de Engenharia · 2010 – 2012' }
      ],
      skillsTitle: 'Technical Skills',
      skills: [
        { label: 'Frontend & UI', value: 'React, Next.js, TypeScript, Tailwind CSS, Shadcn/UI, Framer Motion, PWA' },
        { label: 'Backend & APIs', value: 'Node.js, NestJS, Python, Django, DRF, Flask, C#, ASP.NET' },
        { label: 'Data & Mobile', value: 'SQL Server, PostgreSQL, Prisma, React Native, Expo, Capacitor' },
        { label: 'Infra & DevOps', value: 'Linux, Windows Server, VPS, Nginx, PM2, IIS, SSL/HTTPS, Docker, Git' }
      ]
    },
    stack: {
      eyebrow: 'Engineering',
      title: 'Architecture built to scale businesses',
      subtitle:
        'Every solution ships with modern code, isolated databases, automatic SSL certificates, and continuous monitoring.',
      items: [
        { title: '01 · Interface & Product', items: 'Next.js · React · TypeScript · Tailwind CSS', color: 'border-emerald-400/50' },
        { title: '02 · Backend & APIs', items: 'NestJS · Node.js · Django · Python · Java', color: 'border-orange-400/50' },
        { title: '03 · Data & Realtime', items: 'PostgreSQL · Prisma ORM · Redis · Socket.IO', color: 'border-violet-400/50' },
        { title: '04 · Cloud & Operations', items: 'Linux VPS · Docker · Nginx · SSL · PM2 · systemd', color: 'border-white/25' }
      ]
    },
    footer: {
      creditPrefix: 'Designed and developed by',
      creditRole: '(Senior Fullstack Developer)',
      countLabel: (count) => `${count} live platforms`
    },
    modal: {
      audienceLabel: 'Who it is for',
      featuresLabel: 'Key features',
      close: 'Close',
      visitPlatform: 'Open platform'
    },
    verticals: {
      COMERCIO_GESTAO: 'Management & Retail',
      GASTRONOMIA_EVENTOS: 'Hospitality & Events',
      MARKETPLACES: 'Marketplaces & Services',
      IA_PRODUTIVIDADE: 'AI & Productivity',
      EDUCACAO_GOV: 'Education & Gov',
      LOGISTICA_RH: 'Logistics & HR',
      PETS_SOCIAL: 'Pets & Social'
    }
  },
  es: {
    metaTitle: 'GenioPlay — Portafolio y Plataforma de Operaciones',
    nav: {
      brandSub: '/ Productos',
      featured: 'Destacados',
      catalog: 'Catálogo',
      creator: 'Ramon Cerqueira',
      stack: 'Ingeniería',
      restrictedArea: 'Área Restringida'
    },
    hero: {
      badge: (count) => `${count} plataformas en producción`,
      titlePart1: 'Productos ',
      titleHighlight1: 'SaaS',
      titlePart2: ' listos para vender, experiencias ',
      titleHighlight2: 'reales',
      titlePart3: ' y software que ',
      titleHighlight3: 'escala',
      titleEnd: '.',
      subtitle:
        'Conoce el ecosistema GenioPlay: gestión comercial, barberías, gastronomía, marketplaces, educación, logística e inteligencia artificial operando todos los días en la nube.',
      ctaPrimary: 'Ver destacados',
      ctaSecondary: (count) => `Explorar todos (${count})`
    },
    featured: {
      eyebrow: 'Portafolio Comercial',
      title: 'Productos insignia del ecosistema',
      subtitle:
        'Haz clic en cualquier plataforma para ver para quién sirve, sus funcionalidades clave y acceder al sistema en vivo.',
      live: 'En línea',
      viewDetails: 'Ver detalles →',
      visit: 'Visitar'
    },
    catalog: {
      eyebrow: 'Catálogo Completo',
      title: 'Todas las soluciones por segmento',
      searchPlaceholder: 'Buscar producto, segmento o función...',
      all: 'Todos',
      flagships: 'Destacados',
      open: 'Abrir',
      coverAlt: (name) => `Portada del proyecto ${name}`
    },
    creator: {
      eyebrow: 'Creador y Arquitectura',
      roleLine: 'Desarrollador Senior Fullstack · Salvador, Brasil',
      github: 'GitHub',
      vercelPortfolio: 'Portafolio Vercel',
      bio: 'Desarrollador Senior Fullstack con actuación integral en arquitectura, frontend, backend, bases de datos, integraciones, despliegue y operación en producción. Combina visión de producto y UI/UX con ingeniería sólida en sistemas web, SaaS, PWAs, APIs e infraestructura Linux/Windows en VPS.',
      currentBadge: 'Actual',
      experienceRole: 'Desarrollador Fullstack · Salvador, Brasil',
      experienceBullets: [
        'Evolución y modernización de sistemas empresariales en C#, ASP.NET WebForms y .NET Framework',
        'Aplicaciones modernas con React, Next.js, TypeScript, Node.js, NestJS, Python, Django y Flask',
        'Modelado y optimización de SQL Server y PostgreSQL (Prisma, Sequelize, Entity Framework)',
        'Despliegue y soporte en VPS con Nginx, PM2, IIS, SSL, DNS y Linux'
      ],
      corporateTitle: 'Proyectos verificados en producción en Vercel',
      corporateNote: (count) => `+ ${count} repositorios públicos en GitHub`,
      educationTitle: 'Formación Académica',
      education: [
        { degree: 'Desarrollo Web', school: 'Anhanguera · Ene/2024 – Jun/2026' },
        { degree: 'CST – Desarrollador Full Stack', school: 'Estácio · Ene/2023 – Dic/2024' },
        { degree: 'Técnico en Informática', school: 'Fundação Baiana de Engenharia · 2010 – 2012' }
      ],
      skillsTitle: 'Competencias Técnicas',
      skills: [
        { label: 'Frontend & UI', value: 'React, Next.js, TypeScript, Tailwind CSS, Shadcn/UI, Framer Motion, PWA' },
        { label: 'Backend & APIs', value: 'Node.js, NestJS, Python, Django, DRF, Flask, C#, ASP.NET' },
        { label: 'Datos & Mobile', value: 'SQL Server, PostgreSQL, Prisma, React Native, Expo, Capacitor' },
        { label: 'Infra & DevOps', value: 'Linux, Windows Server, VPS, Nginx, PM2, IIS, SSL/HTTPS, Docker, Git' }
      ]
    },
    stack: {
      eyebrow: 'Ingeniería',
      title: 'Arquitectura lista para escalar negocios',
      subtitle:
        'Cada solución se entrega con código moderno, base de datos aislada, certificado SSL automático y monitoreo continuo.',
      items: [
        { title: '01 · Interfaz y Producto', items: 'Next.js · React · TypeScript · Tailwind CSS', color: 'border-emerald-400/50' },
        { title: '02 · Backend y APIs', items: 'NestJS · Node.js · Django · Python · Java', color: 'border-orange-400/50' },
        { title: '03 · Datos y Tiempo Real', items: 'PostgreSQL · Prisma ORM · Redis · Socket.IO', color: 'border-violet-400/50' },
        { title: '04 · Cloud y Operación', items: 'Linux VPS · Docker · Nginx · SSL · PM2 · systemd', color: 'border-white/25' }
      ]
    },
    footer: {
      creditPrefix: 'Ideado y desarrollado por',
      creditRole: '(Desarrollador Senior Fullstack)',
      countLabel: (count) => `${count} plataformas en línea`
    },
    modal: {
      audienceLabel: 'Para quién sirve',
      featuresLabel: 'Funcionalidades principales',
      close: 'Cerrar',
      visitPlatform: 'Acceder a la plataforma'
    },
    verticals: {
      COMERCIO_GESTAO: 'Gestión y Comercio',
      GASTRONOMIA_EVENTOS: 'Gastronomía y Eventos',
      MARKETPLACES: 'Marketplaces y Servicios',
      IA_PRODUTIVIDADE: 'IA y Productividad',
      EDUCACAO_GOV: 'Educación y Gob',
      LOGISTICA_RH: 'Logística y RRHH',
      PETS_SOCIAL: 'Mascotas y Social'
    }
  },
  zh: {
    metaTitle: 'GenioPlay — 作品集与运营平台',
    nav: {
      brandSub: '/ 产品',
      featured: '核心产品',
      catalog: '全部目录',
      creator: 'Ramon Cerqueira',
      stack: '技术架构',
      restrictedArea: '管理后台'
    },
    hero: {
      badge: (count) => `${count} 个线上生产平台`,
      titlePart1: '可直接商业化的 ',
      titleHighlight1: 'SaaS',
      titlePart2: ' 产品、',
      titleHighlight2: '真实',
      titlePart3: '体验与可',
      titleHighlight3: '扩展',
      titleEnd: '软件。',
      subtitle:
        '探索 GenioPlay 生态系统：涵盖零售管理、理发店 SaaS、餐饮活动、服务市场、教育政务、物流招聘与人工智能平台，每日在云端稳定运行。',
      ctaPrimary: '查看核心产品',
      ctaSecondary: (count) => `浏览全部 (${count})`
    },
    featured: {
      eyebrow: '商业产品矩阵',
      title: '生态系统核心产品',
      subtitle: '点击任意平台即可查看适用人群、核心功能并访问线上系统。',
      live: '运行中',
      viewDetails: '查看详情 →',
      visit: '访问'
    },
    catalog: {
      eyebrow: '完整目录',
      title: '按行业分类的所有解决方案',
      searchPlaceholder: '搜索产品、行业或功能...',
      all: '全部',
      flagships: '核心产品',
      open: '打开',
      coverAlt: (name) => `${name} 项目封面`
    },
    creator: {
      eyebrow: '创始人与架构',
      roleLine: '高级全栈工程师 · 巴西萨尔瓦多',
      github: 'GitHub',
      vercelPortfolio: 'Vercel 作品集',
      bio: '高级全栈工程师，具备从架构设计、前端、后端、数据库、系统集成到生产部署与运维的端到端实战经验。将产品视野与 UI/UX 设计相结合，在 Web 系统、SaaS、PWA、API 及 Linux/Windows VPS 基础设施领域拥有扎实工程能力。',
      currentBadge: '现任',
      experienceRole: '全栈工程师 · 巴西萨尔瓦多',
      experienceBullets: [
        '使用 C#、ASP.NET WebForms 与 .NET Framework 迭代并现代化企业级系统',
        '使用 React、Next.js、TypeScript、Node.js、NestJS、Python、Django 与 Flask 构建现代应用',
        'SQL Server 与 PostgreSQL 数据库建模及性能优化（Prisma、Sequelize、Entity Framework）',
        '基于 Nginx、PM2、IIS、SSL、DNS 与 Linux 的 VPS 部署与运维保障'
      ],
      corporateTitle: '已验证的 Vercel 线上项目',
      corporateNote: (count) => `+ GitHub 上 ${count} 个公开仓库`,
      educationTitle: '教育背景',
      education: [
        { degree: 'Web 开发', school: 'Anhanguera · 2024/01 – 2026/06' },
        { degree: '全栈开发专业学位', school: 'Estácio · 2023/01 – 2024/12' },
        { degree: '计算机信息技术专科', school: 'Fundação Baiana de Engenharia · 2010 – 2012' }
      ],
      skillsTitle: '技术栈与能力',
      skills: [
        { label: '前端与 UI', value: 'React, Next.js, TypeScript, Tailwind CSS, Shadcn/UI, Framer Motion, PWA' },
        { label: '后端与 API', value: 'Node.js, NestJS, Python, Django, DRF, Flask, C#, ASP.NET' },
        { label: '数据与移动端', value: 'SQL Server, PostgreSQL, Prisma, React Native, Expo, Capacitor' },
        { label: '基础设施与运维', value: 'Linux, Windows Server, VPS, Nginx, PM2, IIS, SSL/HTTPS, Docker, Git' }
      ]
    },
    stack: {
      eyebrow: '技术架构',
      title: '为业务增长而生的可扩展架构',
      subtitle: '每套系统均采用现代化代码架构、独立数据库、自动 SSL 证书与持续监控。',
      items: [
        { title: '01 · 界面与产品', items: 'Next.js · React · TypeScript · Tailwind CSS', color: 'border-emerald-400/50' },
        { title: '02 · 后端与 API', items: 'NestJS · Node.js · Django · Python · Java', color: 'border-orange-400/50' },
        { title: '03 · 数据与实时通信', items: 'PostgreSQL · Prisma ORM · Redis · Socket.IO', color: 'border-violet-400/50' },
        { title: '04 · 云端与运维', items: 'Linux VPS · Docker · Nginx · SSL · PM2 · systemd', color: 'border-white/25' }
      ]
    },
    footer: {
      creditPrefix: '构想并开发：',
      creditRole: '（高级全栈工程师）',
      countLabel: (count) => `${count} 个平台在线运行`
    },
    modal: {
      audienceLabel: '适用人群',
      featuresLabel: '核心功能',
      close: '关闭',
      visitPlatform: '访问平台'
    },
    verticals: {
      COMERCIO_GESTAO: '管理与商业',
      GASTRONOMIA_EVENTOS: '餐饮与活动',
      MARKETPLACES: '市场与服务',
      IA_PRODUTIVIDADE: 'AI 与效率工具',
      EDUCACAO_GOV: '教育与政务',
      LOGISTICA_RH: '物流与招聘',
      PETS_SOCIAL: '宠物与社交'
    }
  }
};

interface ProjectTranslation {
  tagline: string;
  summary: string;
  audience: string;
  features: string[];
}

export const CATALOG_I18N: Record<Exclude<Locale, 'pt'>, Record<string, ProjectTranslation>> = {
  en: {
    meucomercio: {
      tagline: 'POS, inventory, finance, and complete management for real retail stores.',
      summary:
        'Built to replace notebooks and spreadsheets in local retail. Centralizes counter sales, real-time stock control, accounts payable/receivable, and daily profit visibility.',
      audience: 'Grocery stores, neighborhood shops, retailers, and small merchants',
      features: [
        'Fast point-of-sale checkout with payment tracking',
        'Inventory management with low-stock alerts and history',
        'Financial control with cash flow and real profit margins',
        'Simple mobile-friendly dashboard to monitor the store'
      ]
    },
    barberpro: {
      tagline: 'Online booking, commissions, and WhatsApp automation for barbershops.',
      summary:
        'Complete platform to professionalize barbershop operations, reduce no-shows, and grow recurring revenue. Clients book in seconds while owners track cash flow and team output in real time.',
      audience: 'Independent barbershops, chains, and men’s grooming studios',
      features: [
        'Online booking by barber, service, and time slot',
        'Automated WhatsApp reminders and replies (Evolution API)',
        'Automatic commission and team payout calculations',
        'Daily financial tracking, CRM, and haircut history'
      ]
    },
    pretobar: {
      tagline: 'Social experience, cultural agenda, and digital management for bars.',
      summary:
        'Combines an interactive app for guests (check-ins, posts, promos, and coupons) with a full admin dashboard to manage events, banners, menu, and customer engagement.',
      audience: 'Bars, restaurants, music venues, and hospitality groups',
      features: [
        'Social app with check-ins, official posts, and audience interaction',
        'Digital coupon issuance and in-venue validation',
        'Admin dashboard for events, banners, and moderation',
        'Team and permission management with enhanced security'
      ]
    },
    pirambeira: {
      tagline: 'Community, events, and digital loyalty for hospitality venues.',
      summary:
        'Turns walk-in guests into an active community. Brings together ephemeral stories, promotions, event calendars, and an independent admin dashboard to boost repeat visits.',
      audience: 'Bars, rooftops, restaurants, and event producers',
      features: [
        'Auto-expiring stories and official news feed',
        'Complete promotional coupon system with on-site validation',
        'Admin panel to customize logo, cover, hours, and contacts',
        'Team access control with secure first-login setup'
      ]
    },
    meifacil: {
      tagline: 'Simplified financial organization and tax routines for solo entrepreneurs.',
      summary:
        'Helps micro-entrepreneurs stay organized without complex spreadsheets. Centralizes CPF/CNPJ login, compliance tracking, and clear financial health metrics.',
      audience: 'Micro-entrepreneurs (MEI) and freelancers',
      features: [
        'Secure CPF/CNPJ login with encrypted protection',
        'Simplified income and expense financial dashboard',
        'Tracking of monthly obligations and tax routines',
        'Dedicated admin area for operational oversight'
      ]
    },
    rag: {
      tagline: 'Operational knowledge workspace and intelligent workflows.',
      summary:
        'Internal operating system designed to organize projects, knowledge bases, and technical decisions with AI readiness and organization-level governance.',
      audience: 'Engineering teams, founders, and digital operations',
      features: [
        'Centralized workspace by organization and permissions',
        'Structured knowledge base ready for intelligent search',
        'Admin panel for user and resource management',
        'Modern Next.js + Prisma + PostgreSQL architecture'
      ]
    },
    trampos: {
      tagline: 'Service and task marketplace built on trust and speed.',
      summary:
        'Connects customers who need tasks done with qualified providers inside a cinematic scroll experience. End-to-end flow with task posting, bidding, and execution management.',
      audience: 'End customers, freelance providers, and service companies',
      features: [
        'Interactive landing page with scroll-driven visuals',
        'Task posting, applications, and execution tracking',
        'Dedicated dashboards for clients, providers, and admins',
        'Structured workflow to track deliveries securely'
      ]
    },
    kandidatu: {
      tagline: 'Recruitment, job board, and applicant tracking platform.',
      summary:
        'Modernizes hiring by centralizing job postings, candidate screening, and application tracking in a fast portal powered by a robust Django backend.',
      audience: 'Hiring companies, HR teams, and job seekers',
      features: [
        'Full job management and application workflows',
        'Dedicated candidate portal and Django admin dashboard',
        'Structured API ready for external integrations',
        'Secure authentication with password recovery'
      ]
    },
    deliveryguardian: {
      tagline: 'Real-time route, delivery, and logistics control.',
      summary:
        'Provides full visibility across delivery operations with role-based views (Admin, Supervisor, Driver). Cuts last-mile errors and organizes clients, vehicles, and routes in one panel.',
      audience: 'Carriers, distributors, and in-house delivery fleets',
      features: [
        'Separate dashboards for Admin, Supervisor, and Driver',
        'Route, client, and operational tracking management',
        'Clustered VPS deployment for high availability',
        'Secure role-based authentication and access control'
      ]
    },
    techfix: {
      tagline: 'Marketplace to find and hire specialized technicians.',
      summary:
        'Bridges customers needing technical assistance with qualified professionals. Includes a technician dashboard, customer portal, and full admin control.',
      audience: 'Consumers, businesses, and maintenance technicians',
      features: [
        'Search specialized technicians by region and service',
        'Exclusive dashboard for technicians to manage leads',
        'Admin panel for moderation and platform governance',
        'Scalable NestJS API with dedicated Redis cache'
      ]
    },
    escolatakir: {
      tagline: 'Multi-tenant school management system with a Java backend.',
      summary:
        'Complete platform for schools to manage students, teachers, classes, documents, and official certificate verification with strict multi-tenant isolation.',
      audience: 'Schools, school networks, and education departments',
      features: [
        'Multi-tenant architecture isolated per institution',
        'Academic management for students, classes, and staff',
        'Core Java API integrated with certificate validation',
        'Role-based access control and document generation'
      ]
    },
    genioplay: {
      tagline: 'Core education platform and admin-master portal.',
      summary:
        'Central educational portal of the GenioPlay ecosystem, connecting students, guardians, and administrators with dedicated role dashboards.',
      audience: 'Students, guardians, and education managers',
      features: [
        'Separate dashboards for student, guardian, and admin',
        'Secure authentication and password recovery',
        'Scalable Next.js + Prisma + PostgreSQL foundation'
      ]
    },
    matchanimal: {
      tagline: 'Real-time social network and matching app for pet owners.',
      summary:
        'Pet-focused app connecting owners and animals with instant discovery, daily super matches, and real-time chat powered by Socket.IO.',
      audience: 'Pet owners, NGOs, and animal communities',
      features: [
        'Pet discovery and matching engine',
        'Real-time messaging and events via Socket.IO',
        'Admin control backed by a security allowlist'
      ]
    },
    richards: {
      tagline: 'Member area, courses, and performance tracking for students.',
      summary:
        'Hands-on learning platform with structured lessons, private community, and individual tracking for ad spend, revenue, and ROI per student.',
      audience: 'Course creators, mentors, and paid communities',
      features: [
        'Member area supporting multiple courses and lessons',
        'Private per-student financial performance tracking',
        'Dedicated Redis infrastructure for high speed'
      ]
    },
    mgbp: {
      tagline: 'Institutional portal for member and board management.',
      summary:
        'Complete institutional system with granular roles for Administration, Presidency, Secretariat, Finance, and Members.',
      audience: 'Associations, organizations, and institutions',
      features: [
        'Granular role control (Admin, President, Secretary, Finance)',
        'Django + Gunicorn backend paired with modern frontend',
        'Centralized member and record management'
      ]
    },
    celebrate: {
      tagline: 'Digital invitations and event guest management.',
      summary:
        'Organizes celebrations and social events with RSVP confirmation and a dedicated admin dashboard.',
      audience: 'Event planners, birthdays, and social celebrations',
      features: [
        'Interactive, responsive event page',
        'Admin dashboard for event data and guest lists',
        'Lightweight Node.js API backed by PostgreSQL'
      ]
    },
    proximous: {
      tagline: 'Web application and Python API for proximity operations.',
      summary:
        'Combines a real-time Python backend with a fast web interface for agile operational management.',
      audience: 'Teams and operations requiring real-time response',
      features: [
        'Python backend API with Socket.IO support',
        'Fast, responsive web interface',
        'Dedicated PostgreSQL database'
      ]
    },
    vitrine: {
      tagline: 'Digital catalog and product showcase powered by Prisma API.',
      summary:
        'Displays products professionally online with fast loading and a structured Node.js + Prisma backend.',
      audience: 'Retailers and brands selling or showcasing online',
      features: [
        'Mobile-optimized digital product catalog',
        'Structured REST API using Prisma ORM',
        'Isolated production and development environments'
      ]
    },
    validacaocertificado: {
      tagline: 'Public lookup and authenticity check for EscolaTakir certificates.',
      summary:
        'Government-facing panel integrated with EscolaTakir’s core Java API to verify issued certificates in seconds.',
      audience: 'Public agencies, employers, and students',
      features: [
        'Instant verification integrated with core Java API',
        'Clean, fast, accessible public interface',
        'HTTPS security and high availability'
      ]
    }
  },
  es: {
    meucomercio: {
      tagline: 'TPV, inventario, finanzas y gestión completa para comercios reales.',
      summary:
        'Creado para reemplazar libretas y hojas de cálculo en el comercio local. Centraliza ventas en caja, inventario en tiempo real, cuentas por pagar/cobrar y ganancia diaria.',
      audience: 'Tiendas de barrio, minimercados, minoristas y pequeños comerciantes',
      features: [
        'Punto de venta ágil con control de ventas y pagos',
        'Gestión de stock con alertas de reposición e historial',
        'Control financiero con flujo de caja y margen real',
        'Panel gerencial sencillo para seguir el negocio desde el móvil'
      ]
    },
    barberpro: {
      tagline: 'Agenda online, comisiones y automatización WhatsApp para barberías.',
      summary:
        'Sistema completo para profesionalizar la barbería, reducir ausencias y aumentar ingresos recurrentes. El cliente reserva en segundos y el dueño controla caja y equipo en tiempo real.',
      audience: 'Barberías independientes, cadenas y estudios masculinos',
      features: [
        'Reservas online por barbero, servicio y horario',
        'Recordatorios y atención automática por WhatsApp (Evolution API)',
        'Cálculo automático de comisiones y pagos del equipo',
        'Control financiero diario, clientes e historial de cortes'
      ]
    },
    pretobar: {
      tagline: 'Experiencia social, agenda cultural y gestión digital para bares.',
      summary:
        'Combina una app interactiva para clientes (check-in, publicaciones, promociones y cupones) con un panel administrativo completo para eventos, banners y menú.',
      audience: 'Bares, restaurantes, salas de conciertos y grupos gastronómicos',
      features: [
        'App social con check-in, publicaciones oficiales e interacción',
        'Emisión y validación digital de cupones promocionales',
        'Panel administrativo para agenda, banners y moderación',
        'Gestión de equipo y permisos con seguridad reforzada'
      ]
    },
    pirambeira: {
      tagline: 'Comunidad, eventos y fidelización digital para locales.',
      summary:
        'Convierte al público presencial en una comunidad activa. Reúne stories temporales, promociones, agenda de eventos y panel de gestión independiente.',
      audience: 'Bares, rooftops, restaurantes y productores de eventos',
      features: [
        'Stories con expiración automática y feed de novedades',
        'Sistema completo de cupones con validación en el local',
        'Panel administrativo para personalizar logo, portada y horarios',
        'Control de equipo con primer acceso seguro y permisos'
      ]
    },
    meifacil: {
      tagline: 'Organización financiera y rutina fiscal simplificada para autónomos.',
      summary:
        'Ayuda a microemprendedores a mantener el negocio al día sin hojas complejas. Centraliza acceso CPF/CNPJ, obligaciones y salud financiera.',
      audience: 'Microemprendedores (MEI) y trabajadores autónomos',
      features: [
        'Acceso seguro con CPF/CNPJ y protección cifrada',
        'Panel financiero simplificado con ingresos y gastos',
        'Seguimiento de obligaciones y rutinas fiscales',
        'Área administrativa dedicada para gestión operativa'
      ]
    },
    rag: {
      tagline: 'Workspace operativo de conocimiento y flujos inteligentes.',
      summary:
        'Sistema operativo interno diseñado para organizar proyectos, base de conocimiento y decisiones técnicas con apoyo de IA y gobernanza por organización.',
      audience: 'Equipos de tecnología, fundadores y operaciones digitales',
      features: [
        'Workspace centralizado por organización y permisos',
        'Base de conocimiento lista para búsqueda inteligente',
        'Panel administrativo para usuarios y recursos',
        'Arquitectura moderna en Next.js + Prisma + PostgreSQL'
      ]
    },
    trampos: {
      tagline: 'Marketplace de servicios y misiones con confianza y agilidad.',
      summary:
        'Conecta clientes que necesitan resolver tareas con prestadores calificados en una experiencia cinematográfica. Flujo completo de publicación, selección y seguimiento.',
      audience: 'Clientes finales, prestadores autónomos y empresas de servicios',
      features: [
        'Landing page interactiva guiada por scroll',
        'Publicación de misiones, postulaciones y seguimiento',
        'Paneles dedicados para cliente, ejecutor y administrador',
        'Flujo seguro y estructurado para control de entregas'
      ]
    },
    kandidatu: {
      tagline: 'Plataforma de reclutamiento, vacantes y gestión de candidatos.',
      summary:
        'Moderniza procesos de selección centralizando vacantes, filtrado y seguimiento de postulaciones con un backend Django robusto.',
      audience: 'Empresas contratantes, RRHH y profesionales',
      features: [
        'Gestión completa de vacantes y flujo de postulaciones',
        'Área de candidatos y panel administrativo Django',
        'API estructurada lista para integraciones externas',
        'Autenticación segura con recuperación de acceso'
      ]
    },
    deliveryguardian: {
      tagline: 'Control de rutas, entregas y operación logística en tiempo real.',
      summary:
        'Visibilidad total de entregas con gestión por perfil (Admin, Supervisor y Conductor). Reduce fallos en la última milla y organiza clientes, vehículos y rutas.',
      audience: 'Transportadoras, distribuidoras y operaciones de reparto propio',
      features: [
        'Paneles separados para Admin, Supervisor y Conductor',
        'Gestión de rutas, clientes y rastreo operativo',
        'Despliegue en clúster para alta disponibilidad en VPS',
        'Autenticación segura y permisos por rol'
      ]
    },
    techfix: {
      tagline: 'Marketplace para encontrar y contratar técnicos especializados.',
      summary:
        'Conecta clientes que necesitan asistencia técnica con profesionales calificados. Incluye panel de técnico, área de cliente y administración completa.',
      audience: 'Consumidores, empresas y técnicos de mantenimiento',
      features: [
        'Búsqueda de técnicos especializados por región y servicio',
        'Dashboard exclusivo para que los técnicos gestionen oportunidades',
        'Panel administrativo para moderación y control',
        'API NestJS escalable con caché Redis dedicado'
      ]
    },
    escolatakir: {
      tagline: 'Sistema de gestión escolar multi-tenant con backend Java.',
      summary:
        'Estructura completa para escuelas: gestión de alumnos, docentes, clases, documentos y validación oficial de certificados con aislamiento multi-tenant.',
      audience: 'Escuelas, redes educativas y organismos públicos',
      features: [
        'Arquitectura multi-tenant aislada por institución',
        'Gestión académica de alumnos, clases y personal',
        'API central en Java integrada a validación de certificados',
        'Control de acceso por rol y generación de documentos'
      ]
    },
    genioplay: {
      tagline: 'Plataforma principal de educación y panel admin-master.',
      summary:
        'Portal educativo central de GenioPlay que conecta alumnos, tutores y administradores con paneles dedicados por perfil.',
      audience: 'Alumnos, tutores y gestores educativos',
      features: [
        'Paneles separados para alumno, tutor y administrador',
        'Autenticación y recuperación de contraseña seguras',
        'Base escalable en Next.js + Prisma + PostgreSQL'
      ]
    },
    matchanimal: {
      tagline: 'Red social y match para tutores y mascotas en tiempo real.',
      summary:
        'App enfocada en el mundo pet que conecta tutores y animales con interacción instantánea, super matches diarios y chat vía Socket.IO.',
      audience: 'Tutores de mascotas, ONGs y comunidades animalistas',
      features: [
        'Sistema de descubrimiento y match entre mascotas',
        'Mensajes y eventos en tiempo real con Socket.IO',
        'Control administrativo por lista blanca de seguridad'
      ]
    },
    richards: {
      tagline: 'Área de miembros, cursos y gestión de resultados para alumnos.',
      summary:
        'Plataforma de enseñanza práctica con clases, comunidad privada y control financiero individual de tráfico, ingresos y ROI por alumno.',
      audience: 'Infoproductores, mentorías y comunidades de pago',
      features: [
        'Área de miembros para múltiples cursos y lecciones',
        'Control financiero individual y privado por alumno',
        'Infraestructura con Redis dedicado de alto rendimiento'
      ]
    },
    mgbp: {
      tagline: 'Portal institucional con gestión de miembros y directiva.',
      summary:
        'Sistema integral para administración institucional con niveles de acceso para Administración, Presidencia, Secretaría, Finanzas y Miembros.',
      audience: 'Asociaciones, organizaciones y entidades institucionales',
      features: [
        'Control granular de roles (Admin, Presidente, Secretario, Finanzas)',
        'Backend Django + Gunicorn con frontend moderno',
        'Gestión centralizada de asociados y registros'
      ]
    },
    celebrate: {
      tagline: 'Invitaciones digitales y gestión de eventos e invitados.',
      summary:
        'Organiza celebraciones y eventos sociales con confirmación de asistencia y panel administrativo dedicado.',
      audience: 'Organizadores de eventos, cumpleaños y celebraciones',
      features: [
        'Página interactiva y responsiva del evento',
        'Panel administrativo para datos e invitados',
        'API Node.js ligera con PostgreSQL'
      ]
    },
    proximous: {
      tagline: 'Aplicación web y API Python para operación de proximidad.',
      summary:
        'Combina backend Python en tiempo real con interfaz web dedicada para gestión ágil.',
      audience: 'Equipos que requieren respuesta en tiempo real',
      features: [
        'Backend Python con API y soporte Socket.IO',
        'Interfaz web rápida y responsiva',
        'Base de datos PostgreSQL dedicada'
      ]
    },
    vitrine: {
      tagline: 'Catálogo digital y vitrina de productos con API Prisma.',
      summary:
        'Muestra productos de forma profesional online con carga rápida y backend en Node.js y Prisma.',
      audience: 'Comercios y marcas que venden o exhiben catálogo online',
      features: [
        'Catálogo digital optimizado para móviles',
        'API REST estructurada con Prisma ORM',
        'Entornos separados de producción y desarrollo'
      ]
    },
    validacaocertificado: {
      tagline: 'Consulta pública y autenticidad de certificados EscolaTakir.',
      summary:
        'Panel gubernamental integrado a la API central de EscolaTakir para verificar en segundos la autenticidad de certificados.',
      audience: 'Organismos públicos, empleadores y alumnos',
      features: [
        'Verificación instantánea integrada a la API Java',
        'Interfaz pública limpia, rápida y accesible',
        'Seguridad HTTPS y alta disponibilidad'
      ]
    }
  },
  zh: {
    meucomercio: {
      tagline: '面向实体零售门店的 POS 收银、库存、财务与一体化管理系统。',
      summary:
        '专为替代传统记账本和表格而打造。集中管理柜台收银、实时库存、应收应付账款及每日利润看板。',
      audience: '社区超市、便利店、零售商及中小商户',
      features: [
        '高效前台收银与多种支付方式管理',
        '实时库存预警与进出库历史记录',
        '现金流与真实利润率财务管控',
        '简洁易用的移动端经营看板'
      ]
    },
    barberpro: {
      tagline: '理发店在线预约、提成核算与 WhatsApp 自动化营销系统。',
      summary:
        '助力理发店实现数字化升级、降低爽约率并提升复购收入。顾客秒级预约，店主实时掌控营收与团队业绩。',
      audience: '独立理发店、连锁品牌及男士造型工作室',
      features: [
        '按理发师、服务项目和时段在线预约',
        '基于 WhatsApp (Evolution API) 的自动提醒与客服',
        '自动计算团队提成与结算报表',
        '每日财务统计、客户档案与理发记录'
      ]
    },
    pretobar: {
      tagline: '酒吧社交互动、文化活动日程与数字化运营平台。',
      summary:
        '结合顾客端互动应用（签到、动态、促销与优惠券）与功能完善的后台管理系统，掌控活动、横幅、菜单及客户关系。',
      audience: '酒吧、餐厅、Livehouse 及餐饮集团',
      features: [
        '支持签到、官方动态与互动的社交应用',
        '电子优惠券发放与到店核销系统',
        '活动日程、横幅广告与内容审核后台',
        '高安全性的团队权限管理'
      ]
    },
    pirambeira: {
      tagline: '面向线下门店的社群运营、活动发布与数字化会员留存系统。',
      summary:
        '将到店客流转化为活跃社群。集合限时动态、优惠活动、日程表及独立管理后台，强化品牌影响力与客户复购。',
      audience: '酒吧、露台餐厅及活动主办方',
      features: [
        '自动过期限时动态与官方资讯流',
        '完整的促销优惠券与到店核销体系',
        '后台自定义 Logo、封面、营业时间与联系方式',
        '安全的首次登录引导与团队权限分配'
      ]
    },
    meifacil: {
      tagline: '面向个体创业者的极简财务整理与税务合规助手。',
      summary:
        '帮助小微个体户摆脱复杂表格，集中管理 CPF/CNPJ 账户登录、月度义务提醒及清晰财务状况。',
      audience: '个体微创业者（MEI）及自由职业者',
      features: [
        '基于 CPF/CNPJ 的加密安全登录',
        '简洁直观的收支财务看板',
        '月度税务与合规事项跟踪',
        '专用后台运营管理中心'
      ]
    },
    rag: {
      tagline: '智能化知识工作空间与业务流操作系统。',
      summary:
        '专为组织项目、知识库及技术决策设计的内部操作系统，支持 AI 检索扩展与组织级权限治理。',
      audience: '技术团队、创始人及数字化运营团队',
      features: [
        '按组织与权限隔离的集中式工作空间',
        '面向智能检索的结构化知识库',
        '用户与资源管理后台',
        '现代化 Next.js + Prisma + PostgreSQL 架构'
      ]
    },
    trampos: {
      tagline: '兼具信任感与效率的任务及服务撮合市场。',
      summary:
        '通过极具沉浸感的滚动交互体验连接需求方与专业服务者，涵盖任务发布、接单竞标与履约管理全流程。',
      audience: '终端客户、自由职业者与服务型企业',
      features: [
        '滚动驱动视觉体验的交互式落地页',
        '任务发布、申请接单与执行进度跟踪',
        '客户、服务者与管理员专属独立看板',
        '安全规范的交付跟踪流程'
      ]
    },
    kandidatu: {
      tagline: '现代化招聘、职位发布与候选人管理系统。',
      summary:
        '基于稳健的 Django 后端，集中处理职位发布、简历筛选与申请进度追踪，全面提升招聘效率。',
      audience: '招聘企业、HR 团队与求职者',
      features: [
        '完整的职位管理与应聘流程',
        '候选人专区与 Django 管理后台',
        '便于外部集成的结构化 API',
        '安全身份认证与密码找回'
      ]
    },
    deliveryguardian: {
      tagline: '实时配送路线、订单交付与物流运营管控系统。',
      summary:
        '通过多角色看板（管理员、主管、司机）实现配送全程可视化，减少末端交付失误，统一管理客户、车辆与路线。',
      audience: '物流公司、经销商及自建配送车队',
      features: [
        '管理员、主管、司机三端独立面板',
        '路线、客户与运营状态实时追踪',
        'VPS 集群部署保障高可用性',
        '基于角色的精细化安全权限控制'
      ]
    },
    techfix: {
      tagline: '专业维修与技术服务人员预约撮合平台。',
      summary:
        '高效连接需要技术支持的客户与认证维修工程师，配备工程师看板、客户专区与完善后台。',
      audience: '个人消费者、企业及技术维修人员',
      features: [
        '按地区和服务类别检索专业技师',
        '技师专属订单与商机管理后台',
        '平台审核与治理管理中心',
        '基于 NestJS 与独立 Redis 缓存的高性能 API'
      ]
    },
    escolatakir: {
      tagline: '基于 Java 后端的多租户校园综合管理系统。',
      summary:
        '为学校提供学生、教师、班级、档案文档及官方证书核验的完整多租户隔离解决方案。',
      audience: '学校、教育集团及教育主管部门',
      features: [
        '按机构严格隔离的多租户架构',
        '学生、班级与教职工教务管理',
        '与证书查验平台打通的核心 Java API',
        '基于角色的访问控制与文档生成'
      ]
    },
    genioplay: {
      tagline: '核心教育平台与总控管理门户。',
      summary:
        'GenioPlay 生态的核心教育入口，为学生、家长和管理员提供各自专属的功能看板。',
      audience: '学生、家长及教育管理者',
      features: [
        '学生、家长与超级管理员独立面板',
        '安全登录与密码找回机制',
        '可扩展的 Next.js + Prisma + PostgreSQL 技术底座'
      ]
    },
    matchanimal: {
      tagline: '实时宠物主人社交与匹配应用。',
      summary:
        '专注宠物生态的社交应用，支持即时发现、每日超级匹配及基于 Socket.IO 的实时聊天。',
      audience: '宠物主人、公益组织及宠友社群',
      features: [
        '宠物发现与智能匹配机制',
        '基于 Socket.IO 的实时消息与事件推送',
        '基于安全白名单的后台管理机制'
      ]
    },
    richards: {
      tagline: '会员课程区与学员投放 ROI 数据跟踪平台。',
      summary:
        '结合体系化课程、私密社群与学员个人投放、营收及 ROI 财务统计的实战型学习平台。',
      audience: '知识付费讲师、导师及付费社群',
      features: [
        '支持多课程与章节管理的会员专区',
        '每位学员独立的隐私财务数据分析',
        '配备独立 Redis 缓存保障高速访问'
      ]
    },
    mgbp: {
      tagline: '机构会员与理事会协同管理门户。',
      summary:
        '专为协会和机构设计的管理系统，精细划分管理员、会长、秘书、财务及会员角色权限。',
      audience: '协会、组织及各类机构实体',
      features: [
        '精细化多角色权限管控（管理/会长/秘书/财务）',
        'Django + Gunicorn 后端搭配现代化前端',
        '会员档案与机构记录集中化管理'
      ]
    },
    celebrate: {
      tagline: '电子邀请函与活动宾客管理系统。',
      summary:
        '支持在线 RSVP 出席确认与专属后台管理，轻松统筹派对、生日与社交庆典。',
      audience: '活动策划方及庆典组织者',
      features: [
        '响应式互动活动专属页面',
        '活动数据与宾客名单管理后台',
        '轻量级 Node.js API 与 PostgreSQL 数据库'
      ]
    },
    proximous: {
      tagline: '面向近场实时协同的 Web 应用与 Python API。',
      summary:
        '结合实时 Python 后端与高效 Web 界面，支持敏捷运营协作。',
      audience: '需要实时响应的业务与运营团队',
      features: [
        '支持 Socket.IO 的 Python 后端 API',
        '流畅的响应式 Web 界面',
        '独立 PostgreSQL 数据库'
      ]
    },
    vitrine: {
      tagline: '基于 Prisma API 的数字化商品展示橱窗。',
      summary:
        '以极速加载体验专业展示商品目录，后端采用规范的 Node.js 与 Prisma 架构。',
      audience: '希望在线展示或销售商品的品牌与商户',
      features: [
        '针对移动端优化的数字商品目录',
        '基于 Prisma ORM 的标准 REST API',
        '生产与开发环境完全隔离'
      ]
    },
    validacaocertificado: {
      tagline: 'EscolaTakir 官方证书真伪公开核验平台。',
      summary:
        '对接 EscolaTakir 核心 Java API 的政务查询门户，数秒内完成证书真伪验证。',
      audience: '政府机构、用人单位及学生',
      features: [
        '直连核心 Java API 实现秒级核验',
        '简洁快速、高可访问性的公开界面',
        'HTTPS 安全加密与高可用保障'
      ]
    }
  }
};

export function getLocalizedProject(project: ShowcaseMeta, locale: Locale): ShowcaseMeta {
  if (locale === 'pt') return project;
  const t = CATALOG_I18N[locale][project.slug];
  if (!t) return project;
  return {
    ...project,
    tagline: t.tagline,
    summary: t.summary,
    audience: t.audience,
    features: t.features
  };
}
