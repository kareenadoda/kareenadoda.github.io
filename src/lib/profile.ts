export const profile = {
  name: "Kareena Vijay Doda",
  shortName: "Kareena",
  email: "kareenadoda5@gmail.com",
  linkedin: "https://linkedin.com/in/kareena-doda",
  github: "https://github.com/kareenadoda",
  tagline: "CS @ Rutgers Honors College",
  linkedinHeadline:
    "CS @ Rutgers · Prev. SDE Intern Amazon · IDEA · Women in Product",
  introSubline:
    "A tenacious, curious and AI fluent developer looking for opportunities!",
};

export const images = {
  heroLaughing: "/images/kareena-laughing.png",
  heroOutdoor: "/images/kareena-outdoor.png",
  womenInProduct: "/images/women-in-product.png",
  amazonOffice: "/images/amazon-office.png",
  amazonRooftop: "/images/amazon-rooftop.png",
  amazonSantaClara: "/images/amazon-santa-clara.png",
  amazonSantaClaraMirror: "/images/amazon-santa-clara-mirror.jpg",
  amazonSantaClaraCourtyard: "/images/amazon-santa-clara-courtyard.jpg",
  ideaNextBreathPoster: "/images/idea-nextbreath-poster.png",
  ideaHatcheryPresentation: "/images/idea-hatchery-presentation.png",
  rutgersLogo: "/images/rutgers-logo.png",
} as const;

export type ExperienceImage = {
  src: string;
  alt: string;
  /** Real width and height, so it can be shown at its own shape. */
  size: [number, number];
  rotation?: number;
  tapeVariant?: "white" | "pink-stripe" | "pink-dots";
  objectPosition?: string;
};

export const education = {
  school: "Rutgers University, New Brunswick",
  degree: "Bachelor of Science in Computer Science",
  minor: "Minor in Business Administration",
  graduation: "May 2027",
  gpa: "3.8 / 4.0",
  logo: images.rutgersLogo,
  logoAlt: "Rutgers University Block R logo",
};

export const skills = [
  "Java",
  "Python",
  "TypeScript",
  "JavaScript",
  "C",
  "SQL",
  "React.js",
  "React Native",
  "Node.js",
  "FastAPI",
  "AWS",
  "Bedrock",
  "DynamoDB",
  "Git",
  "Docker",
  "REST APIs",
  "SQLite",
  "Power BI",
  "Tableau",
  "Azure",
  "CI/CD",
  "WebSockets",
  "PyTorch",
  "TensorFlow",
  "Redis",
  "Pandas",
  "Plaid",
  "Fraud Detection",
  "CloudWatch",
] as const;

/** AI & agentic systems: from the résumé, plus the AI items that used to sit
 * in Technical Skills. */
export const aiSkills = [
  "MCP",
  "RAG",
  "LLM Tool Calling",
  "Agent Orchestration",
  "Stateful Workflows",
  "LLM Evaluation",
  "Prompt Engineering",
  "Cache-Augmented Generation (CAG)",
  "LLM Integration",
  "LangChain",
  "LangGraph",
  "Claude Code",
  "Codex",
  "GitHub Copilot",
  "Gemini Enterprise",
] as const;

export const productSkills = [
  "User Research",
  "Product Requirements",
  "Feature Prioritization",
  "Market & Competitor Analysis",
  "A/B Testing",
  "Experimentation",
  "Roadmapping",
  "KPI Tracking",
  "User Stories",
  "Data Analysis",
] as const;

export type ExperienceEntry = {
  id: string;
  organization: string;
  /** Short name for the list of roles. */
  shortName: string;
  /** The one result to show big. */
  highlight?: { value: string; label: string };
  location?: string;
  role: string;
  period: string;
  bullets: string[];
  kind: "work" | "club";
  gallery?: ExperienceImage[];
};

export const experiences: ExperienceEntry[] = [
  {
    id: "amazon-2026",
    organization: "Amazon - Rufus Team",
    shortName: "Amazon, Rufus",
    highlight: { value: "92.7%", label: "lower tool-response latency" },
    location: "Santa Clara, CA",
    role: "Software Development Engineer Intern",
    period: "May 2026 – Aug 2026",
    kind: "work",
    gallery: [
      {
        src: images.amazonSantaClaraCourtyard,
        alt: "SJC38", size: [1024, 768],
        rotation: -2,
        tapeVariant: "pink-stripe",
      },
      {
        src: images.amazonSantaClara,
        alt: "View from office", size: [1024, 576],
        rotation: 4,
        tapeVariant: "pink-dots",
      },
      {
        src: images.amazonSantaClaraMirror,
        alt: "Me @ office!", size: [576, 1024],
        rotation: -3,
        tapeVariant: "white",
      },
    ],
    bullets: [
      "Traced slow Rufus responses for shoppers to redundant WebSearch calls, and designed a caching layer to fix it.",
      "Defined success metrics with 2 PMs and validated the cache with Weblab A/B tests on production traffic.",
      "Cut tool-response latency by 92.7% with configurable cache keys and TTLs (Java, DynamoDB, CloudWatch).",
      "Rolled out to a service expected to reach 70 million Amazon.com users.",
    ],
  },
  {
    id: "rutgers-la",
    organization: "Rutgers University — Dept. of Computer Science",
    shortName: "Rutgers CS",
    highlight: { value: "30", label: "learning assistants on the team I managed" },
    location: "New Brunswick, NJ",
    role: "Lead Learning Assistant — Data Structures",
    period: "Aug 2025 – May 2026",
    kind: "work",
    bullets: [
      "Promoted to Lead LA: managed a team of 30 learning assistants as they led recitation classes.",
      "Ran kickoff and staff meetings to keep the course consistent across sections.",
      "Surfaced recurring student pain points to the Department Head to improve course materials.",
      "As Learning Assistant (Aug 2024 – May 2025): led 3 cohorts of 80+ students through HashMaps, Trees, Queues and other core data structures.",
    ],
  },
  {
    id: "amazon",
    organization: "Amazon - Grocery Team",
    shortName: "Amazon, Grocery",
    highlight: { value: "6 weeks to 2", label: "review time for merchant onboarding" },
    location: "New York, NY",
    role: "Software Development Engineer Intern",
    period: "May 2025 – Aug 2025",
    kind: "work",
    gallery: [
      {
        src: images.amazonOffice,
        alt: "Me @ JFK offices", size: [768, 1024],
        rotation: -3,
        tapeVariant: "white",
      },
      {
        src: images.amazonRooftop,
        alt: "Amazon internship — NYC rooftop", size: [768, 1024],
        rotation: 4,
        tapeVariant: "pink-stripe",
      },
    ],
    bullets: [
      "Mapped 13 manual steps slowing merchant onboarding and loyalty integrations, using SQL on real onboarding cases.",
      "Prioritized which steps to automate first, cutting review time from 6 weeks to 2.",
      "Wrote design docs and led 2 design reviews for an LLM workflow on AWS Bedrock with a custom MCP client.",
      "Adapted existing tools to the team's merchant workflows so the 14-person team could adopt it easily.",
    ],
  },
  {
    id: "microsoft",
    organization: "Microsoft",
    shortName: "Microsoft",
    highlight: { value: "50+", label: "mentors across engineering, PM, sales and more" },
    location: "New York, NY",
    role: "Summer AI Mentee",
    period: "July 2024 – Aug 2024",
    kind: "work",
    gallery: [
      {
        src: "/images/personal/hackathon-presentation.png",
        alt: "Presenting to Senior Management", size: [800, 581],
        rotation: -3,
        tapeVariant: "white",
      },
      {
        src: "/images/personal/hackathon-team.png",
        alt: "Hackathon Team!", size: [782, 800],
        rotation: 3,
        tapeVariant: "pink-stripe",
      },
      {
        src: "/images/personal/linkedin-empire-state.png",
        alt: "LinkedIn @ Empire State", size: [800, 665],
        rotation: -2,
        tapeVariant: "white",
      },
      {
        src: "/images/personal/microsoft-cube-nyc.png",
        alt: "Microsoft Cube in NYC", size: [768, 1024],
        rotation: 4,
        tapeVariant: "pink-stripe",
        objectPosition: "center 20%",
      },
    ],
    bullets: [
      "Connected with 50+ mentors alongside 15 mentees, exploring roles across engineering, PM, sales, marketing and more.",
      "Led a team of 4 from concept to prototype on FinFolio, an AI finance advisor for people without access to financial advice (Azure, GPT-4o Mini).",
      "Presented our product decisions to mentors and leadership and refined the direction based on their feedback.",
    ],
  },
  {
    id: "idea",
    organization: "IDEA — Emerging Technologies Program, Rutgers",
    shortName: "IDEA, Rutgers",
    highlight: { value: "10 of 30", label: "features prioritized for the MVP" },
    location: "New Brunswick, NJ",
    role: "Research Intern — Design Research",
    period: "May 2024 – Aug 2024",
    kind: "work",
    gallery: [
      {
        src: images.ideaNextBreathPoster,
        alt: "NextBreath research poster at IDEA showcase", size: [1024, 768],
        rotation: -3,
        tapeVariant: "white",
        objectPosition: "65% center",
      },
      {
        src: images.ideaHatcheryPresentation,
        alt: "Presentation at The Hatchery — Rutgers IDEA program", size: [1024, 576],
        rotation: 4,
        tapeVariant: "pink-stripe",
      },
    ],
    bullets: [
      "Partnered with NextBreath's founders to define an iOS app for COPD patients aged 65+, from discovery to MVP.",
      "Analyzed patient forums and competitors, then prioritized 10 of 30 features by user need, business value and feasibility.",
      "Built the front end in React Native and JavaScript, designing for older users' needs.",
      "Identified Tri-state clinics to support the business model and refined the founders' pitch deck.",
    ],
  },
  {
    id: "wip",
    organization: "Women in Product — Rutgers",
    shortName: "Women in Product",
    highlight: { value: "+60%", label: "average attendance" },
    location: "New Brunswick, NJ",
    role: "Treasurer & Events Committee Chair",
    period: "Apr 2024 – Mar 2025",
    kind: "club",
    gallery: [{ src: images.womenInProduct, alt: "Women in Product at Rutgers", size: [1024, 768] }],
    bullets: [
      "Managed a $4,000 budget and ran 16 product workshops, competitions and networking events.",
      "Tracked attendance and member feedback in a Power BI & Tableau dashboard, raising average attendance by 60%.",
      "Launched the club's first Etiquette Dinner with women industry leaders.",
      "Taught students product management and design, and helped them build their portfolios.",
    ],
  },
  {
    id: "honors",
    organization: "Rutgers Honors College",
    shortName: "Honors College",
    location: "New Brunswick, NJ",
    role: "Student Ambassador",
    period: "Mar 2024 – Feb 2025",
    kind: "club",
    bullets: [
      "Engaged prospective students on university settings, academic opportunities, and extracurricular life.",
      "Answered questions to help ease the transition into college for incoming Honors College students.",
    ],
  },
];

export type ProjectEntry = {
  id: string;
  title: string;
  award?: string;
  period: string;
  bullets: string[];
  tags: string[];
  href?: string;
};

export const projects: ProjectEntry[] = [
  {
    id: "finfolio",
    title: "FinFolio",
    award: "HackHERS 2025 — Best Mobile App",
    period: "Feb 2025",
    tags: ["React Native", "Python", "FastAPI", "Plaid", "AI"],
    href: "https://github.com/Aimankoli/finfolio",
    bullets: [
      "Budgeting app with React Native, Python, FastAPI, and Plaid for secure real-time bank data.",
      "Adaptive AI for savings goals, subscriptions, and credit card benefits.",
      "Linear regression to auto-adjust budgets, plus a fraud detection model that caught 99.55% of fraud (recall).",
    ],
  },
  {
    id: "safespace",
    title: "SafeSpace",
    award: "HackRU Runner-Up — Education Track",
    period: "Nov 2024",
    tags: ["React.js", "SQLite", "GPT-3.5", "RAG", "WebSockets"],
    href: "https://github.com/Prabhat-Shastri/Safe_Space",
    bullets: [
      "AI edtech platform delivering WHO-backed reproductive health content to underserved schools.",
      "Private chatbot with GPT-3.5 & RAG on verified data for secure student interactions.",
      "Interactive games (Flappy Bird, Matchy Cards) plus eModules for engagement.",
      "Live counselor chats via WebSockets in a full-stack React.js & SQLite app.",
    ],
  },
  {
    id: "rudonuts-javafx",
    title: "RUDonuts",
    period: "Nov – Dec 2025",
    tags: ["Java", "JavaFX", "Android", "MVC", "JUnit", "RecyclerView"],
    href: "https://github.com/KBhalodia/GUI-programming-with-JavaFX-4",
    bullets: [
      "JavaFX point-of-sale system with dynamic pricing for donuts, coffee, and sandwiches.",
      "Multi-screen MVC architecture — FXML controllers, live order totals with tax, and export to StoreOrders.txt.",
      "Ported to Android as RU Cafe: shared OrderManager keeps cart state across activities, with RecyclerView adapters mirroring the desktop workflow on API 24+.",
      "JUnit tests for coffee and sandwich pricing across both builds; co-developed with Kavya Bhalodia.",
    ],
  },
  {
    id: "ru-fleet-inheritance",
    title: "RU Fleet System",
    period: "Sep – Oct 2025",
    tags: ["Java", "OOP", "MVC", "CLI", "Inheritance", "Polymorphism", "JUnit", "Data Structures"],
    href: "https://github.com/KBhalodia/Project-2-Inheritance-Polymorphism",
    bullets: [
      "Command-line fleet manager for vehicles, employee bookings, trips, and department-based reporting, built on an MVC design with validated input for dates, makes, mileage, and booking conflicts.",
      "Extended with Sedan, Truck, and Utility vehicle subtypes via inheritance and polymorphism, plus campus-based pricing.",
      "Custom growable List and Sort utilities (no ArrayList); file-based fleet loading from vehicles.txt.",
      "JUnit tests for date validation, surcharges, and vehicle comparison — co-developed with Kavya Bhalodia.",
    ],
  },
  {
    id: "lotka-volterra-dashboard",
    title: "Lotka–Volterra Market Dashboard",
    period: "Dec 2025",
    tags: ["Python", "Streamlit", "Plotly", "SciPy", "Data Science"],
    href: "https://github.com/Minty9000/Predator-vs-Prey",
    bullets: [
      "Models Apple vs Samsung US market share as a Lotka–Volterra competition system with Huawei as a third competitor.",
      "Fits ODE parameters via SciPy, analyzes residuals, and detects dominance/equilibrium regimes.",
      "Interactive Streamlit dashboard with scenario selection, smoothing, and Plotly charts. Made in a team of 3!",
    ],
  },
  {
    id: "assessment-graph-analysis",
    title: "Student Assessment Graph Analysis",
    period: "Oct 2025",
    tags: ["Python", "NetworkX", "Pandas", "scikit-learn", "Data Viz"],
    href: "https://github.com/Minty9000/data_presentation",
    bullets: [
      "Network analysis of student self-assessment skill data — wrangling, normalization, and similarity graphs.",
      "NetworkX graphs at multiple distance thresholds; degree distributions and connected component analysis.",
      "Exports interactive 2D/3D visualizations. Made in a team of 3!",
    ],
  },
  {
    id: "dbscan-outliers",
    title: "DBSCAN Outlier Detection",
    period: "Nov 2025",
    tags: ["Python", "DBSCAN", "scikit-learn", "PCA", "Clustering"],
    href: "https://github.com/Minty9000/DBSCAN",
    bullets: [
      "Identifies outlier students from self-assessed skills and quiz scores using DBSCAN clustering.",
      "KNN distance + elbow method for epsilon tuning; PCA visualization of clusters and noise points.",
      "Made in a team of 3!",
    ],
  },
  {
    id: "sql-regression-cs439",
    title: "SQL & Health Regression",
    period: "Sep 2025",
    tags: ["Python", "SQL", "MySQL", "Linear Regression", "Pandas"],
    href: "https://github.com/Minty9000/intro-to-data-sql-project",
    bullets: [
      "HDMA mortgage data pipeline — zip extraction, MySQL loading, state-level stats, and high-risk applicant detection.",
      "Memory-efficient multiple linear regression on CDC BRFSS data predicting health from education, income, and BMI.",
      "Made in a team of 3!",
    ],
  },
];

export const contactLinks = [
  {
    id: "linkedin",
    label: "LinkedIn",
    href: profile.linkedin,
    description: "linkedin.com/in/kareena-doda",
  },
  {
    id: "email",
    label: "Gmail",
    href: `mailto:${profile.email}`,
    description: profile.email,
  },
  {
    id: "github",
    label: "GitHub",
    href: profile.github,
    description: "github.com/kareenadoda",
  },
] as const;
