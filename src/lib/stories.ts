/**
 * The longer story behind each experience and project, shown on the back of
 * its card when someone double-taps it. Keyed by the entry's id in profile.ts.
 * Only facts from the résumé and the cards themselves.
 */
export type Story = {
  /** What was needed: the problem or the goal. */
  need: string;
  /** What was built and how. */
  built: string;
  /** What it achieved. */
  result: string;
  /** Built with a team ("What we built") rather than solo ("What I built"). */
  team?: boolean;
};

/** One labelled block on the back of a card. */
export type StoryPart = { label: string; text: string };

/** The usual need / built / result story as labelled blocks. */
export function storyParts(story: Story): StoryPart[] {
  return [
    { label: "What was needed", text: story.need },
    { label: story.team ? "What we built" : "What I built", text: story.built },
    { label: "What it achieved", text: story.result },
  ];
}

export const stories: Record<string, Story> = {
  // ── Experience ────────────────────────────────────────────────────────────
  "amazon-2026": {
    need: "Rufus is Amazon's AI shopping assistant, and some answers were reaching shoppers too slowly. I traced a big part of that to the WebSearch tool: Rufus kept making the same searches again and again, and every repeat cost time.",
    built:
      "An extensible caching layer for the WebSearch tool, in Java with DynamoDB behind it. You can choose which fields make up the cache key and tune how long results live (TTLs), so it fits different kinds of queries. I added CloudWatch metrics and logs to watch hit rates, latency and reliability, and agreed on what success looked like with 2 PMs.",
    result:
      "We tested it on production traffic behind Weblab experiments before the wider rollout. Tool-response latency dropped by 92.7%, on a service expected to reach 70 million Amazon users: faster answers for shoppers, and far fewer wasted calls behind the scenes.",
  },
  "rutgers-la": {
    need: "Data Structures is one of the toughest early CS courses at Rutgers, with lots of students across lots of sections. Students needed hands-on help, and the course needed every recitation to feel the same.",
    built:
      "As a Learning Assistant I led recitations for 3 cohorts of 80+ students, working through HashMaps, Trees, Queues and the rest. Later, as Lead LA, I managed a team of 30 learning assistants and ran the kickoffs and staff meetings that kept every section consistent.",
    result:
      "I brought the pain points students kept hitting back to the Department Head, so the course materials got better each semester. Fewer students stuck, more students confident.",
  },
  amazon: {
    need: "Getting a merchant through onboarding and loyalty integration took around 6 weeks of review, and a lot of it was manual. Using SQL on real onboarding cases, I mapped 13 manual steps that were slowing everything down.",
    built:
      "An MCP server and an end-to-end agentic workflow on AWS Bedrock with a custom MCP client, using tool calling and context-aware prompts (TypeScript, JavaScript) to automate those steps, including code changes and automated reviews. I wrote the design docs, led 2 design reviews, and adapted existing packages to the team's merchant workflows.",
    result:
      "Review cycle time dropped from 6 weeks to 2. Because the MCP integrations were reusable and fit how the team already worked, the 14-person team could pick them up easily.",
  },
  microsoft: {
    need: "The Summer AI mentorship was a chance to see how a company like Microsoft really works, across engineering, PM, sales, marketing and everything in between, and to build something real with AI.",
    built:
      "I connected with 50+ mentors alongside 15 mentees. With a team of 4, I took FinFolio from concept to prototype: an AI-powered personal finance advisor for people without access to financial advice, built on Azure with GPT-4o Mini.",
    result:
      "We presented our product decisions to mentors and leadership, then used their feedback to sharpen where the product should go next.",
    team: true,
  },
  idea: {
    need: "NextBreath's founders wanted an app for COPD patients aged 65+, people most apps simply aren't designed for.",
    built:
      "In a 3-person team, from discovery all the way to MVP. We studied patient forums and competitors, ran user interviews and market research, and narrowed 30 feature ideas down to 10 by user need, business value and feasibility. Then we built the front end in React Native and JavaScript, designed around older users' needs.",
    result:
      "User needs became clear product requirements, UI/UX decisions and MVP prototypes. I also found Tri-state clinics to support the business model and helped refine the founders' pitch deck.",
    team: true,
  },
  wip: {
    need: "Women in Product at Rutgers helps students break into product, and that only works if people keep showing up to the events.",
    built:
      "As Treasurer and Events Committee Chair I managed a $4,000 budget and ran 16 product workshops, competitions, networking mixers and prototyping events. I tracked attendance and member feedback in a Power BI and Tableau dashboard to see what was working.",
    result:
      "Average attendance went up 60%. I launched the club's first-ever Etiquette Dinner with 2 women industry leaders, including a Forbes 30 Under 30 honoree, and helped students learn product management and design and build their portfolios.",
  },
  honors: {
    need: "Choosing a college is a big decision, and prospective Honors College students had lots of questions about life at Rutgers.",
    built:
      "As a Student Ambassador I talked with prospective students about the university, academic opportunities and extracurricular life.",
    result:
      "Answering their questions helped make the move into college a little easier for incoming Honors College students.",
  },

  // ── Projects ──────────────────────────────────────────────────────────────
  finfolio: {
    need: "We created FinFolio to help us save up for spring break! We wanted a budgeting app that works from your real bank data and adapts to you, instead of a spreadsheet you forget about. Built over a weekend at HackHERS 2025.",
    built:
      "A React Native app with a Python and FastAPI backend, using Plaid for secure, real-time bank data. Adaptive AI helps with savings goals, subscriptions and credit card benefits, and a linear regression model auto-adjusts budgets.",
    result: "Our fraud detection model caught 99.55% of fraud (recall), and FinFolio won Best Mobile App at HackHERS 2025.",
    team: true,
  },
  safespace: {
    need: "Many underserved schools don't have reliable reproductive health education, and students need a safe, private place to learn and ask questions.",
    built:
      "An AI edtech platform that delivers WHO-backed content through eModules and interactive games (Flappy Bird, Matchy Cards). A private GPT-3.5 chatbot uses RAG to ground its answers in verified health resources, and students can chat live with counselors over WebSockets. Full-stack in React.js and SQLite.",
    result:
      "Answers students can trust, in a format that keeps them engaged. SafeSpace was HackRU Runner-Up in the Education Track.",
    team: true,
  },
  "rudonuts-javafx": {
    need: "A point-of-sale system for a campus café selling donuts, coffee and sandwiches, where the price changes as you customize an order.",
    built:
      "A JavaFX app with a multi-screen MVC design: FXML controllers, live order totals with tax, and export to StoreOrders.txt. We then ported it to Android as RU Cafe, where a shared OrderManager keeps the cart in sync across activities and RecyclerView adapters mirror the desktop flow (API 24+).",
    result:
      "The same ordering experience on desktop and phone, backed by JUnit tests for coffee and sandwich pricing across both builds. Built with Kavya Bhalodia.",
    team: true,
  },
  "ru-fleet-inheritance": {
    need: "Running a campus fleet means keeping vehicles, employee bookings, trips and department reports straight, with no double-bookings or bad data.",
    built:
      "A command-line fleet manager on an MVC design, with validated input for dates, makes, mileage and booking conflicts. Sedan, Truck and Utility subtypes use inheritance and polymorphism, with campus-based pricing. We wrote our own growable List and Sort utilities (no ArrayList) and load the fleet from vehicles.txt.",
    result:
      "A solid object-oriented system with JUnit tests for date validation, surcharges and vehicle comparison. Built with Kavya Bhalodia.",
    team: true,
  },
  "lotka-volterra-dashboard": {
    need: "Can a predator–prey model from biology explain how phone brands compete? We tested it on Apple vs Samsung US market share, with Huawei as a third competitor.",
    built:
      "We modeled the market as a Lotka–Volterra competition system, fit the ODE parameters with SciPy and analyzed the residuals. Then we built an interactive Streamlit dashboard with scenario selection, smoothing and Plotly charts.",
    result:
      "The dashboard shows when one brand dominates and when the market settles into equilibrium. Made in a team of 3.",
    team: true,
  },
  "assessment-graph-analysis": {
    need: "Students rated their own skills, and we wanted to see how similar they are to each other and which groups form.",
    built:
      "We wrangled and normalized the self-assessment data, then built NetworkX similarity graphs at multiple distance thresholds and analyzed degree distributions and connected components.",
    result:
      "Interactive 2D and 3D visualizations that make the structure in the data easy to explore. Made in a team of 3.",
    team: true,
  },
  "dbscan-outliers": {
    need: "Which students stand apart from the rest? We looked for outliers in self-assessed skills and quiz scores.",
    built:
      "DBSCAN clustering, with epsilon tuned using KNN distances and the elbow method, and PCA to visualize the clusters and the noise points.",
    result: "A clear, visual way to spot the students who don't fit the usual patterns. Made in a team of 3.",
    team: true,
  },
  "sql-regression-cs439": {
    need: "Two data questions: who are the high-risk mortgage applicants in the HMDA data, and how do education, income and BMI relate to health in the CDC's BRFSS survey?",
    built:
      "A pipeline that extracts the zipped HMDA data, loads it into MySQL and computes state-level stats to flag high-risk applicants, plus a memory-efficient multiple linear regression on the BRFSS data.",
    result: "End-to-end analysis, from raw files to answers. Made in a team of 3.",
    team: true,
  },
};
