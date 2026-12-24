"use client";

import { useState, type ReactNode } from "react";
import { motion } from "framer-motion";

/**
 * Little working versions of the things on the Geek Out board: each one lets
 * you try the detail its card is talking about. All pretend, nothing is sent.
 */

const press = "transition active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-rose-ink)]";
const sheet = "rounded-2xl bg-white shadow-[0_1px_2px_rgba(60,30,45,.08),0_10px_24px_-8px_rgba(60,30,45,.18)]";
const small = "text-[13px] leading-snug";

/** The coloured area a demo sits on. */
function Stage({ bg, children, className = "" }: { bg: string; children: ReactNode; className?: string }) {
  return (
    <div
      className={`flex h-full w-full min-w-0 flex-col items-center justify-center overflow-hidden rounded-[1.25rem] p-4 sm:p-5 ${className}`}
      style={{ background: bg }}
    >
      {children}
    </div>
  );
}

function Segments<T extends string | number>({
  label,
  options,
  value,
  onChange,
  format = String,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  format?: (v: T) => string;
}) {
  return (
    <div role="group" aria-label={label} className="flex rounded-full bg-black/8 p-1">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          aria-pressed={o === value}
          onClick={() => onChange(o)}
          className={`${press} ${small} rounded-full px-3 py-1.5 font-semibold ${
            o === value ? "bg-white text-[var(--color-ink)] shadow-sm" : "text-[var(--color-ink)]/70"
          }`}
        >
          {format(o)}
        </button>
      ))}
    </div>
  );
}

const EMOJIS = ["🌻", "💗", "💫", "🙈", "🎀", "👀", "🧪", "🍓", "🎧", "☁️"];

function EmojiPicker() {
  const [picked, setPicked] = useState<string[]>(["🌻", "💫"]);
  return (
    <Stage bg="#cfe2f1">
      <div className={`${sheet} w-full max-w-[290px] p-3`}>
        <div className="flex h-11 items-center justify-between rounded-xl bg-[#f3f1ee] pl-3 pr-1 text-lg">
          <span aria-live="polite" className="whitespace-nowrap">
            {picked.join("") || <span className={`${small} text-[var(--color-muted)]`}>pick a few</span>}
          </span>
          <button
            type="button"
            aria-label="Delete last emoji"
            onClick={() => setPicked((p) => p.slice(0, -1))}
            className={`${press} grid size-9 place-items-center rounded-lg text-base hover:bg-black/5`}
          >
            ⌫
          </button>
        </div>
        <div className="mt-2 grid grid-cols-5 gap-1">
          {EMOJIS.map((e) => (
            <button
              key={e}
              type="button"
              aria-label={`Add ${e}`}
              onClick={() => setPicked((p) => [...p, e].slice(-7))}
              className={`${press} grid h-11 place-items-center rounded-xl text-2xl hover:bg-[#f3f1ee]`}
            >
              {e}
            </button>
          ))}
        </div>
      </div>
    </Stage>
  );
}

function Attachment() {
  const [name, setName] = useState("Doda_Kareena_Resume");
  return (
    <Stage bg="#f9d3df">
      <div className="w-full max-w-[310px] space-y-2.5">
        <div className={`${sheet} px-4 py-3`}>
          <p className={`${small} text-[var(--color-muted)]`}>On my laptop</p>
          <p className="mt-0.5 text-[15px] font-semibold">Kareena Resume Nov&apos;26.pdf</p>
        </div>
        <label className={`${sheet} block px-4 py-3 focus-within:ring-2 focus-within:ring-[var(--color-rose-ink)]`}>
          <span className={`${small} text-[var(--color-muted)]`}>Sends as (try renaming it)</span>
          <span className="mt-0.5 flex items-baseline text-[15px] font-semibold">
            <input
              value={name}
              maxLength={40}
              spellCheck={false}
              onChange={(e) => setName(e.target.value)}
              className="min-w-0 flex-1 bg-transparent text-[16px] text-[var(--color-rose-ink)] outline-none"
            />
            .pdf
          </span>
        </label>
      </div>
    </Stage>
  );
}

const ROLES = [
  { id: "new", title: "My newest role", when: "This year" },
  { id: "best", title: "The one I want you to see", when: "Last year" },
  { id: "first", title: "My first role", when: "Two years ago" },
];

function PinRole() {
  const [pinned, setPinned] = useState<string | null>("best");
  const order = [...ROLES].sort((a, b) => Number(b.id === pinned) - Number(a.id === pinned));
  return (
    <Stage bg="#cfe2f1">
      <ul className="w-full max-w-[310px] space-y-2">
        {order.map((r) => {
          const on = r.id === pinned;
          return (
            <motion.li
              layout="position"
              key={r.id}
              transition={{ type: "spring", stiffness: 420, damping: 34 }}
              className={`${sheet} flex items-center justify-between gap-2 py-2 pl-4 pr-2`}
            >
              <span>
                <span className="block text-[15px] font-semibold leading-tight">{r.title}</span>
                <span className={`${small} text-[var(--color-muted)]`}>{r.when}</span>
              </span>
              <button
                type="button"
                aria-pressed={on}
                aria-label={`Pin ${r.title}`}
                onClick={() => setPinned(on ? null : r.id)}
                className={`${press} ${small} rounded-full px-3 py-2 font-semibold ${
                  on ? "bg-[var(--color-rose-ink)] text-white" : "bg-[#f3f1ee] hover:bg-[#e9e5e0]"
                }`}
              >
                {on ? "Pinned" : "Pin"}
              </button>
            </motion.li>
          );
        })}
      </ul>
    </Stage>
  );
}

function ScheduledTask() {
  const [what, setWhat] = useState<"job apps" | "shopping links">("job apps");
  const [on, setOn] = useState(true);
  return (
    <Stage bg="#a14467">
      <div className={`${sheet} w-full max-w-[340px] p-5`}>
        <div className="flex items-center justify-between gap-3">
          <p className={`${small} font-semibold ${on ? "text-[#2f7a4d]" : "text-[var(--color-muted)]"}`}>
            {on ? "Running every morning" : "Paused"}
          </p>
          <button
            type="button"
            role="switch"
            aria-checked={on}
            aria-label="Run this task"
            onClick={() => setOn(!on)}
            className={`${press} flex h-8 w-13 items-center rounded-full p-1 ${on ? "bg-[#3f9a63]" : "bg-[#cfc9c4]"}`}
          >
            <span className={`size-6 rounded-full bg-white shadow transition-transform ${on ? "translate-x-5" : ""}`} />
          </button>
        </div>
        <p className={`my-4 font-display text-xl font-bold leading-snug transition-opacity ${on ? "" : "opacity-50"}`}>
          Check my saved sites for new {what} and tell me what changed.
        </p>
        <div className="flex">
          <Segments label="What to check" options={["job apps", "shopping links"] as const} value={what} onChange={setWhat} />
        </div>
      </div>
    </Stage>
  );
}

function PresentTag() {
  const [view, setView] = useState<"Before" | "Now">("Now");
  return (
    <Stage bg="#fbe9a6" className="gap-4">
      <div className={`${sheet} flex w-full max-w-[300px] items-center gap-3 p-4`}>
        <span className="size-11 shrink-0 rounded-xl bg-[#b8d4ea]" aria-hidden />
        <div>
          <p className="text-[15px] font-semibold leading-tight">Current role</p>
          <p className={`${small} mt-1.5 flex h-6 items-center gap-1.5 text-[var(--color-muted)]`}>
            May 2026 –
            {view === "Now" ? (
              <motion.span
                key="tag"
                initial={{ scale: 0.7 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 500, damping: 18 }}
                className="rounded-full bg-[#d5efdd] px-2.5 py-0.5 font-semibold text-[#1f6239]"
              >
                Present
              </motion.span>
            ) : (
              <span>Present</span>
            )}
          </p>
        </div>
      </div>
      <Segments label="Compare" options={["Before", "Now"] as const} value={view} onChange={setView} />
    </Stage>
  );
}

function Terminal() {
  const [text, setText] = useState('git commit -m "so happy"');
  return (
    <Stage bg="#2b2230" className="!items-stretch">
      <p className={`${small} font-mono text-[#c9b8c6]`}>Click anywhere in the line to edit it</p>
      <label className="mt-3 flex items-center gap-2 rounded-xl bg-white/8 px-4 py-4 font-mono text-[16px] text-white focus-within:ring-2 focus-within:ring-[#f2a0b4]">
        <span className="text-[#f2a0b4]" aria-hidden>
          ❯
        </span>
        <span className="sr-only">Pretend command line</span>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          spellCheck={false}
          autoCapitalize="off"
          className="min-w-0 flex-1 bg-transparent caret-[#f2a0b4] outline-none"
        />
      </label>
      <p className={`${small} mt-3 font-mono text-[#c9b8c6]`}>No holding Option required</p>
    </Stage>
  );
}

const FRIENDS = [
  { face: "🤓", asleep: false },
  { face: "😴", asleep: true },
  { face: "😄", asleep: false },
  { face: "😴", asleep: true },
  { face: "🥳", asleep: false },
];

function GroupCall() {
  const [sel, setSel] = useState<number[]>([0, 2]);
  const woke = sel.some((i) => FRIENDS[i].asleep);
  return (
    <Stage bg="#cdebd5" className="gap-4">
      <div className="flex gap-1.5">
        {FRIENDS.map((f, i) => {
          const on = sel.includes(i);
          return (
            <button
              key={i}
              type="button"
              aria-pressed={on}
              aria-label={`Friend ${i + 1}, ${f.asleep ? "napping" : "awake"}`}
              onClick={() => setSel(on ? sel.filter((s) => s !== i) : [...sel, i])}
              className={`${press} grid size-12 place-items-center rounded-full bg-white text-2xl ${
                on ? "ring-3 ring-[#2f7a4d]" : "opacity-60"
              }`}
            >
              {f.face}
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="rounded-full bg-[#1f6239] px-5 py-2.5 text-[15px] font-semibold text-white">
        {sel.length === 0 ? "Pick who to call" : `Calling ${sel.length} of ${FRIENDS.length}`}
      </p>
      <p className={`${small} text-[#1f4a30]`}>{woke ? "Uh oh, you woke someone up" : "Nap time is safe"}</p>
    </Stage>
  );
}

function MotionCues() {
  const [steer, setSteer] = useState(0);
  const dots = (side: "left" | "right") => (
    <span aria-hidden className={`absolute inset-y-4 flex flex-col justify-between ${side === "left" ? "left-4" : "right-4"}`}>
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          className="size-3 rounded-full bg-[#2b2230] transition-transform duration-300 ease-out"
          style={{ transform: `translateX(${-steer * 0.24}px)` }}
        />
      ))}
    </span>
  );
  return (
    <Stage bg="#cfe2f1" className="gap-4">
      <div className={`${sheet} relative h-32 w-full max-w-[250px] overflow-hidden`}>
        {dots("left")}
        {dots("right")}
        <div aria-hidden className="absolute inset-x-14 top-8 space-y-2.5">
          {["w-full", "w-5/6", "w-full", "w-2/3"].map((w, i) => (
            <span key={i} className={`block h-2 rounded-full bg-[#e6e1dc] ${w}`} />
          ))}
        </div>
      </div>
      <label className={`${small} w-full max-w-[250px] text-center`}>
        Steer the car
        <input
          type="range"
          min={-50}
          max={50}
          value={steer}
          onChange={(e) => setSteer(Number(e.target.value))}
          className="mt-1 block h-6 w-full accent-[var(--color-rose-ink)]"
        />
      </label>
    </Stage>
  );
}

function SleepTimer() {
  const [min, setMin] = useState(30);
  return (
    <Stage bg="#cdebd5" className="gap-4">
      <div className="relative size-32">
        <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden>
          <circle cx="50" cy="50" r="43" fill="#fff" stroke="#a9d6b6" strokeWidth="9" />
          <circle
            cx="50"
            cy="50"
            r="43"
            fill="none"
            stroke="#1f6239"
            strokeWidth="9"
            strokeLinecap="round"
            pathLength={60}
            strokeDasharray={`${min} 60`}
            className="transition-[stroke-dasharray] duration-500"
          />
        </svg>
        <p className="absolute inset-0 grid place-content-center text-center">
          <span className="font-display text-3xl font-bold leading-none">{min}</span>
          <span className={small}>minutes</span>
        </p>
      </div>
      <Segments label="Stop the music after" options={[5, 15, 30, 45]} value={min} onChange={setMin} />
    </Stage>
  );
}

function EditInPlace() {
  const [text, setText] = useState("Hi! Thank you so much for your time today. I loved hearing about the team, and I’d be excited to keep talking.");
  const [sent, setSent] = useState(false);
  return (
    <Stage bg="#f9d3df">
      <div className={`${sheet} w-full max-w-[400px] p-4`}>
        <label>
          <span className={`${small} text-[var(--color-muted)]`}>Click in and tweak a line</span>
          <textarea
            value={text}
            rows={4}
            onChange={(e) => {
              setText(e.target.value);
              setSent(false);
            }}
            className="mt-2 block w-full resize-none rounded-xl bg-[#f3f1ee] p-3 text-[16px] leading-relaxed outline-none focus:ring-2 focus:ring-[var(--color-rose-ink)]"
          />
        </label>
        <button
          type="button"
          onClick={() => setSent(true)}
          className={`${press} mt-3 rounded-full bg-[var(--color-rose-ink)] px-5 py-2.5 text-[15px] font-semibold text-white`}
        >
          {sent ? "Sent (pretend)" : "Send it off"}
        </button>
      </div>
    </Stage>
  );
}

const STEPS = [
  { name: "You", note: "Give it a word" },
  { name: "Agent", note: "Decides what to do next" },
  { name: "Ollama", note: "Writes a quote about the word" },
  { name: "final_answer", note: "Its own tool, just to hand back the result" },
];

function AgentLoop() {
  const [step, setStep] = useState(3);
  return (
    <Stage bg="#fbe9a6" className="gap-4">
      <div className="flex w-full max-w-[420px] flex-wrap justify-center gap-2">
        {STEPS.map((s, i) => (
          <button
            key={s.name}
            type="button"
            aria-pressed={i === step}
            onClick={() => setStep(i)}
            className={`${press} rounded-2xl px-4 py-3 text-[15px] font-semibold ${
              i === step ? "bg-[var(--color-rose-ink)] text-white" : "bg-white hover:bg-white/70"
            }`}
          >
            {s.name}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="text-center text-[15px]">
        {STEPS[step].note}
      </p>
    </Stage>
  );
}

function Playlist() {
  const [songs, setSongs] = useState(20);
  const tints = ["#f2a0b4", "#f7c948", "#fff", "#c55f86"];
  return (
    <Stage bg="#1f6239" className="gap-4">
      <div className="grid w-full max-w-[330px] grid-cols-10 gap-1.5" role="img" aria-label={`${songs} songs`}>
        {Array.from({ length: 50 }, (_, i) => (
          <span
            key={i}
            className="aspect-square rounded-md transition-all duration-300"
            style={{
              background: i < songs ? tints[(i * 7 + (i >> 2)) % 4] : "rgba(255,255,255,.12)",
              transitionDelay: `${Math.max(0, i - 20) * 12}ms`,
            }}
          />
        ))}
      </div>
      <div className="rounded-full bg-[#cdebd5]">
        <Segments label="Playlist length" options={[20, 50]} value={songs} onChange={setSongs} format={(n) => `${n} songs`} />
      </div>
    </Stage>
  );
}

function PausedProject() {
  const [quiet, setQuiet] = useState(7);
  const paused = quiet >= 7;
  return (
    <Stage bg="#cdebd5" className="gap-4">
      <p aria-live="polite" className="font-display text-xl font-bold">
        {paused ? "Project paused" : quiet === 0 ? "Awake again!" : `Quiet for ${quiet} ${quiet === 1 ? "day" : "days"}`}
      </p>
      <div className="flex gap-2" aria-hidden>
        {Array.from({ length: 7 }, (_, i) => (
          <span key={i} className={`h-12 w-7 rounded-lg transition-colors ${i < quiet ? "bg-[#1f6239]" : "bg-white"}`} />
        ))}
      </div>
      <button
        type="button"
        onClick={() => setQuiet(paused ? 0 : quiet + 1)}
        className={`${press} rounded-full bg-white px-5 py-2.5 text-[15px] font-semibold`}
      >
        {paused ? "Reactivate it" : "Skip a day"}
      </button>
    </Stage>
  );
}

function VoiceReminder() {
  const [done, setDone] = useState(false);
  return (
    <Stage bg="#cfe2f1" className="gap-4">
      <div className="flex h-16 items-center gap-1.5" aria-hidden>
        {[22, 40, 58, 34, 64, 46, 26, 52, 38, 60, 30, 18].map((h, i) => (
          <span
            key={i}
            className="w-2 rounded-full bg-[var(--color-rose-ink)] transition-[height] duration-500"
            style={{ height: done ? 8 : h }}
          />
        ))}
      </div>
      <p aria-live="polite" className={`${sheet} px-5 py-3 text-[15px] font-semibold`}>
        {done ? "Reminder is on the calendar" : "“Remind me about this tomorrow”"}
      </p>
      <button
        type="button"
        onClick={() => setDone(!done)}
        className={`${press} rounded-full bg-[var(--color-rose-ink)] px-5 py-2.5 text-[15px] font-semibold text-white`}
      >
        {done ? "Ask again" : "Ask it"}
      </button>
    </Stage>
  );
}

const AGENT_TOOLS = [
  {
    name: "Hugging Face",
    job: "find it",
    body: "A home for open models and datasets, plus libraries like smolagents for building agents with them.",
  },
  {
    name: "Ollama",
    job: "run it",
    body: "Downloads a model and runs it right on your own laptop, for free.",
  },
  {
    name: "LangGraph",
    job: "map it",
    body: "Lays out an agent's steps like a flowchart, so you decide what happens next and when it loops back.",
  },
];

/** Three names that get mixed up: tap one to see which job it does. */
function WhoDoesWhat() {
  const [active, setActive] = useState(0);
  return (
    <Stage bg="#cfe2f1">
      <div className={`${sheet} w-full max-w-[400px] p-4 sm:p-5`}>
        <p className="font-display text-lg font-bold">Who does what?</p>
        <div role="group" aria-label="Pick a tool" className="mt-3 space-y-1.5">
          {AGENT_TOOLS.map((tool, i) => (
            <button
              key={tool.name}
              type="button"
              aria-pressed={i === active}
              onClick={() => setActive(i)}
              className={`${press} flex w-full items-baseline justify-between rounded-xl px-4 py-2.5 text-left text-[16px] font-bold ${
                i === active ? "bg-[var(--color-rose-ink)] text-white" : "bg-[#f3f1ee] hover:bg-[#ebe7e2]"
              }`}
            >
              {tool.name}
              <span className="text-[14px] font-semibold">{tool.job}</span>
            </button>
          ))}
        </div>
        {/* They share one grid cell, so the card never changes height. */}
        <div aria-live="polite" className="mt-4 grid">
          {AGENT_TOOLS.map((tool, i) => (
            <p
              key={tool.name}
              className={`col-start-1 row-start-1 text-[15px] leading-relaxed transition-[opacity,visibility] duration-200 ${
                i === active ? "" : "invisible opacity-0"
              }`}
            >
              {tool.body}
            </p>
          ))}
        </div>
      </div>
    </Stage>
  );
}

export const demos = {
  emoji: EmojiPicker,
  attachment: Attachment,
  pinRole: PinRole,
  scheduled: ScheduledTask,
  present: PresentTag,
  terminal: Terminal,
  groupCall: GroupCall,
  motionCues: MotionCues,
  sleepTimer: SleepTimer,
  editInPlace: EditInPlace,
  agent: AgentLoop,
  playlist: Playlist,
  paused: PausedProject,
  voice: VoiceReminder,
  whoDoesWhat: WhoDoesWhat,
};

export type DemoId = keyof typeof demos;
