// Shown until the API answers, and whenever it is unreachable. Mirrors the backend seed data.
export const defaultPortfolio = {
  personalInfo: {
    fullName: 'Ayush Thakur',
    title: 'Associate Software Engineer',
    currentCompany: 'MAQ Software',
    location: 'Noida, India',
    email: 'ayush.thaku7@gmail.com',
    phone: '+91-9877247382',
    linkedInUrl: 'https://linkedin.com/in/ayush-thakur1',
    githubUrl: 'https://github.com/Ayush1thakur',
    resumeUrl: '#',
    summary:
      'Associate Software Engineer at MAQ Software specializing in distributed data pipelines, enterprise migration platforms, and scalable backend architectures. Experienced in processing 10M+ records with fault-tolerant retry workflows, automating Tableau-to-Power BI conversions for 1,000+ reports, and engineering robust APIs using Python, C#, Java Spring Boot, and AI agent frameworks.',
  },
  metrics: [
    {
      metricValue: '10M+ Records',
      description:
        'Engineered fault-tolerant data pipelines with optimized retry workflows (+35% reliability gain) at MAQ Software.',
    },
    {
      metricValue: '1,000+ Reports',
      description:
        'Automated enterprise Tableau-to-Power BI report migrations via dedicated orchestration engine.',
    },
    {
      metricValue: '8.41 CGPA',
      description:
        'B.E. Computer Science & Engineering graduate from Chitkara University (2022 – 2026).',
    },
  ],
  experiences: [
    {
      company: 'MAQ Software',
      role: 'Associate Software Engineer',
      period: 'Oct 2025 – Present',
      location: 'Noida, India',
      subProjects: [
        {
          name: 'MigrateFAST',
          technologies: 'Python, Flask, LangGraph, React, Azure, Tableau, Power BI',
          bullets: [
            'Developed internal migration platform supporting 1,000+ report migrations.',
            'Built distributed data-processing pipelines handling 10M+ records with optimized retry workflows (+35% reliability).',
            'Architected microservice-oriented backend components for high availability.',
            'Automated E2E and regression suites using Playwright.',
            'Integrated telemetry and monitoring with Azure Application Insights.',
          ],
        },
        {
          name: 'SaaS Tools License Manager',
          technologies: 'C#, ASP.NET Core, SQL, TypeScript',
          bullets: [
            'Built secure REST APIs for licensing with rate limiting and authentication across 10+ endpoints.',
            'Implemented server-clock SQL license validation across 100% of activation checks.',
            'Conducted load and performance stress testing.',
          ],
        },
      ],
    },
  ],
  projects: [
    {
      title: 'MyShop',
      technologies: 'Java, Spring Boot, Spring Data JPA, Hibernate, SQL, Spring Security',
      githubUrl: 'https://github.com/Ayush1thakur/MyShop',
      description:
        'High-concurrency e-commerce backend platform for user authentication, catalog management, cart operations, and order lifecycle fulfillment.',
      bullets: [
        'E-commerce backend platform for user, order, and inventory management.',
        'Optimized database queries and transactional consistency using JPA / Hibernate.',
        'Secured authentication and role-based permissions (RBAC) with Spring Security.',
      ],
    },
  ],
  skills: [
    {
      categoryName: 'AI & LLM',
      skills: ['LangChain', 'LangGraph', 'RAG', 'MCP', 'FastMCP', 'Semantic Kernel', 'AutoGen', 'ChromaDB'],
    },
    {
      categoryName: 'Backend & APIs',
      skills: ['Spring Boot', 'Flask', 'ASP.NET Core', 'REST APIs', 'Rate Limiting'],
    },
    { categoryName: 'Languages', skills: ['Python', 'Java', 'C#', 'SQL'] },
    {
      categoryName: 'Cloud & Testing',
      skills: ['Azure', 'Azure DevOps', 'Playwright', 'App Insights', 'Git'],
    },
  ],
  education: [
    {
      institution: 'Chitkara University',
      degree: 'B.E. Computer Science Engineering',
      period: 'Aug 2022 – Jul 2026',
      grade: 'CGPA: 8.41',
      location: 'Punjab, India',
    },
  ],
  certifications: [
    'Microsoft Certified: Azure Fundamentals (AZ-900) & Cloud Infrastructure',
    'Generative AI & Agent Engineering: LangChain, LangGraph & FastMCP',
    'Enterprise Java Spring Boot, Microservices & Spring Data JPA',
  ],
};
