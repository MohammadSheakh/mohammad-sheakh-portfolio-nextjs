export type ProjectStatus = "On Going" | "Finished" | "Sold" | "Archived";

export interface ProjectMember {
  name: string;
  profileUrl?: string;
  imageUrl?: string;
}

export interface CaseStudyMetric {
  label: string;
  value: string;
  detail: string;
}

export interface CaseStudyDecision {
  title: string;
  summary: string;
  details: string[];
  table?: {
    headers: [string, string];
    rows: [string, string][];
  };
}

export interface CaseStudyStackGroup {
  layer: string;
  items: string[];
}

export type DiagramLayout = "stacked" | "tabs";

export interface EngineeringDiagram {
  title: string;
  description?: string;
  type: "drawio";
  embedUrl: string;
}

export interface ProjectCaseStudy {
  projectName?: string;
  subtitle: string;
  visibilityLabel: string;
  overview: string[];
  challengeIntro: string;
  challenges: string[];
  architecture: {
    style: string;
    summary: string[];
    layers: { name: string; role: string; tech: string }[];
  };
  decisions: CaseStudyDecision[];
  tradeoffs: { title: string; analysis: string }[];
  evolution?: string[];
  results: string[];
  validation?: string[];
  metrics: CaseStudyMetric[];
  techStack: CaseStudyStackGroup[];
  evidenceTitle?: string;
  evidenceNotes: string[];
}

export interface Project {
  id: string;
  title: string;
  description: string;
  category: string;
  status: ProjectStatus;
  stack: string[];
  technologies: string[];
  images: string[];
  accent: string;
  isPrivateRepo?: boolean;
  githubFrontend?: string;
  githubBackend?: string;
  liveDemo?: string;
  backendServer?: string;
  belongsTo?: {
    type: "Course" | "Team" | "Project";
    name: string;
  };
  members?: ProjectMember[];
  instructor?: {
    name: string;
    profileUrl?: string;
  };
  diagramLayout?: DiagramLayout;
  diagrams?: EngineeringDiagram[];
  caseStudy?: ProjectCaseStudy;
}

// Seed projects keep the archive useful before the projects API is connected.
export const INITIAL_PROJECTS: Project[] = [
  {
    id: "alora-rental",
    title: "Alora Rental",
    description:
      "A multi-role apartment management platform connecting owners, renters, crews, agents, and administrators through one API.",
    category: "Backend Platform",
    status: "On Going",
    stack: ["PERN"],
    technologies: ["NestJS", "Prisma", "PostgreSQL", "TypeScript"],
    images: [],
    accent: "linear-gradient(135deg, #6d5bd0 0%, #34277d 100%)",
    isPrivateRepo: true,
    diagramLayout: "stacked",
    diagrams: [
      {
        title: "Database Schema (ERD)",
        description:
          "Interactive read-only draw.io schema diagram covering Alora Rental entities and domain relationships. Use the viewer controls to zoom, pan, toggle layers, or expand fullscreen.",
        type: "drawio",
        embedUrl:
          "https://viewer.diagrams.net/?tags=%7B%7D&lightbox=1&highlight=0000ff&layers=1&nav=1&title=Alora-rental-Schema.drawio&dark=auto#Uhttps%3A%2F%2Fdrive.google.com%2Fuc%3Fid%3D1hqTlRyTTpBAolnKjFscOyk0ubyi8R7gH%26export%3Ddownload",
      },
      {
        title: "System Architecture (STA)",
        description:
          "Interactive read-only draw.io system and application architecture diagram for Alora Rental covering component boundaries, workflows, and integration flow.",
        type: "drawio",
        embedUrl:
          "https://viewer.diagrams.net/?tags=%7B%7D&lightbox=1&highlight=0000ff&layers=1&nav=1&title=ALORA_rental_app_STA.drawio&dark=auto#Uhttps%3A%2F%2Fdrive.google.com%2Fuc%3Fid%3D1c5GjMYP0j5Aq4z7iU-0YvAB6xnadk4jp%26export%3Ddownload",
      },
    ],
  },
  {
    id: "task-management-system",
    title: "Task Management System",
    description:
      "Collaborative task workflows for individuals, families, and educational teams with independent participant progress tracking, Stripe/RevenueCat billing, and BullMQ notifications.",
    category: "Real-time System",
    status: "Finished",
    stack: ["MERN"],
    technologies: ["Express.js", "MongoDB", "Redis", "BullMQ", "Socket.IO"],
    images: [],
    accent: "linear-gradient(135deg, #0f766e 0%, #123328 100%)",
    isPrivateRepo: true,
    caseStudy: {
      projectName: "Suplify",
      subtitle: "Suplify — Engineering a Collaborative Task Management Backend",
      visibilityLabel: "Private Repository · Engineering Case Study",
      overview: [
        "Suplify is a task management and collaboration platform designed for individuals, families, and educational environments. The backend supports hierarchical account relationships, collaborative task assignments, independent participant progress, subscription management, analytics, and real-time notifications.",
        "Unlike conventional personal task managers, Suplify allows parents and teachers to assign shared tasks to multiple participants while monitoring each participant's progress independently.",
      ],
      challengeIntro:
        "The platform required more than standard CRUD operations. Its backend needed to coordinate interconnected workflows involving account relationships, delegated permissions, shared tasks, individual completion states, payment events, and asynchronous notifications.",
      challenges: [
        "Representing shared tasks without duplicating task definitions for every participant.",
        "Maintaining independent progress and completion states for collaborative tasks.",
        "Enforcing permissions based on user roles, ownership, and account relationships.",
        "Reducing repetitive controller and service logic across business modules.",
        "Separating background operations from synchronous API processing.",
        "Coordinating real-time events across Node.js worker processes.",
        "Synchronizing subscription states with external payment providers.",
      ],
      architecture: {
        style: "Modular Monolith with Worker Cluster",
        summary: [
          "The backend follows a modular monolithic architecture using Node.js, Express.js, TypeScript, and MongoDB.",
          "Feature-specific modules organize business logic into routes, controllers, services, validation schemas, and persistence models. Reusable controller and service abstractions centralize common data-access operations while allowing individual modules to implement specialized business rules.",
          "Redis supports shared application state, rate limiting, caching, queue processing, and real-time communication. BullMQ handles asynchronous operations such as notifications and scheduled task reminders.",
          "Socket.IO provides real-time communication, with a Redis adapter supporting cross-worker event distribution.",
        ],
        layers: [
          {
            name: "API & Real-Time Edge",
            role: "Express.js REST endpoints, Zod request validation, JWT auth guards, and Socket.IO connections scaled across Node.js cluster workers.",
            tech: "Node.js Cluster · Express.js · Socket.IO · Zod",
          },
          {
            name: "Modular Domain Layer",
            role: "Feature modules organized into routes, controllers, services, and schemas built on shared generic controller/service base classes.",
            tech: "TypeScript · 16 Controllers · 20 Services",
          },
          {
            name: "Async & Shared State Bus",
            role: "Background notification delivery, scheduled reminders with retry policies, rate limiting, caching, and Socket.IO Redis adapter pub/sub.",
            tech: "Redis · BullMQ · Redis Pub/Sub",
          },
          {
            name: "Persistence & Billing Integrations",
            role: "Dedicated TaskProgress & SubTaskProgress collections with compound unique indexes, plus Stripe and RevenueCat webhook handlers.",
            tech: "MongoDB · Mongoose · Stripe · RevenueCat",
          },
        ],
      },
      decisions: [
        {
          title: "Independent Collaborative Progress",
          summary:
            "Task definitions are separated from participant-specific progress through dedicated TaskProgress and SubTaskProgress collections.",
          details: [
            "Compound database indexes enforce progress-record uniqueness.",
            "Allows a single collaborative task to serve multiple participants while maintaining independent completion percentages, statuses, and subtask histories.",
          ],
        },
        {
          title: "Reusable Backend Abstractions",
          summary:
            "Generic controller and service classes centralize common CRUD operations, pagination, filtering, relationship population, soft deletion, and standardized API responses.",
          details: [
            "The repository contains 16 controller files and 20 service files extending these shared abstractions.",
            "Individual modules inherit standard data-access behavior while overriding or extending specialized domain rules.",
          ],
        },
        {
          title: "Asynchronous Notification Processing",
          summary:
            "Notification persistence and delivery are separated so API handlers stay responsive and decoupled from delivery retries.",
          details: [
            "Background BullMQ workers process existing notification records rather than recreating them.",
            "Addresses duplicate-creation paths and supports configurable retry policies and scheduled task reminders.",
          ],
        },
        {
          title: "Hierarchical Account Management",
          summary:
            "Models parent-child and teacher-student relationships directly within account access control.",
          details: [
            "Supports invitation-based account activation and delegated permissions.",
            "Enforces task ownership validation and subscription-related account restrictions.",
          ],
        },
        {
          title: "Subscription Lifecycle Integration",
          summary:
            "Stripe and RevenueCat webhook handlers process external payment and subscription events.",
          details: [
            "Supports account entitlement management across both business/web and individual mobile subscription workflows.",
          ],
        },
        {
          title: "Concurrent Request Processing",
          summary:
            "Node.js clustering runs multiple application worker processes on a single host.",
          details: [
            "Redis-backed communication provides shared state, caching, rate limiting, and cross-worker Socket.IO event distribution.",
          ],
        },
      ],
      tradeoffs: [
        {
          title: "Modular Monolith vs. Microservices",
          analysis:
            "A modular monolith was used instead of introducing independent microservices, keeping feature boundaries explicit without requiring separate deployment and orchestration for every business capability.",
        },
        {
          title: "Separate Progress Collections vs. Duplicated Tasks",
          analysis:
            "Separate TaskProgress and SubTaskProgress collections introduce additional database relationships and queries, but allow collaborative tasks to maintain independent participant states without duplicating shared task definitions.",
        },
        {
          title: "Asynchronous Workers vs. Inline Delivery",
          analysis:
            "Asynchronous processing separates selected background workloads from API request handling, at the cost of additional considerations around retries, delivery consistency, and queue monitoring.",
        },
      ],
      results: [
        "Supports shared tasks with independently tracked participant progress.",
        "Centralizes repeated backend operations through shared abstractions used by 36 controller and service files.",
        "Supports hierarchical accounts with delegated permissions and invitation-based activation.",
        "Implements background workers for notification processing and scheduled task reminders.",
        "Integrates Stripe and RevenueCat subscription workflows.",
        "Includes 88 test case declarations across five authentication, account management, task, subtask, and progress test files.",
      ],
      metrics: [
        {
          label: "Shared Abstractions",
          value: "36 files",
          detail: "16 controller files and 20 service files extending generic base classes",
        },
        {
          label: "Automated Test Cases",
          value: "88 tests",
          detail: "Declared across 5 auth, account, task, subtask, and progress suites",
        },
        {
          label: "Billing Webhooks",
          value: "2 providers",
          detail: "Stripe and RevenueCat subscription entitlement synchronization",
        },
        {
          label: "Runtime Topology",
          value: "Cluster + Redis",
          detail: "Node.js worker processes coordinated via Redis Pub/Sub and BullMQ",
        },
      ],
      techStack: [
        {
          layer: "Application",
          items: ["Node.js", "Express.js", "TypeScript"],
        },
        {
          layer: "Database",
          items: ["MongoDB", "Mongoose"],
        },
        {
          layer: "Caching & Background Processing",
          items: ["Redis", "BullMQ"],
        },
        {
          layer: "Real-Time Communication",
          items: ["Socket.IO", "Redis Pub/Sub"],
        },
        {
          layer: "Authentication & Validation",
          items: ["JWT", "bcrypt", "Zod"],
        },
        {
          layer: "Payments",
          items: ["Stripe", "RevenueCat"],
        },
        {
          layer: "Infrastructure",
          items: ["Docker", "Docker Compose", "Node.js Cluster"],
        },
        {
          layer: "Testing & Logging",
          items: ["Vitest", "Supertest", "Winston"],
        },
      ],
      evidenceNotes: [
        "The engineering decisions and implementation metrics are based on source-code inspection. Production throughput, uptime, user adoption, and measured performance improvements are not publicly reported.",
      ],
    },
  },
  {
    id: "suplify-health-platform",
    title: "Suplify — Health Platform",
    description:
      "Integrated healthcare, fitness, and wellness backend uniting appointment scheduling, personalized health protocols, structured training programs, real-time messaging, Stripe billing across five purchase flows, and practitioner wallets.",
    category: "Health Tech",
    status: "Finished",
    stack: ["MERN"],
    technologies: ["Express.js", "MongoDB", "Redis", "BullMQ", "Socket.IO", "Stripe"],
    images: [],
    accent: "linear-gradient(135deg, #f97316 0%, #7c2d12 100%)",
    isPrivateRepo: true,
    caseStudy: {
      subtitle: "Engineering an Integrated Healthcare, Fitness & Wellness Backend",
      visibilityLabel: "Private Repository · Engineering Case Study",
      overview: [
        "Suplify is a healthcare, fitness, and wellness platform connecting patients, doctors, specialists, and administrators within a unified digital ecosystem. The backend brings together appointment scheduling, personalized health plans, fitness programs, real-time communication, subscription management, e-commerce, and practitioner earnings.",
        "Rather than operating as a conventional appointment-booking application, Suplify integrates multiple interconnected service workflows, allowing users to access healthcare consultations, structured training programs, wellness assessments, and ongoing professional support through a single platform.",
      ],
      challengeIntro:
        "The platform required a backend capable of coordinating complex relationships between users, professional service providers, scheduled appointments, subscription entitlements, payments, and personalized wellness programs.",
      challenges: [
        "Managing relationships between doctors, specialists, and patients.",
        "Coordinating appointment availability, reservations, payments, and expiration.",
        "Supporting subscription-dependent service eligibility and pricing.",
        "Synchronizing business records with asynchronous payment events.",
        "Managing practitioner earnings and wallet transaction histories.",
        "Structuring personalized health protocols and specialist recommendations.",
        "Supporting real-time messaging across multiple Node.js worker processes.",
        "Separating background operations from synchronous API processing.",
        "Maintaining consistent API patterns across a large number of business modules.",
      ],
      architecture: {
        style: "Modular Monolith with Cluster & Workers",
        summary: [
          "The backend follows a modular monolithic architecture built with Node.js, Express.js, TypeScript, and MongoDB. Business capabilities are organized into feature-specific modules containing routes, controllers, services, validation schemas, and persistence models.",
          "Reusable generic controller and service abstractions centralize common database operations, pagination, filtering, relationship population, and standardized API responses.",
          "Redis supports shared application state, caching, real-time communication, and background job processing. BullMQ manages delayed scheduling operations, notification delivery, conversation updates, and participant notifications.",
          "Socket.IO provides real-time messaging, while a Redis adapter enables cross-worker event distribution. Node.js clustering supports concurrent application processes across available CPU cores. Stripe handles payment processing and subscription events, and MongoDB stores business records, user relationships, payment transactions, health protocols, training programs, and wallet histories.",
        ],
        layers: [
          {
            name: "API & Real-Time Edge",
            role: "46 distinct mounted REST route prefixes with Zod validation, JWT authentication, i18next localization, and Socket.IO live messaging across Node.js cluster workers.",
            tech: "Node.js Cluster · Express.js · Socket.IO · Zod",
          },
          {
            name: "Modular Domain Layer",
            role: "23 top-level business modules built with 48 controller files and 52 service files extending reusable generic CRUD, pagination, filtering, and population base classes.",
            tech: "TypeScript · 100 Controller & Service Files",
          },
          {
            name: "Async Queues & Shared State",
            role: "Four V2 BullMQ background worker categories (appointment scheduling, notifications, conversation updates, participant notifications) alongside Redis presence and pub/sub.",
            tech: "Redis · BullMQ · Redis Pub/Sub",
          },
          {
            name: "Persistence, Billing & Storage",
            role: "56 Mongoose models for relationships, bookings, protocols, training sessions, and practitioner wallets, paired with Stripe webhooks and S3-compatible storage.",
            tech: "MongoDB · Mongoose · Stripe · S3 Storage",
          },
        ],
      },
      decisions: [
        {
          title: "Relationship-Based Domain Modelling",
          summary:
            "Separates user identities from their professional and service relationships through dedicated doctor-patient, specialist-patient, and doctor-specialist-patient models.",
          details: [
            "Allows patients to interact with multiple professionals while preserving the context of each relationship.",
            "Provides a structured foundation for practitioner-specific workflows, personalized recommendations, and relationship-dependent service eligibility.",
          ],
        },
        {
          title: "Appointment Booking & Reservation Lifecycle",
          summary:
            "Represents appointment availability, patient bookings, and payment transactions as separate business entities.",
          details: [
            "Incorporates subscription eligibility, temporary reservations, payment confirmation, and scheduled expiration.",
            "BullMQ delayed jobs release pending reservations and update expired appointment states independently of schedule availability.",
          ],
        },
        {
          title: "Subscription-Aware Service Access",
          summary:
            "Evaluates subscription types and existing practitioner relationships on the backend when determining service eligibility.",
          details: [
            "Depending on subscription and relationship status, users access included services or proceed through a separate payment workflow.",
            "Keeps subscription entitlements in backend business logic rather than relying solely on frontend restrictions.",
          ],
        },
        {
          title: "Unified Payment Processing",
          summary:
            "Stripe webhook handlers coordinate payments across five distinct purchasing workflows alongside separate subscription and invoice events.",
          details: [
            "Covers product orders, laboratory test bookings, doctor appointments, specialist-led fitness classes, and training program purchases.",
            "Payment transactions reference their associated business entities, authenticated via Stripe webhook signature verification.",
          ],
        },
        {
          title: "Practitioner Earnings & Wallet Management",
          summary:
            "Models wallet balances, transaction histories, bank information, and withdrawal requests separately from customer payment records.",
          details: [
            "Successful service purchases generate practitioner earnings according to business-specific revenue-sharing rules.",
            "Wallet transaction records preserve the associated payment, amount, reference entity, and balance information.",
          ],
        },
        {
          title: "Personalized Health Protocols",
          summary:
            "Organizes healthcare plans through patient-specific protocols, doctor-created plans, specialist suggestions, and supporting attachments.",
          details: [
            "Supports five plan categories: lifestyle changes, meal plans, supplement recommendations, workout plans, and laboratory tests.",
            "Separating protocols, reusable plan content, and specialist recommendations supports multi-professional wellness programs.",
          ],
        },
        {
          title: "Structured Training Programs",
          summary:
            "Separates training programs from individual sessions and patient-specific participation records.",
          details: [
            "Generates participant-specific session records using MongoDB bulk insertion upon acquisition instead of per-session database round-trips.",
            "Assigns each session an unlock date based on its sequence position for structured, time-based access.",
          ],
        },
        {
          title: "Real-Time Messaging & Presence Management",
          summary:
            "Separates conversations, participants, and messages into dedicated models, using Socket.IO for live delivery and Redis for connection mappings and room state.",
          details: [
            "Offloads conversation updates and participant notifications to BullMQ queues after message persistence.",
            "Tracks participant read timestamps and unseen-conversation states, reducing reliance on manually incremented unread counters.",
          ],
        },
        {
          title: "Reusable Backend Abstractions",
          summary:
            "Generic controller and service classes centralize recurring CRUD operations, pagination, filtering, field selection, relationship population, soft deletion, and response formatting.",
          details: [
            "48 controller files and 52 service files extend these shared abstractions while retaining module-specific business logic.",
          ],
        },
        {
          title: "Concurrent Processing & Background Workers",
          summary:
            "Node.js clustering runs multiple application worker processes on a single host, coordinated with Redis-backed Socket.IO and BullMQ.",
          details: [
            "The V2 server implementation initializes four background worker categories covering appointment scheduling, notifications, conversation updates, and participant notifications.",
          ],
        },
      ],
      tradeoffs: [
        {
          title: "Modular Monolith Over Microservices",
          analysis:
            "Keeps related business workflows within a common application boundary while maintaining feature-level separation. This reduces deployment and service-to-service communication complexity, but requires disciplined module boundaries as the application grows.",
        },
        {
          title: "Asynchronous Processing Over Fully Synchronous Workflows",
          analysis:
            "Background queues separate scheduled operations and notification processing from the main API workflow. This supports time-dependent operations and deferred processing while introducing considerations around retries, job consistency, monitoring, and recovery.",
        },
        {
          title: "Referenced Domain Models Over Large Embedded Documents",
          analysis:
            "Separate database models provide flexibility when representing professional relationships, bookings, payment transactions, health plans, and communication records. The trade-off is additional query complexity and maintaining consistency across related documents.",
        },
        {
          title: "Shared Redis State Over Process-Local State",
          analysis:
            "Redis provides common connection and presence information across Node.js worker processes. This enables cross-worker coordination, but requires careful handling of reconnections, interrupted processes, and stale connection state.",
        },
      ],
      results: [
        "Developed a backend structure spanning 23 top-level module directories and 56 database model files.",
        "Organized the REST API through 46 distinct mounted route prefixes.",
        "Centralized common backend operations through abstractions extended by 100 controller and service files (48 controllers, 52 services).",
        "Implemented payment workflows covering five distinct purchasing categories alongside subscription billing.",
        "Modelled appointment reservations, payment-dependent confirmation, and scheduled expiration.",
        "Supported personalized health protocols across five plan categories.",
        "Implemented patient-specific training session records with scheduled unlock dates and bulk database insertion.",
        "Introduced four background queue categories for scheduling and communication workflows.",
        "Implemented real-time messaging with Redis-backed cross-worker communication.",
        "Established wallet and transaction-history models for practitioner earnings.",
      ],
      metrics: [
        {
          label: "Domain Structure",
          value: "23 / 56",
          detail: "23 top-level module directories and 56 database model files",
        },
        {
          label: "REST Surface",
          value: "46 routes",
          detail: "46 distinct mounted route prefixes across domain modules",
        },
        {
          label: "Shared Abstractions",
          value: "100 files",
          detail: "48 controller files and 52 service files extending base classes",
        },
        {
          label: "Payments & Queues",
          value: "5 + 4",
          detail: "5 Stripe purchase flows plus 4 V2 BullMQ background worker categories",
        },
      ],
      techStack: [
        {
          layer: "Application Layer",
          items: ["Node.js", "Express.js", "TypeScript"],
        },
        {
          layer: "Database",
          items: ["MongoDB", "Mongoose"],
        },
        {
          layer: "Caching & Shared State",
          items: ["Redis"],
        },
        {
          layer: "Background Processing",
          items: ["BullMQ"],
        },
        {
          layer: "Real-Time Communication",
          items: ["Socket.IO", "Redis Pub/Sub"],
        },
        {
          layer: "Payments",
          items: ["Stripe"],
        },
        {
          layer: "File Management",
          items: ["Multer", "S3-compatible object storage"],
        },
        {
          layer: "Authentication & Validation",
          items: ["JWT", "bcrypt", "Zod"],
        },
        {
          layer: "Infrastructure",
          items: ["Docker", "Docker Compose", "Node.js Cluster"],
        },
        {
          layer: "Observability & Localization",
          items: ["Winston", "Morgan", "i18next"],
        },
      ],
      evidenceNotes: [
        "The architecture, implementation capabilities, and numerical codebase metrics are based on source-code inspection.",
        "The project demonstrates complex domain modelling, payment-integrated service workflows, asynchronous processing, and concurrent backend architecture.",
        "Production throughput, uptime, clinical outcomes, user adoption, and measured performance improvements are not publicly reported.",
      ],
    },
  },
  {
    id: "kaaj-bd",
    title: "Kaaj BD — Service Marketplace",
    description:
      "A multi-role marketplace for service providers and customers featuring real-time chat, audio calling, and a reusable inheritance architecture.",
    category: "Marketplace",
    status: "Finished",
    stack: ["MERN"],
    technologies: ["Express.js", "MongoDB", "Agora", "Socket.IO"],
    images: [],
    accent: "linear-gradient(135deg, #2563eb 0%, #172554 100%)",
    isPrivateRepo: true,
  },
  {
    id: "job-watcher",
    title: "Job Watcher",
    description:
      "Automated job intelligence platform monitoring 1,051 company career pages and four ATS platforms with multi-strategy extraction, weighted candidate matching, and PostgreSQL advisory-lock quota enforcement.",
    category: "Job Intelligence",
    status: "Finished",
    stack: ["PERN"],
    technologies: ["NestJS", "Next.js", "PostgreSQL", "Prisma", "Playwright", "Redis"],
    images: [],
    accent: "linear-gradient(135deg, #5b4fcf 0%, #241f5c 100%)",
    isPrivateRepo: true,
    caseStudy: {
      subtitle:
        "Engineering an Automated Job Intelligence & Career Monitoring Platform",
      visibilityLabel: "Private Repository · Engineering Case Study",
      overview: [
        "Job Watcher is a job intelligence platform designed to simplify career discovery by monitoring company hiring pages, extracting job vacancies, matching opportunities against candidate profiles, and organizing the job application lifecycle.",
        "Initially focused on the Bangladeshi employment market, the platform includes a curated research dataset of 1,051 company records and provides separate administrative and candidate-facing interfaces.",
        "Unlike conventional job boards that depend primarily on employer-submitted listings, Job Watcher discovers employment opportunities directly from company career pages and supported applicant tracking systems.",
      ],
      challengeIntro:
        "Company career pages vary significantly in structure, technology, data availability, and hiring workflows. Some provide structured APIs, while others rely on static HTML, embedded recruitment platforms, or client-side JavaScript rendering.",
      challenges: [
        "Extracting job vacancies from heterogeneous company websites.",
        "Supporting both structured recruitment APIs and unstructured career pages.",
        "Identifying duplicate vacancies across repeated crawling operations.",
        "Distinguishing expired or removed vacancies from temporary crawler failures.",
        "Coordinating concurrent crawling while limiting network and database resource consumption.",
        "Producing explainable job recommendations without requiring an AI provider.",
        "Enforcing persistent search quotas across concurrent application processes.",
        "Maintaining candidate-specific application histories and company preferences.",
        "Migrating an existing PostgreSQL-backed application to NestJS, Prisma, and Next.js while preserving existing data relationships.",
      ],
      architecture: {
        style: "Modular Monolith (NestJS + Next.js)",
        summary: [
          "The application uses a modular monolithic backend built with NestJS and TypeScript, alongside a Next.js frontend. The backend is organized into nine feature areas covering authentication, company intelligence, job crawling, candidate management, matching, quick search, notifications, administrative operations, and application settings.",
          "PostgreSQL serves as the authoritative data store, with Prisma providing structured data access, schema management, and transactional persistence. Redis supports shared application infrastructure, including request rate limiting.",
          "Scheduled crawling and notification processes execute separately from the main API runtime. The architecture supports both local PostgreSQL deployment through Docker Compose and externally hosted PostgreSQL through Neon.",
        ],
        layers: [
          {
            name: "Next.js Frontend Interfaces",
            role: "Separate administrative and candidate-facing workflows across 20 Next.js page files with scrypt/cookie sessions and Google OAuth.",
            tech: "Next.js · React · Tailwind CSS",
          },
          {
            name: "NestJS Domain Backend",
            role: "Nine feature directories and 59 HTTP route handlers covering auth, company intelligence, crawling, matching, quick search, notifications, and settings.",
            tech: "NestJS · Node.js · TypeScript",
          },
          {
            name: "Layered Crawler & Scheduled Jobs",
            role: "Bounded worker pool with keyset pagination, domain-aware pacing, ATS adapters, Cheerio/Schema.org extraction, Playwright fallback, and email digests.",
            tech: "Playwright · Cheerio · ATS APIs · Nodemailer",
          },
          {
            name: "PostgreSQL Persistence & Coordination",
            role: "12 Prisma models and 6 migrations storing jobs, company intelligence, quotas, and advisory locks, alongside Redis rate limiting.",
            tech: "PostgreSQL · Neon · Prisma · Redis",
          },
        ],
      },
      decisions: [
        {
          title: "Multi-Strategy Career Page Extraction",
          summary:
            "Implements a layered crawler selecting between structured recruitment APIs, static HTML extraction, embedded applicant tracking systems, and Playwright browser rendering.",
          details: [
            "Supports direct ATS APIs, HTTP-based retrieval, embedded recruitment widget detection, Schema.org JobPosting structured data, HTML extraction, and conditional Playwright rendering.",
            "Prefers structured sources when available, reserving headless browsers for JavaScript-dependent pages to balance coverage against compute cost.",
          ],
        },
        {
          title: "Applicant Tracking System Integration",
          summary:
            "Provides dedicated detection and response-processing logic for four recruitment platforms, normalizing responses into a shared internal job representation.",
          details: [
            "Supports Greenhouse, Lever, Ashby, and Workable.",
            "Decouples platform-specific extraction logic from job persistence, classification, recommendation, and notification workflows.",
          ],
        },
        {
          title: "Concurrent & Resource-Aware Crawling",
          summary:
            "Processes companies through a configurable, bounded worker pool using keyset pagination and domain-aware pacing.",
          details: [
            "Keyset pagination bounds the number of company records loaded per processing batch.",
            "PostgreSQL advisory locking on a dedicated database connection coordinates scheduled crawl runs and prevents overlapping execution without a separate distributed orchestrator.",
          ],
        },
        {
          title: "Job Identity & Lifecycle Reconciliation",
          summary:
            "Uses normalized job attributes, application URLs, and deterministic hashes to reconcile newly discovered listings against existing records transactionally.",
          details: [
            "Tracks first discovery timestamp, most recent observation, application deadline, current vacancy status, associated company, and application URL.",
            "Incorporates deadlines, explicit no-opening signals, and repeated absence before closing existing listings.",
          ],
        },
        {
          title: "Explainable Candidate-to-Job Matching",
          summary:
            "Uses deterministic weighted scoring across five dimensions, evaluating professional categories, technology aliases, candidate preferences, and explicit exclusions.",
          details: [
            "Provides a transparent baseline without requiring a paid AI service.",
            "An optional AI enhancement layer can refine eligible matches while keeping explicit exclusions authoritative and falling back to deterministic scoring on provider failure.",
          ],
          table: {
            headers: ["Matching Dimension", "Base Weight"],
            rows: [
              ["Professional expertise", "35%"],
              ["Technical skills", "35%"],
              ["Location compatibility", "15%"],
              ["Experience", "10%"],
              ["Work-mode compatibility", "5%"],
            ],
          },
        },
        {
          title: "Transactional Search Quota Enforcement",
          summary:
            "Persists Standard and AI-assisted Quick Search usage in PostgreSQL rather than application memory.",
          details: [
            "Uses transaction-scoped PostgreSQL advisory locks to serialize competing quota reservations for the same candidate.",
            "Calculates daily usage boundaries using database time in the Asia/Dhaka timezone so restarts do not reset quotas.",
          ],
        },
        {
          title: "Candidate-Specific Application Tracking",
          summary:
            "Separates the global company and vacancy catalog from each candidate's personal career-planning state.",
          details: [
            "Candidates organize companies into planning, applied, and excluded workflows with application dates, reapplication counts, and personal notes.",
            "Exclusion decisions filter personal recommendations without altering the shared company catalog.",
          ],
        },
        {
          title: "Company Intelligence & Structured Taxonomy",
          summary:
            "Tracks company websites, career pages, technology stacks, business domains, sectors, locations, and research status through relational mappings.",
          details: [
            "Research states separate monitor-ready companies from organizations needing career-page discovery, enrichment, or manual review.",
          ],
        },
        {
          title: "Authentication & Controlled Candidate Registration",
          summary:
            "Separates administrative and candidate access boundaries with scrypt password hashing, signed HTTP-only cookies, session version tracking, and Google OAuth.",
          details: [
            "Google-based self-registration routes newly registered candidates through an administrative approval workflow before activation.",
            "Supports account activation controls and explicit session revocation.",
          ],
        },
        {
          title: "Personalized Job Notifications",
          summary:
            "Evaluates vacancies against candidate profiles, matching preferences, minimum relevance scores, and company exclusions on scheduled email digest runs.",
          details: [
            "Records previously notified candidate-job pairs in PostgreSQL with database-enforced uniqueness to prevent duplicate digest notifications.",
          ],
        },
      ],
      tradeoffs: [
        {
          title: "Structured APIs Over Browser-First Crawling",
          analysis:
            "Prioritizing public recruitment APIs reduces dependence on website presentation while reserving browser rendering for JavaScript-dependent pages. The trade-off is maintaining multiple extraction strategies and platform-specific response mappings.",
        },
        {
          title: "Deterministic Matching Over AI-Only Recommendations",
          analysis:
            "Rule-based matching provides predictable scoring, lower operating costs, and explainable recommendation criteria. Optional AI enhancement adds semantic interpretation at the cost of external dependencies, latency, privacy considerations, and API spend, while the baseline keeps the system functional without AI.",
        },
        {
          title: "PostgreSQL Coordination Over Process-Local State",
          analysis:
            "Database-backed advisory locks and persistent search reservations allow coordination across application processes and reduce dependence on in-memory state, requiring careful management of database connections, transaction boundaries, and lock ownership.",
        },
        {
          title: "Modular Monolith Over Microservices",
          analysis:
            "Retains related business features within one backend organized into explicit functional modules while running scheduled operational processes separately, limiting deployment complexity while preserving paths for future separation.",
        },
      ],
      evolution: [
        "The repository documents the transition from an earlier TypeScript application using raw PostgreSQL repositories to independent NestJS and Next.js applications.",
        "The migration introduces feature-oriented backend modules, DTO validation, structured authentication guards, Prisma schema management, and dedicated frontend application boundaries.",
        "Compatibility with existing PostgreSQL records and legacy password hashes is retained as part of the migration design.",
      ],
      results: [
        "Includes a packaged research dataset of 1,051 company records and a separate 20-company pilot assessment dataset.",
        "Implements structured extraction support for four applicant tracking systems (Greenhouse, Lever, Ashby, Workable).",
        "Combines HTTP retrieval, structured data extraction, HTML parsing, and conditional headless browser rendering.",
        "Organizes backend functionality across nine feature directories and 59 HTTP route handler declarations.",
        "Models application data through 12 Prisma database models and six migration files.",
        "Provides deterministic candidate matching across five weighted dimensions.",
        "Implements database-backed search quota reservation with transaction-scoped concurrency control.",
        "Supports independent candidate application tracking and company exclusion preferences.",
        "Includes separate administrative and candidate-facing interfaces across 20 Next.js page files.",
        "Contains 40 automated test files spanning unit, integration, database, end-to-end, and browser testing.",
      ],
      metrics: [
        {
          label: "Company Dataset",
          value: "1,051",
          detail: "Curated company records plus a 20-company pilot assessment dataset",
        },
        {
          label: "Backend Surface",
          value: "9 / 59",
          detail: "9 feature directories, 59 HTTP route handlers, 12 Prisma models",
        },
        {
          label: "Frontend & ATS",
          value: "20 / 4",
          detail: "20 Next.js page files and 4 dedicated ATS extraction adapters",
        },
        {
          label: "Automated Tests",
          value: "40 files",
          detail: "Unit, integration, database, end-to-end, and Playwright browser tests",
        },
      ],
      techStack: [
        {
          layer: "Backend",
          items: ["NestJS", "Node.js", "TypeScript"],
        },
        {
          layer: "Frontend",
          items: ["Next.js", "React", "Tailwind CSS"],
        },
        {
          layer: "Database",
          items: ["PostgreSQL", "Neon", "Prisma"],
        },
        {
          layer: "Shared Infrastructure",
          items: ["Redis"],
        },
        {
          layer: "Web Data Extraction",
          items: ["Cheerio", "Playwright", "Structured ATS APIs"],
        },
        {
          layer: "Authentication",
          items: ["Google OAuth 2.0", "scrypt", "Signed session cookies"],
        },
        {
          layer: "Notifications",
          items: ["Nodemailer", "SMTP"],
        },
        {
          layer: "AI Integration",
          items: ["Optional OpenAI-compatible API providers"],
        },
        {
          layer: "Infrastructure",
          items: ["Docker", "Docker Compose", "GitHub Actions"],
        },
        {
          layer: "Testing",
          items: ["Jest", "Supertest", "Playwright"],
        },
      ],
      evidenceNotes: [
        "The implementation capabilities and numerical metrics presented in this case study are based on repository inspection.",
        "The project demonstrates heterogeneous data extraction, transactional concurrency control, explainable recommendation logic, relational domain modelling, and scheduled automation.",
        "Production crawling success rates, recommendation accuracy, user adoption, infrastructure throughput, and measured performance improvements are not publicly reported.",
      ],
    },
  },
  {
    id: "ferio-commerce",
    title: "Ferio Commerce",
    description:
      "Multi-tenant e-commerce SaaS platform with database-per-tenant isolation, 9-stage automated provisioning, bounded PostgreSQL connection management, 6 courier adapters, SSLCommerz/aamarPay, and COD settlement reconciliation.",
    category: "Multi-Tenant SaaS",
    status: "On Going",
    stack: ["PERN", "React Native"],
    technologies: ["NestJS", "Next.js", "PostgreSQL", "Prisma", "Redis", "BullMQ"],
    images: [],
    accent: "linear-gradient(135deg, #0ea5a0 0%, #0f3f46 100%)",
    isPrivateRepo: true,
    caseStudy: {
      subtitle: "Engineering a Multi-Tenant Commerce SaaS Platform",
      visibilityLabel: "Private Repository · Internal-Alpha Case Study",
      overview: [
        "Ferio Commerce is a Bangladesh-focused, multi-tenant e-commerce SaaS platform designed to enable independent businesses to establish branded online storefronts and manage their commerce operations through a shared application infrastructure. The platform integrates product catalog management, inventory control, checkout, payment processing, order fulfillment, courier logistics, cash-on-delivery reconciliation, customer management, returns, refunds, warranty claims, and configurable storefronts.",
        "Unlike conventional single-store e-commerce applications, Ferio separates platform-level operations from individual merchant operations, allowing businesses to maintain independent databases, storefront configurations, customer records, financial transactions, and operational workflows.",
      ],
      challengeIntro:
        "Building a commerce platform for multiple independent businesses introduces architectural challenges beyond those of a traditional e-commerce application.",
      challenges: [
        "Maintaining data isolation between independent businesses.",
        "Automating tenant database creation, configuration, and schema initialization.",
        "Resolving incoming requests to the correct tenant through registered domains.",
        "Managing database connections without creating an unbounded connection pool for every tenant.",
        "Coordinating schema migrations across independently provisioned databases.",
        "Enforcing subscription entitlements and operational limits.",
        "Maintaining transactional consistency across orders, payments, and inventory.",
        "Integrating multiple Bangladesh-focused courier and payment providers.",
        "Reconciling cash-on-delivery collections against courier settlements.",
        "Supporting merchant-controlled storefront customization.",
        "Preventing cross-tenant data leakage through APIs, caches, background jobs, and real-time communication.",
      ],
      architecture: {
        style: "Dual-Plane Modular Monolith (Control + Tenant)",
        summary: [
          "Ferio follows a modular monolithic backend architecture built with NestJS, TypeScript, PostgreSQL, and Prisma, divided into two principal architectural boundaries: the platform control plane and the tenant commerce plane.",
          "Redis supports shared application infrastructure, tenant resolution caching, background processing, and real-time communication, while BullMQ manages scheduled and asynchronous commerce operations.",
          "The frontend consists of three independent Next.js applications (customer storefront, merchant administration dashboard, and platform administration dashboard) consuming a shared OpenAPI contract, plus an Expo-based mobile app maintained separately from the initial web-focused release scope.",
        ],
        layers: [
          {
            name: "Platform Control Plane",
            role: "Manages organizations, tenant database registrations, domains, subscriptions, platform identities, merchant memberships, 9-stage provisioning, usage limits, fleet migrations, support access, and audit records.",
            tech: "NestJS · PostgreSQL · Prisma · OpenAPI",
          },
          {
            name: "Tenant Commerce Plane",
            role: "Dedicated per-merchant PostgreSQL databases storing products, inventory, customers, orders, payments, shipments, storefront configs, communication records, and financial histories across 36 feature directories and 331 HTTP routes.",
            tech: "Database-per-Tenant · 123 Models · 60 Migrations",
          },
          {
            name: "Async Workers & Real-Time Bus",
            role: "Tenant-aware BullMQ jobs for payment recovery, courier polling, webhooks, reconciliation, messaging, retention, and migrations, plus Redis-backed Socket.IO.",
            tech: "Redis · BullMQ · Socket.IO · AsyncLocalStorage",
          },
          {
            name: "Multi-App Frontend & Edge",
            role: "Three independent Next.js applications (Storefront, Merchant Admin, Platform Admin) plus an Expo mobile app and Cloudflare R2 / MinIO object storage.",
            tech: "Next.js · React · Tailwind CSS · Expo · R2/S3",
          },
        ],
      },
      decisions: [
        {
          title: "Database-per-Tenant Isolation",
          summary:
            "Uses a database-per-tenant architecture rather than shared tables distinguished only by tenant IDs.",
          details: [
            "The control plane maintains a registry of tenant databases and encrypted connection credentials; incoming requests resolve database connections through this trusted registry.",
            "Each tenant database follows a common commerce schema, reducing reliance on manual tenant query filters and enabling tenant-specific backups, migrations, and exports.",
          ],
        },
        {
          title: "Request-Scoped Tenant Resolution",
          summary:
            "Selects tenants via registered storefront hostnames and validated request context propagated through Node.js AsyncLocalStorage.",
          details: [
            "Incorporates trusted reverse-proxy validation, domain lookup, organization lifecycle checks, database readiness checks, and positive/negative caching.",
            "Missing tenant context is treated as an explicit error when tenancy is enabled rather than falling back to a shared database.",
          ],
        },
        {
          title: "Dynamic Tenant Database Connection Management",
          summary:
            "Implements a bounded tenant database manager instead of maintaining permanent pools for every merchant.",
          details: [
            "Default configurable budgets cap the manager at 25 cached tenant clients with up to 3 PostgreSQL connections per tenant pool.",
            "Includes concurrent connection-creation deduplication, LRU eviction, idle cleanup, per-database circuit breakers, and temporary leases for fleet jobs.",
          ],
        },
        {
          title: "Automated Tenant Provisioning",
          summary:
            "Implements provisioning as a recorded nine-stage workflow persisted in the control plane with idempotency keys and resume support.",
          details: [
            "Stages cover subdomain reservation, database registration, physical database creation, schema migration, baseline initialization, owner attachment, health verification, schema smoke testing, and activation.",
            "Physical database creation sits behind a replaceable provisioning interface decoupled from specific managed DB providers.",
          ],
        },
        {
          title: "Tenant Fleet Migration Orchestration",
          summary:
            "Maintains separate migration histories for platform and commerce schemas while tracking fleet migration runs, schema versions, failures, and retries.",
          details: [
            "Combines migration compatibility checks with documented expand-and-contract procedures so app deployment stays decoupled from fleet schema maintenance.",
          ],
        },
        {
          title: "Subscription Entitlements & Platform Billing",
          summary:
            "Keeps merchant SaaS plans, feature entitlements, overrides, usage counters, staff-seat limits, and invoices inside the control plane.",
          details: [
            "Backend authorization checks evaluate entitlements before restricted operations and prevent SaaS billing from mixing with customer payments, merchant wallets, and courier settlements.",
          ],
        },
        {
          title: "Transactional Order & Inventory Management",
          summary:
            "Separates product variants, warehouse stock, inventory reservations, movements, orders, payment attempts, and fulfillment histories.",
          details: [
            "Distinguishes available, reserved, and damaged stock with movement histories for traceability.",
            "Selected order transitions execute inside serializable PostgreSQL transactions to coordinate inventory allocations and order state.",
          ],
        },
        {
          title: "Unified Payment Gateway Architecture",
          summary:
            "Implements dedicated SSLCommerz and aamarPay adapters alongside cash-on-delivery and wallet payment workflows.",
          details: [
            "Server-side callback verification checks transaction identity, amount, currency, and risk signals within database transactions; unverified browser outcomes cannot authorize confirmation.",
            "Payment recovery jobs handle abandoned or expired payment attempts.",
          ],
        },
        {
          title: "Bangladesh-Focused Courier Integration",
          summary:
            "Wraps six local courier providers behind a common adapter interface with webhook processing, status polling, and rule-based recommendations.",
          details: [
            "Supports Steadfast, Pathao, RedX, Paperfly, eCourier, and CarryBee.",
            "Rule-based selection evaluates destination, package weight, urgency, and merchant configuration.",
          ],
        },
        {
          title: "Cash-on-Delivery Settlement & Financial Reconciliation",
          summary:
            "Models COD collections, courier settlement imports, settlement line items, reconciliation runs, findings, wallets, refunds, returns, and warranty claims.",
          details: [
            "Detects discrepancies between recorded commerce transactions and courier settlements, treating logistics and financial reconciliation as one interconnected process.",
          ],
        },
        {
          title: "Schema-Driven Storefront Builder",
          summary:
            "Separates merchant storefront configuration from frontend source code via structured draft/published pages, sections, manual/rule-based collections, and version rollback.",
          details: [
            "Allows independently branded storefronts to run on shared Next.js infrastructure without per-change code deployments.",
          ],
        },
        {
          title: "Tenant-Aware Background Processing & Real-Time",
          summary:
            "Propagates tenant execution context into BullMQ queues, cache keys, object-storage paths, auth boundaries, and Redis-backed Socket.IO rooms.",
          details: [
            "Covers payment recovery, courier polling, webhooks, reconciliation, transactional messaging, tenant retention, and migration orchestration.",
          ],
        },
        {
          title: "API Contract Management & Quality Gates",
          summary:
            "Publishes an OpenAPI contract consumed by the frontend apps, paired with CI drift detection and architectural boundary checks.",
          details: [
            "CI runs TypeScript compilation, linting, architecture & tenant-context boundary validation, migration compatibility, connection-budget validation, OpenAPI drift checks, cross-tenant isolation tests, queue smoke tests, and dependency audits.",
          ],
        },
      ],
      tradeoffs: [
        {
          title: "Database-per-Tenant Over Shared-Schema Multi-Tenancy",
          analysis:
            "Dedicated databases provide stronger structural separation and flexible tenant-level data management, at the cost of connection pooling, provisioning, fleet migrations, backups, and capacity planning—addressed via the control-plane registry, bounded clients, and automated orchestration.",
        },
        {
          title: "Modular Monolith Over Microservices",
          analysis:
            "Retains closely related commerce capabilities in one modular backend, simplifying transactional consistency and deployment while reducing network overhead, at the cost of enforcing strict module boundaries as the platform grows.",
        },
        {
          title: "Asynchronous Processing Over Fully Synchronous Workflows",
          analysis:
            "Background jobs isolate time-dependent and external-provider operations from interactive API requests, supporting retries and deferred work while requiring idempotency, tenant context propagation, monitoring, and failure recovery.",
        },
        {
          title: "Configurable Storefronts Over Individually Developed Websites",
          analysis:
            "A shared schema-driven frontend eliminates maintaining separate codebases per storefront, with the trade-off that customization remains bounded by supported section schemas and rendering components.",
        },
      ],
      results: [
        "Implemented separate platform and tenant database schemas containing 123 database models in total.",
        "Organized commerce functionality across 36 feature directories and 331 HTTP route handler declarations.",
        "Established 60 database migrations across the control-plane and tenant schemas.",
        "Implemented a nine-stage tenant provisioning workflow with idempotency and resume support.",
        "Introduced bounded tenant database connection management (default 25 cached clients, up to 3 connections per pool) and connection-creation deduplication.",
        "Implemented subscription entitlements, usage counters, and tenant lifecycle management.",
        "Built six courier adapter implementations (Steadfast, Pathao, RedX, Paperfly, eCourier, CarryBee) and two dedicated payment gateways (SSLCommerz, aamarPay).",
        "Supported inventory reservation, order fulfillment, COD settlement, reconciliation, returns, refunds, and warranty workflows.",
        "Developed a versioned, schema-driven storefront configuration system across three independent Next.js applications.",
        "Established 165 backend automated test files covering unit, integration, queue smoke, and end-to-end specifications.",
      ],
      validation: [
        "Local tenant-resolution benchmark documented approximately 2,000 interleaved cached resolutions in 10–15 ms, with two control-plane database queries.",
        "Separate connection-acquisition test recorded approximately 105 ms for initial tenant database acquisition and a warm acquisition median below 1 ms.",
        "Internal-alpha database churn test verified that active tenant database clients remained within a configured two-client limit.",
        "Public staging reports dated September 12, 2026 documented provisioning two independent tenant domains and serving distinct storefront identities via Next.js SSR and host-aware BFF requests.",
        "These results represent documented local benchmarks and controlled staging exercises, not sustained production traffic measurements.",
      ],
      metrics: [
        {
          label: "Database & Migrations",
          value: "123 / 60",
          detail: "123 models and 60 migrations across control-plane and tenant schemas",
        },
        {
          label: "Backend Surface",
          value: "36 / 331",
          detail: "36 feature directories and 331 HTTP route handler declarations",
        },
        {
          label: "Integrations",
          value: "6 + 2",
          detail: "6 Bangladesh courier adapters and 2 payment gateways plus COD/wallet",
        },
        {
          label: "Backend Tests",
          value: "165 files",
          detail: "Unit, integration, cross-tenant isolation, queue smoke, and E2E tests",
        },
      ],
      techStack: [
        {
          layer: "Backend",
          items: ["NestJS", "Node.js", "TypeScript"],
        },
        {
          layer: "Frontend",
          items: ["Next.js", "React", "Tailwind CSS"],
        },
        {
          layer: "Mobile",
          items: ["Expo", "React Native"],
        },
        {
          layer: "Database",
          items: ["PostgreSQL", "Prisma ORM"],
        },
        {
          layer: "Caching & Shared State",
          items: ["Redis"],
        },
        {
          layer: "Background Processing",
          items: ["BullMQ"],
        },
        {
          layer: "Real-Time Communication",
          items: ["Socket.IO", "Redis Pub/Sub"],
        },
        {
          layer: "Object Storage",
          items: ["Cloudflare R2 (S3)", "MinIO"],
        },
        {
          layer: "Payments",
          items: ["SSLCommerz", "aamarPay", "COD", "Wallet workflows"],
        },
        {
          layer: "API Contracts",
          items: ["OpenAPI", "Generated TypeScript API types"],
        },
        {
          layer: "Infrastructure",
          items: ["Docker", "Docker Compose", "Cloudflare Tunnel"],
        },
        {
          layer: "Testing & CI",
          items: ["Jest", "Supertest", "GitHub Actions"],
        },
      ],
      evidenceTitle: "Development Status & Verification",
      evidenceNotes: [
        "Ferio represents an advanced internal-alpha commerce SaaS implementation with documented local integration testing and public staging exercises.",
        "The architecture, codebase metrics, and implementation capabilities are based on repository inspection. Recorded performance results are taken from dated project verification reports.",
        "Managed production infrastructure, sustained multi-tenant load, live payment and courier reliability, real-business adoption, and commercial-scale operational availability are not publicly established.",
      ],
    },
  },
  {
    id: "bangladesh-historical-reference-archive",
    title: "Bangladesh Historical Reference Archive",
    description:
      "Automated historical news discovery and reference index (2009–2024) featuring 7 publisher adapters, Unicode Aho-Corasick bilingual filtering, Redis execution fencing, checkpoint recovery, and progressive publication.",
    category: "Data & Publishing",
    status: "Finished",
    stack: ["PERN"],
    technologies: ["NestJS", "Next.js", "PostgreSQL", "Prisma", "Redis", "BullMQ"],
    images: [],
    accent: "linear-gradient(135deg, #1d4ed8 0%, #1e293b 100%)",
    isPrivateRepo: true,
    caseStudy: {
      subtitle:
        "Engineering an Automated Historical News Discovery & Publication Platform",
      visibilityLabel: "Private Repository · Engineering Case Study",
      overview: [
        "Bangladesh Historical Reference Archive is an automated news reference platform designed to discover, organize, and present historical public-interest news published between 2009 and 2024. The platform follows a \"Today in History\" model, collecting articles published on the corresponding calendar date across multiple historical years using Bangladesh's local timezone.",
        "Rather than reproducing complete newspaper articles, the platform maintains a structured reference index containing publication dates, publisher information, permitted headlines, resolved categories, and canonical links to original sources.",
        "The system combines automated historical discovery, deterministic Bengali and English classification, configurable editorial policies, progressive publication, and operational monitoring without requiring external AI services.",
      ],
      challengeIntro:
        "Historical news discovery presents significantly different challenges from conventional current-news aggregation. Publishers frequently change their CMS platforms, archive structures, URL formats, metadata conventions, and access policies, while historical sitemap entries often contain modification timestamps instead of original publication dates.",
      challenges: [
        "Discovering historical articles across 16 calendar years (2009–2024).",
        "Supporting heterogeneous newspaper archive formats and discovery mechanisms.",
        "Distinguishing original publication timestamps from modification dates.",
        "Processing Bengali and English text consistently.",
        "Classifying articles without relying on external AI providers.",
        "Applying configurable keyword, phrase, category, and source-specific rules.",
        "Respecting publisher access restrictions and metadata display permissions.",
        "Coordinating concurrent collection with distributed execution ownership.",
        "Publishing verified records without waiting for every publisher to finish.",
        "Recovering interrupted collection operations without unnecessarily repeating completed work.",
        "Preserving editorial decisions across temporary dataset replacements.",
        "Preventing older ingestion runs from replacing newer historical datasets.",
      ],
      architecture: {
        style: "Modular Monolith with Distributed Workers",
        summary: [
          "The application follows a modular backend architecture using NestJS, TypeScript, PostgreSQL, and Prisma, alongside a Next.js frontend. The backend separates ingestion, category taxonomy, filtering, publication eligibility, editorial moderation, authentication, settings, auditing, and operational monitoring into 10 dedicated feature areas.",
          "Redis supports distributed locking, shared rate limiting, response caching, and queue infrastructure, while BullMQ coordinates background ingestion and operational jobs. The deployment architecture separates interactive API processing from ingestion workers, scheduling, and maintenance across seven Docker Compose services.",
          "PostgreSQL serves as the authoritative data store for article references, dataset batches, source permissions, classification policies, ingestion checkpoints, editorial decisions, and operational histories. The Next.js frontend provides both a public historical news index and an administrative console.",
        ],
        layers: [
          {
            name: "Next.js Public & Admin Interfaces",
            role: "Public \"Today in History\" reference index with progressive coverage disclosure, plus an administrative console for publisher configs, policies, moderation, and ingestion observability.",
            tech: "Next.js · React · Tailwind CSS · Playwright",
          },
          {
            name: "NestJS API & Policy Core",
            role: "10 feature directories and 107 HTTP route handlers managing source permissions, Aho-Corasick filtering, taxonomy classification, publication eligibility, moderation, and JWT/2FA auth.",
            tech: "NestJS · TypeScript · Aho-Corasick · JWT/2FA",
          },
          {
            name: "Ingestion Workers & Schedulers",
            role: "Bounded concurrent publisher processing (default concurrency 4) with 7 publisher adapters, metadata enrichment, checkpoint recovery, and BullMQ source-fanout support.",
            tech: "BullMQ · Undici · Cheerio · Redis Leases",
          },
          {
            name: "PostgreSQL & Redis Infrastructure",
            role: "28 Prisma models and 12 forward migrations storing batches, checkpoints, editorial holds, and audit logs, paired with Redis locks, fencing tokens, and per-domain rate limits.",
            tech: "PostgreSQL · Neon · Prisma · Redis",
          },
        ],
      },
      decisions: [
        {
          title: "Publisher-Specific Historical Discovery",
          summary:
            "Implements seven dedicated publisher adapter definitions rather than relying on a single universal extraction strategy.",
          details: [
            "Covers The Daily Ittefaq, bdnews24.com, Prothom Alo, The Daily Star, Daily Jugantor, Kaler Kantho, and Daily Naya Diganta.",
            "Supports publisher-specific sitemaps, RSS extraction, HTML archives, structured metadata parsing, and API discovery, decoupled from the shared verification and publication pipeline.",
          ],
        },
        {
          title: "Metadata Provenance & Historical Date Verification",
          summary:
            "Separates original publication evidence from discovery hints, sitemap modification timestamps, URL-derived dates, and unverified metadata.",
          details: [
            "Enriches metadata where needed via JSON-LD, Open Graph attributes, and publisher-specific visible timestamps.",
            "Supports Bengali numeral conversion and Bangladesh-local calendar date validation so modification timestamps and URL slugs do not automatically become verified publication dates.",
          ],
        },
        {
          title: "Deterministic Multi-Pattern Text Filtering",
          summary:
            "Uses Unicode normalization and the Aho-Corasick multi-pattern matching algorithm to evaluate Bengali and English text rules in a shared automaton.",
          details: [
            "Supports keyword/phrase exclusions, whole-phrase matching, inclusion rules, source- and category-specific rules, priorities, exceptions, and review-required outcomes.",
            "Allows filtering policies to evolve through administrative configuration with reproducible, explainable results and zero per-request AI cost.",
          ],
        },
        {
          title: "Evidence-Based Category Classification",
          summary:
            "Distinguishes primary publisher classifications from secondary thematic classifications using publisher mappings, section aliases, structured metadata, and thematic rules.",
          details: [
            "Supports administrator-selected categories, ANY/ALL matching, and configurable handling of unresolved classifications.",
            "Versioned taxonomy policies and recorded classification evidence make category decisions traceable.",
          ],
        },
        {
          title: "Early Filtering & Selective Metadata Enrichment",
          summary:
            "Applies date validation, deduplication, category exclusions, and configurable text rules before article-level enrichment whenever reliable metadata is already available.",
          details: [
            "Reduces unnecessary publisher HTTP requests while reserving full enrichment for candidates needing verification, with an optional discovery metadata cache subject to retention permissions.",
          ],
        },
        {
          title: "Bounded Concurrent Publisher Processing",
          summary:
            "Processes publishers concurrently (default source concurrency of four) under Redis-backed per-domain rate limits and optional BullMQ source fanout.",
          details: [
            "HTTP transport enforces domain validation, DNS address checks, redirect validation, timeouts, response-size limits, robots.txt evaluation, and retries.",
          ],
        },
        {
          title: "Distributed Locking & Execution Fencing",
          summary:
            "Coordinates scheduled, manual, and recovery ingestion runs using Redis-backed execution leases, ownership tokens, heartbeats, and monotonic fencing tokens.",
          details: [
            "Database write and dataset activation paths enforce fencing checks to reject stale workers.",
            "Preserves the target business date throughout ingestion and recovery so older historical runs cannot overwrite newer active datasets.",
          ],
        },
        {
          title: "Temporary & Permanent Storage Lifecycles",
          summary:
            "Separates rolling daily reference retention (NO_SAVE) from long-term archive accumulation (PERMANENT_SAVE).",
          details: [
            "Temporary Storage (NO_SAVE): persists references in temporary dataset batches replaced via controlled activation, retaining obsolete/failed batches temporarily for recovery.",
            "Permanent Storage (PERMANENT_SAVE): accumulates verified historical references through deduplicated database operations.",
          ],
        },
        {
          title: "Progressive Automatic Publication",
          summary:
            "Makes eligible articles publicly visible incrementally while ingestion continues rather than blocking on the slowest publisher.",
          details: [
            "Activates temporary datasets once initial eligible records and required-source conditions are satisfied, then appends subsequent verified records and invalidates caches.",
            "Exposes collection progress and coverage disclosure to visitors on the public interface.",
          ],
        },
        {
          title: "Checkpoint-Based Recovery",
          summary:
            "Records source-level and historical-target checkpoints so interrupted sweeps can reuse completed work.",
          details: [
            "Recovery decisions evaluate policy fingerprints, historical date, category configuration, batch availability, and execution fencing rather than unconditionally restarting.",
          ],
        },
        {
          title: "Source Authorization & Public Data Boundaries",
          summary:
            "Governs metadata collection, permitted public display, optional content processing, and metadata cache retention per publisher.",
          details: [
            "Constructs allowlisted public responses supporting permitted original headlines with links, factual reference titles with links, and link-only display, excluding article descriptions.",
          ],
        },
        {
          title: "Persistent Editorial Moderation",
          summary:
            "Stores editorial decisions independently of temporary article batches using canonical URL fingerprints.",
          details: [
            "Supports hide/remove actions, restoration, suspected yellow-journalism flags with recorded reasons, correction requests, revalidation, moderation histories, and legal-hold-aware suppression.",
          ],
        },
        {
          title: "Operational Observability",
          summary:
            "Exposes live progress indicators, source-level statistics, failure records, and dataset status in the administrative dashboard.",
          details: [
            "Tracks discovered candidates, eligible/excluded/quarantined counts, HTTP request counts, rate-limit wait times, unresolved classifications, recovery info, and time to first publication, with independent audit histories.",
          ],
        },
      ],
      tradeoffs: [
        {
          title: "Deterministic Classification Over AI-Dependent Processing",
          analysis:
            "Rule-based classification offers predictable behavior, explainability, and independence from external AI providers, at the cost that classification quality depends on maintaining publisher mappings, language rules, and validation datasets.",
        },
        {
          title: "Progressive Publication Over Fully Atomic Publication",
          analysis:
            "Publishing eligible articles incrementally improves time to first visible content, with the trade-off that visitors initially see an incomplete dataset while collection runs—making accurate coverage disclosure essential.",
        },
        {
          title: "Temporary Dataset Replacement Over Permanent Accumulation",
          analysis:
            "Temporary datasets limit long-term article accumulation while retaining sufficient persistence for filtering, recovery, and querying, at the cost that previously collected metadata may need rediscovery after cleanup.",
        },
        {
          title: "Publisher-Specific Adapters Over Universal Extraction",
          analysis:
            "Dedicated adapters provide stronger control over historical archive structures and metadata provenance, requiring ongoing maintenance when publishers alter CMS platforms, archive endpoints, or access policies.",
        },
      ],
      results: [
        "Supports configurable historical collection across 16 calendar years, from 2009 through 2024.",
        "Implements seven dedicated publisher adapter definitions.",
        "Organizes backend functionality across 10 feature directories and 107 HTTP route handler declarations.",
        "Models article references, publication policies, dataset lifecycle, editorial decisions, and operational history through 28 Prisma database models and 12 forward migrations.",
        "Implements Unicode-aware, deterministic multi-pattern filtering using Aho-Corasick alongside independent publisher and thematic classifications.",
        "Introduces distributed execution leases, monotonic fencing tokens, historical-date protection, and checkpoint-based recovery.",
        "Implements temporary (NO_SAVE) and permanent (PERMANENT_SAVE) retention modes with progressive publication.",
        "Separates API, ingestion, scheduling, maintenance, frontend, Redis, and tunnel infrastructure into seven Docker Compose services.",
        "Includes 32 backend automated test files and a frontend Playwright browser-test specification.",
      ],
      validation: [
        "Isolated full-stack staging verification harness using PostgreSQL, Redis, the NestJS HTTP API, and Next.js production server-side rendering.",
        "Documented synthetic verification scenario recorded: 6 discovered candidates, 3 publication-eligible articles, 3 excluded candidates, 3 publicly returned articles, partial coverage disclosure when an optional publisher failed, 0 requests to 3 disabled synthetic publisher domains, successful homepage rendering, controlled temporary dataset replacement, and preservation of selected editorial moderation decisions.",
        "These results represent controlled integration verification with synthetic publisher responses, rather than independently verified live newspaper collection.",
      ],
      metrics: [
        {
          label: "Historical Span",
          value: "16 yrs / 7",
          detail: "2009–2024 historical sweep across 7 dedicated publisher adapters",
        },
        {
          label: "Backend Surface",
          value: "10 / 107",
          detail: "10 feature directories and 107 HTTP route handler declarations",
        },
        {
          label: "Data & Lifecycle",
          value: "28 / 12",
          detail: "28 Prisma database models and 12 forward migrations",
        },
        {
          label: "Tests & Topology",
          value: "32 + 7",
          detail: "32 backend test files, Playwright E2E, and 7 Docker Compose services",
        },
      ],
      techStack: [
        {
          layer: "Backend",
          items: ["NestJS", "Node.js", "TypeScript"],
        },
        {
          layer: "Frontend",
          items: ["Next.js", "React", "Tailwind CSS"],
        },
        {
          layer: "Database",
          items: ["PostgreSQL", "Neon", "Prisma ORM"],
        },
        {
          layer: "Web Data Extraction",
          items: ["Cheerio", "Undici", "XML sitemaps", "RSS", "Structured HTML metadata"],
        },
        {
          layer: "Text Processing",
          items: ["Unicode normalization", "Aho-Corasick multi-pattern matching", "Deterministic thematic classification"],
        },
        {
          layer: "Background Processing",
          items: ["BullMQ"],
        },
        {
          layer: "Shared Infrastructure",
          items: ["Redis", "Distributed locking", "Response caching"],
        },
        {
          layer: "Authentication & Authorization",
          items: ["JWT", "Role-based permissions", "Two-factor authentication"],
        },
        {
          layer: "Infrastructure",
          items: ["Docker", "Docker Compose", "Cloudflare Tunnel"],
        },
        {
          layer: "Testing & CI",
          items: ["Jest", "Supertest", "Playwright", "PostgreSQL & Redis integration tests", "GitHub Actions"],
        },
      ],
      evidenceTitle: "Development Status & Verification",
      evidenceNotes: [
        "The project demonstrates historical data acquisition, metadata provenance management, deterministic multilingual text processing, distributed execution coordination, configurable publication policies, and operational lifecycle management.",
        "The implementation metrics are based on source-code inspection. Documented staging results use controlled synthetic publisher responses.",
        "Complete historical coverage, sustained live publishing reliability, independently measured classification accuracy, and commercial-scale performance remain unestablished.",
      ],
    },
  },
  {
    id: "bd-masjid",
    title: "BD Masjid",
    description:
      "Geospatial mosque discovery and community information platform using PostgreSQL + PostGIS (GiST spatial indexing), 50-meter duplicate detection, transactional prayer timetable revisions, mosque-scoped governance, and shared Next.js/Expo clients.",
    category: "Geospatial & Community",
    status: "On Going",
    stack: ["PERN", "React Native"],
    technologies: ["NestJS", "Next.js", "PostgreSQL", "PostGIS", "Prisma", "Socket.IO"],
    images: [],
    accent: "linear-gradient(135deg, #059669 0%, #064e3b 100%)",
    isPrivateRepo: true,
    caseStudy: {
      subtitle:
        "Engineering a Geospatial Mosque Discovery & Community Information Platform",
      visibilityLabel: "Private Repository · Engineering Case Study",
      overview: [
        "BD Masjid is a Bangladesh-focused community information platform designed to help worshippers discover nearby mosques, access congregational prayer schedules, explore available facilities, and participate in maintaining accurate local mosque information. The platform combines geospatial discovery, crowdsourced mosque registration, prayer timetable management, community affiliation, mosque leadership governance, announcements, and donation-channel information within a unified digital ecosystem.",
        "Rather than functioning as a static mosque directory, BD Masjid is designed as a continuously evolving community-maintained information platform supported by location-aware search, administrative moderation, and historical revision tracking.",
      ],
      challengeIntro:
        "Mosque information presents a unique combination of geographical, temporal, and community-governance challenges. Locations may be duplicated or inaccurately recorded, congregational prayer schedules change over time, facilities differ between locations, and local information is maintained independently by mosque committees and community members.",
      challenges: [
        "Discovering nearby mosques through accurate geographical distance calculations.",
        "Detecting potentially duplicated mosque registrations.",
        "Maintaining changing prayer and Jamaat schedules without losing historical revisions.",
        "Communicating information freshness to users.",
        "Supporting immediate community contributions without introducing excessive administrative bottlenecks.",
        "Managing permissions associated with mosque-specific leadership roles.",
        "Distinguishing community affiliation from physical attendance measurements.",
        "Maintaining traceable donation-channel information.",
        "Distributing mosque announcements and notifications to interested community members.",
        "Supporting web and mobile clients through a shared backend API.",
      ],
      architecture: {
        style: "Modular Monolith with PostGIS Spatial Layer",
        summary: [
          "BD Masjid follows a modular monolithic architecture built with NestJS, TypeScript, PostgreSQL, and Prisma, organizing mosque registration, geospatial discovery, prayer schedules, attendance affiliation, community governance, facilities, donations, announcements, notifications, authentication, and administrative moderation into 16 dedicated feature modules.",
          "PostgreSQL serves as the authoritative data store, while PostGIS extends the database with geographical distance calculations and GiST spatial indexing. Redis supports shared rate limiting and selected infrastructure, and Socket.IO enables real-time notification delivery.",
          "The application includes a Next.js web client with an interactive Leaflet map (backed by OpenStreetMap) and administrative interfaces, plus a React Native and Expo mobile client under active development, both consuming the same versioned NestJS API.",
        ],
        layers: [
          {
            name: "Web & Mobile Clients",
            role: "Next.js web client with Leaflet + OpenStreetMap discovery and admin moderation, alongside an active React Native / Expo mobile client (with bilingual UI, Qibla bearing, offline fallback, and experimental Android Kotlin auto-silent).",
            tech: "Next.js · Leaflet · React Native · Expo · Kotlin",
          },
          {
            name: "NestJS Modular API",
            role: "16 feature directories and 109 HTTP route handlers covering geospatial search, timetables, governance claims, donation provenance, announcements, JWT/Google OAuth, and moderation.",
            tech: "NestJS · TypeScript · 109 HTTP Routes",
          },
          {
            name: "Real-Time & Rate Limiting",
            role: "Socket.IO authenticated user rooms and mosque-follower rooms backed by persistent batched notifications (chunks up to 1,000), plus Redis shared rate limiting.",
            tech: "Redis · Socket.IO · Batch Notifications",
          },
          {
            name: "PostgreSQL + PostGIS Store",
            role: "22 Prisma models and 13 migrations using PostGIS ST_MakePoint, ST_SetSRID, ST_DWithin, ST_Distance, and GiST spatial expression indexing.",
            tech: "PostgreSQL · PostGIS · GiST · Prisma ORM",
          },
        ],
      },
      decisions: [
        {
          title: "Database-Level Geospatial Search with PostGIS",
          summary:
            "Uses PostgreSQL with PostGIS and a GiST spatial expression index to execute radius-based geographical queries directly in the database.",
          details: [
            "Uses ST_MakePoint, ST_SetSRID, ST_DWithin for radius filtering, and ST_Distance for meter-level distance calculations, combined with facility and capacity filters.",
            "Avoids loading the entire mosque registry into application memory for distance calculations.",
          ],
        },
        {
          title: "Spatial Duplicate Detection",
          summary:
            "Checks for existing mosques within a default 50-meter radius before registration and surfaces nearby matches with names and distances.",
          details: [
            "Implemented as a proximity warning rather than a hard geographical uniqueness block, recognizing that genuinely separate mosques can exist close together.",
          ],
        },
        {
          title: "Transactional Prayer Schedule Management",
          summary:
            "Maintains congregational schedules for Fajr, Zuhr, Asr, Maghrib, Isha, and Jumu'ah separately from general mosque records.",
          details: [
            "Schedule edits execute inside a database transaction that updates the current timetable, writes a historical snapshot with contributor info, and updates the mosque's modification timestamp.",
          ],
        },
        {
          title: "Information Freshness Classification",
          summary:
            "Computes timestamp-based freshness metadata from recorded update timestamps and returns it alongside mosque and timetable records.",
          details: [
            "Gives worshippers clear context when evaluating older timetables rather than presenting every stored schedule as equally current.",
            "Represents modification recency rather than independent verification of accuracy.",
          ],
          table: {
            headers: ["Freshness Level", "Time Since Last Update"],
            rows: [
              ["Fresh", "Less than 90 days"],
              ["Stale", "90 to fewer than 180 days"],
              ["Very Stale", "180 days or more"],
            ],
          },
        },
        {
          title: "Community Contributions & Moderated Listings",
          summary:
            "Adopts an open contribution model where mosque records and timetable edits become visible without mandatory centralized pre-approval.",
          details: [
            "Supports community facility suggestions, timetable updates, and inaccurate/duplicate reports, backed by moderator hide and restore controls.",
          ],
        },
        {
          title: "Mosque-Scoped Community Governance",
          summary:
            "Introduces mosque-specific staff records and leadership claims for administrators, Mutawallis, Imams, committee members, and local roles.",
          details: [
            "Associates authority with a specific mosque rather than granting global permissions, evaluating both platform admin authority and verified mosque relationships.",
          ],
        },
        {
          title: "Idempotent Community Affiliation Tracking",
          summary:
            "Uses a compound unique constraint on user and mosque IDs so members can record regular or occasional attendance via database upserts.",
          details: [
            "Separately aggregates regular and occasional counts alongside the requesting user's status; represents self-declared affiliation rather than physical check-ins.",
          ],
        },
        {
          title: "Structured Mosque Facilities",
          summary:
            "Models prayer capacity, women's prayer spaces, ablution facilities, accessibility, air conditioning, parking, and funeral-prayer facilities as structured attributes.",
          details: [
            "Enables facility-filtered geospatial queries and structured community improvement suggestions.",
          ],
        },
        {
          title: "Donation-Channel Governance & Provenance",
          summary:
            "Tracks account details, donation purposes, submitter identities, leadership roles, verification statuses, and leadership attestations per mosque.",
          details: [
            "Restricts sensitive operations to admins or verified mosque leadership, supports community reporting/rejection, and publishes channel provenance without custodying funds.",
          ],
        },
        {
          title: "Mosque Announcements & Real-Time Notifications",
          summary:
            "Persists user-specific notifications through bounded batch insertions (chunks up to 1,000 records) paired with Socket.IO broadcasts.",
          details: [
            "Delivers real-time updates through authenticated user rooms and mosque follower rooms while keeping an inbox independent of live WebSocket presence.",
          ],
        },
        {
          title: "Shared Web & Mobile Application Architecture",
          summary:
            "Serves both the Next.js web app and the React Native / Expo mobile client from the same versioned NestJS API.",
          details: [
            "Mobile codebase explores bilingual presentation, Qibla bearing calculations, offline-fallback workflows, and an experimental Kotlin Android auto-silent module (AlarmManager + Do Not Disturb ringer restoration) pending physical-device verification.",
          ],
        },
        {
          title: "Operational Quality & Architecture Documentation",
          summary:
            "Maintains 73 Architecture Decision Records covering backend, geospatial modeling, governance, infrastructure, mobile design, and reliability.",
          details: [
            "CI runs disposable PostGIS migration replay, backend compilation, automated tests, and frontend builds, alongside backup/restore, deploy/rollback, and load/benchmark utilities.",
          ],
        },
      ],
      tradeoffs: [
        {
          title: "PostGIS Over Application-Level Distance Calculation",
          analysis:
            "Database-native geographical filtering enables radius queries and spatial indexing cleanly, at the cost of increased database specialization and maintaining PostGIS-compatible infrastructure.",
        },
        {
          title: "Immediate Community Contributions Over Mandatory Pre-Approval",
          analysis:
            "Direct community updates reduce delay compared to centralized approval, increasing exposure to inaccurate submissions and requiring strong moderation, accountability, and revision history.",
        },
        {
          title: "Separate Timetable History Over Overwriting Records",
          analysis:
            "Historical snapshots preserve schedule provenance and allow inspection of past edits, at the cost of additional database storage and history-management policies.",
        },
        {
          title: "Self-Declared Affiliation Over Location Surveillance",
          analysis:
            "Regular and occasional affiliation statuses represent community ties without continuous location tracking, meaning counts cannot be interpreted as verified physical attendance.",
        },
        {
          title: "Modular Monolith Over Microservices",
          analysis:
            "Keeps related mosque and community workflows within one modular backend to simplify deployment and transactions while requiring disciplined feature boundaries as the platform grows.",
        },
      ],
      results: [
        "Implemented database-native geographical discovery using PostGIS and GiST spatial indexing.",
        "Introduced configurable proximity-based duplicate detection with a default 50-meter warning radius.",
        "Established transactional timetable updates and historical revision snapshots.",
        "Implemented three information freshness classifications (Fresh, Stale, Very Stale) based on update recency.",
        "Modelled regular and occasional community affiliation using database-enforced uniqueness.",
        "Developed mosque-specific leadership claims, staff management, and delegated authorization workflows.",
        "Implemented donation-channel provenance, leadership attestations, and community reporting.",
        "Introduced persistent notifications (chunked up to 1,000 records) and real-time mosque-specific Socket.IO communication.",
        "Organized backend functionality across 16 feature directories and 109 HTTP route handler declarations.",
        "Established 22 database models and 13 active database migrations.",
        "Developed a Next.js web client and a React Native / Expo mobile application.",
        "Created 44 backend automated test files and a frontend Playwright test specification.",
        "Documented system architecture and implementation decisions through 73 Architecture Decision Records.",
      ],
      metrics: [
        {
          label: "Backend Surface",
          value: "16 / 109",
          detail: "16 feature directories and 109 HTTP route handler declarations",
        },
        {
          label: "Schema & Migrations",
          value: "22 / 13",
          detail: "22 Prisma models with PostGIS spatial indexing and 13 migrations",
        },
        {
          label: "Automated Tests",
          value: "44 + E2E",
          detail: "44 backend test files, PostGIS integration tests, and Playwright specs",
        },
        {
          label: "Architecture Docs",
          value: "73 ADRs",
          detail: "Architecture Decision Records across backend, spatial, and mobile",
        },
      ],
      techStack: [
        {
          layer: "Backend",
          items: ["NestJS", "Node.js", "TypeScript"],
        },
        {
          layer: "Web Frontend",
          items: ["Next.js", "React", "Tailwind CSS"],
        },
        {
          layer: "Mobile",
          items: ["React Native", "Expo", "Kotlin"],
        },
        {
          layer: "Database",
          items: ["PostgreSQL", "PostGIS", "Prisma ORM"],
        },
        {
          layer: "Geospatial Engineering",
          items: ["GiST spatial indexing", "Radius queries", "Leaflet", "OpenStreetMap"],
        },
        {
          layer: "Shared Infrastructure",
          items: ["Redis"],
        },
        {
          layer: "Real-Time Communication",
          items: ["Socket.IO"],
        },
        {
          layer: "Authentication",
          items: ["JWT", "bcrypt", "Google OAuth"],
        },
        {
          layer: "Infrastructure",
          items: ["Docker", "Docker Compose", "Cloudflare Tunnel"],
        },
        {
          layer: "Testing",
          items: ["Jest", "Supertest", "Playwright", "PostgreSQL/PostGIS integration tests"],
        },
        {
          layer: "Continuous Integration",
          items: ["GitHub Actions"],
        },
        {
          layer: "Architecture Documentation",
          items: ["73 ADRs", "Feature specifications", "API contracts", "Operational procedures"],
        },
      ],
      evidenceTitle: "Development Status & Verification",
      evidenceNotes: [
        "BD Masjid demonstrates an implemented geospatial backend, community information workflows, transactional data modelling, and cross-platform client development.",
        "The architectural capabilities and numerical implementation metrics are based on repository inspection.",
        "Nationwide mosque coverage, independently verified timetable accuracy, sustained production performance, mobile-device reliability, and real-world community adoption remain unestablished.",
      ],
    },
  },
];

const PROJECTS_STORAGE_KEY = "mohammad_portfolio_custom_projects_v1";

export function slugifyProjectId(title: string): string {
  return (
    title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || `project-${Date.now()}`
  );
}

export function mergeProjects(base: Project[], additions: Project[]): Project[] {
  const byId = new Map<string, Project>();
  for (const item of additions) byId.set(item.id, item);
  for (const item of base) {
    const existing = byId.get(item.id);
    byId.set(item.id, existing ? { ...item, ...existing } : item);
  }
  return Array.from(byId.values());
}

export function loadCustomProjects(): Project[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(PROJECTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Project[]) : [];
  } catch {
    return [];
  }
}

export function saveCustomProject(project: Project): void {
  if (typeof window === "undefined") return;
  try {
    const existing = loadCustomProjects().filter((item) => item.id !== project.id);
    window.localStorage.setItem(
      PROJECTS_STORAGE_KEY,
      JSON.stringify([project, ...existing]),
    );
  } catch {
    // Ignore storage quota errors in restricted browsing contexts.
  }
}

export function loadAllProjects(): Project[] {
  return mergeProjects(INITIAL_PROJECTS, loadCustomProjects());
}
