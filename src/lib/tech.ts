import type { StoryPart } from "@/lib/stories";

/**
 * Tools and tech for the Geek Out tabs. The card shows the short version
 * (`bullets`); double-tapping it flips to the longer one (`details`).
 */
export type TechEntry = {
  id: string;
  title: string;
  /** What kind of thing it is, e.g. "Database". */
  category: string;
  /** One line on what I used it for. */
  headline: string;
  bullets: string[];
  tags: string[];
  details: StoryPart[];
};

/** Tech I've actually used. */
export const triedTech: TechEntry[] = [
  {
    id: "smolagents",
    title: "Hugging Face smolagents",
    category: "Agent library",
    headline: "Built a little quotes agent",
    tags: ["smolagents", "Gradio", "Ollama", "Langfuse"],
    bullets: [
      "Made a simple agent that generates quotes related to a word.",
      "Set up Ollama (to stay on the free version) and a Gradio UI.",
      "Quick setup, and fun to play around with!",
    ],
    details: [
      {
        label: "Why I tried it",
        text: "I wanted to try out the Hugging Face libraries, so I decided to make an agent using their environment. The goal was really just to connect all the components and see how things would work together.",
      },
      {
        label: "What I did",
        text: "I had to set up Ollama (to stay on the free version) and a Gradio UI, and made a simple agent that generates quotes related to a word.",
      },
      {
        label: "What I learned",
        text: "I learned about the final_answer tool, which I didn't think would be a separate thing, and about Langfuse and telemetry for observability.",
      },
      {
        label: "My thoughts so far",
        text: "It was a quick setup and fun to play around with - I could see the whole back-and-forth between the tool calls, the LLM and the agent!",
      },
    ],
  },
  {
    id: "spotify-kit",
    title: "Spotify Labs Kit",
    category: "Music assistant",
    headline: "Asked Kit for a getting-ready playlist",
    tags: ["Spotify", "AI playlists"],
    bullets: [
      "Asked for a pop-focused getting-ready playlist I can sing along to.",
      "The 20 songs it picked were pretty spot on.",
      "It asked if I wanted Bollywood in the mix - exactly what I was already thinking about.",
    ],
    details: [
      {
        label: "Why I tried it",
        text: "My prompt was pretty simple: make me a getting-ready playlist I can sing along to (I should already have one, but I’m too lazy to make it 🙈). I asked for it to be pop-focused, with some Ariana and Tate and a bunch of classics thrown in.",
      },
      {
        label: "How it went",
        text: `It made a 20-song playlist that was pretty spot on - some Beyoncé and Rihanna in there, the rest pop with Tate and Ariana. Then it asked whether I wanted any Bollywood in it or wanted to keep it English. Honestly a very bang-on question - I listen to a lot of Bollywood and my prompt didn’t say either way. It asked exactly what I was already thinking about, so big plus there.

Next, I asked it to stretch the playlist to 50 songs, and it extended it pretty well, leaning more into pop.`,
      },
      {
        label: "My thoughts so far",
        text: "That’s all I’ve tried so far - pretty good as of yet! I’m going to actually play the playlist soon and see how it holds up, and maybe give it more complicated tasks around my listening <3",
      },
    ],
  },
  {
    id: "supabase",
    title: "Supabase",
    category: "Database",
    headline: "The backend behind this website's chat feature",
    tags: ["Supabase", "Postgres", "Comments"],
    bullets: [
      "Stores the comments people leave on this website.",
      "The set-up was pretty quick: a new project and the table I wanted.",
      "The free plan pauses your project after 7 days without activity.",
    ],
    details: [
      {
        label: "What I used it for",
        text: "I've set up the backend for this project using Supabase to store viewer comments. The set-up was pretty quick, I created a new project and the necessary table I wanted.",
      },
      {
        label: "The catch",
        text: "The free plan pauses your project if it doesn’t get any activity for 7 days. My website doesn’t get that much traction yet, so my account keeps going inactive and I have to go reactivate it and add a new response afterwards.",
      },
      {
        label: "My thoughts so far",
        text: "Overall a pretty good tool! I haven’t gotten into the more complicated use cases yet, but so far so good.",
      },
    ],
  },
  {
    id: "elevenlabs",
    title: "ElevenLabs",
    category: "Voice assistant",
    headline: "Asked it to set up calendar reminders",
    tags: ["Voice AI", "Calendar"],
    bullets: [
      "Asked it to set up reminders on my calendar and it did exactly that.",
      "Setup was quick, though it did need Google Drive access.",
      "The voice assistant was a little shaky, and it took a while to prompt.",
    ],
    details: [
      {
        label: "Why I tried it",
        text: "I honestly tried this because I heard of WisprFlow (my friend works there!!) and I wanted to compare Wispr and ElevenLabs.",
      },
      {
        label: "How it went",
        text: "Setup was quick, though it did need Google Drive access. I asked it to set up reminders on my calendar and it did exactly that.",
      },
      {
        label: "My thoughts so far",
        text: "The voice assistant for ElevenLabs itself was a little shaky and flimsy, though, and it took a while to prompt it. I know voice recognition is terribly hard, so there’s grace there - looking forward to seeing how it improves!!",
      },
    ],
  },
];

/** Tech I've read or learned about. */
export const learnedTech: TechEntry[] = [
  {
    id: "hf-agents-course",
    title: "Hugging Face Agents Course",
    category: "Course · passed Dec 2026",
    headline: "From the basics to my own question-answering agent",
    tags: ["AI agents", "smolagents", "Ollama", "Qwen", "GAIA"],
    bullets: [
      "Covered the basics along the way: agents, attention, embeddings, softmax and named entity recognition.",
      "For the final project, I built an agent that answers questions from GAIA, a benchmark for AI assistants.",
    ],
    details: [
      {
        label: "What I learned",
        text: "I started with the basics - agents, attention, embeddings, softmax and named entity recognition - and worked up to building an agent that picks its own tools and works through a question step by step.",
      },
      {
        label: "The final project",
        text: `The final assignment is 20 questions from the GAIA benchmark, and they’re not all plain text: some come with a spreadsheet, an audio recording, a YouTube video or even a picture of a chess board.

I built my agent with smolagents and ran it on my own laptop, using Qwen models through Ollama. I gave it tools to search the web, read Wikipedia, pull video transcripts, open attached files, look at images and work out chess moves with Stockfish.`,
      },
      {
        label: "What went into making it work",
        text: `Answers are graded by exact match, so a right answer wrapped in a full sentence still counts as wrong. I added a check that sends the agent back to work if its final answer is too long or just pasted search results.

Long web pages also had to be trimmed to fit what the model can read at once, and each question got a time limit so one stuck question couldn’t hold up the rest.`,
      },
      {
        label: "Where it ended up",
        text: "The agent passed the final assignment, and that wrapped up the course!",
      },
    ],
  },
];
