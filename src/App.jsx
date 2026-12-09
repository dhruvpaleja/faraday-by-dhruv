import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Lenis from "lenis";

const SRC_LEN = 93.2;
const CUT_LEN = 53.9;

// Each kept piece: where it sits in the re-cut, where it came from, her words, and why.
const EDL = [
  { at: 0, from: 86.95, to: 92.95, line: "What are you guys paying, the endless prompting or the email that you noticed too late?", why: "This question was the last six seconds. It goes first now, so the opening frame already asks the viewer something." },
  { at: 6.0, from: 19.4, to: 30.35, line: "One was a founder who tried organizing his inbox using Claude… but that required him to constantly prompt.", why: "The story starts here. The greeting and the lunch line before it are gone." },
  { at: 16.95, from: 31.25, to: 35.95, line: "Be in the middle of the whole loop. And of course, he did not have time for it.", why: "A jump cut over “and you know” keeps the pace without changing what she says." },
  { at: 21.65, from: 36.7, to: 41.35, line: "And there was another one who used Faraday, loved it, but…", why: "Second founder, and the card at the top changes with her so the two stories are easy to tell apart." },
  { at: 26.3, from: 42.05, to: 49.5, line: "Missed subscribing to it and went back to his original inbox. And within few days or a week…", why: "“You know, just sort of” comes out. The sentence still reads as one thought." },
  { at: 33.75, from: 49.5, to: 53.85, line: "He realized he missed two important emails.", why: "The turn of the story, so this is the only shot with a punch-in. One zoom lands harder than five." },
  { at: 38.1, from: 53.85, to: 58.95, line: "That's when both of them came back and took the lifetime subscription of Faraday.", why: "The payoff stays whole." },
  { at: 43.2, from: 63.35, to: 71.4, line: "They needed a product that does the work quietly in the background, without them being in the middle of the whole process.", why: "Her own line becomes the closing card, then the end card gives the URL." },
];
const END = { at: 51.25, len: 2.65 };
const DROPPED = [
  { from: 0, to: 11.1, line: "Hi. So, this is for the busy founders and leaders who keep trying the next productivity tool…" },
  { from: 11.1, to: 19.4, line: "So, I just got back from lunch and I was just sort of thinking about the two customer feedbacks…" },
  { from: 72.2, to: 86.9, line: "As a founder, that really made me happy that the product is delivering to its customer as intended…" },
];

const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

function Sparkle({ className, size = 22 }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0z" fill="currentColor" />
    </svg>
  );
}

function Counter() {
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? 54 : 93);
  useEffect(() => {
    if (reduce) return;
    let raf;
    const t0 = performance.now() + 450;
    const step = (t) => {
      const p = Math.min(1, Math.max(0, (t - t0) / 1700));
      const e = 1 - Math.pow(1 - p, 3);
      setN(Math.round(93 - 39 * e));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [reduce]);
  return <span className="inline-block min-w-[2ch] tabular-nums">{n}</span>;
}

function Player({ mode, setMode, cutRef, origRef, t, playing, setPlaying, muted, setMuted }) {
  const active = mode === "cut" ? cutRef : origRef;
  const toggle = () => {
    const v = active.current;
    if (!v) return;
    if (v.paused) { v.play(); } else { v.pause(); }
  };
  const swap = (m) => {
    if (m === mode) return;
    const from = m === "cut" ? origRef.current : cutRef.current;
    const to = m === "cut" ? cutRef.current : origRef.current;
    from?.pause();
    setMode(m);
    if (to) { to.currentTime = 0; to.muted = muted; to.play().catch(() => {}); }
  };
  const len = mode === "cut" ? CUT_LEN : SRC_LEN;
  return (
    <div className="w-full">
      <div role="group" aria-label="Which version" className="mb-3 grid grid-cols-2 rounded-[12px] bg-mist p-1 text-[14px] font-medium">
        {[["cut", "Re-cut", "0:54"], ["orig", "Original", "1:33"]].map(([k, label, d]) => (
          <button key={k} onClick={() => swap(k)} aria-pressed={mode === k}
            className={`flex items-center justify-center gap-2 rounded-[9px] px-3 py-2 transition-colors ${mode === k ? "bg-paper text-ink shadow-[0_1px_2px_rgba(4,4,4,.08)]" : "text-dim hover:text-ink"}`}>
            {label}<span className="tabular-nums text-dim">{d}</span>
          </button>
        ))}
      </div>
      <div className="relative overflow-hidden rounded-[18px] bg-ink" style={{ aspectRatio: "9 / 16" }}>
        <video ref={cutRef} src="./v/recut.mp4" poster="./v/recut.jpg" playsInline muted loop preload="auto"
          className={`absolute inset-0 h-full w-full object-cover ${mode === "cut" ? "" : "invisible"}`} />
        <video ref={origRef} src="./v/original.mp4" poster="./v/original.jpg" playsInline muted loop preload="none"
          className={`absolute inset-0 h-full w-full object-cover ${mode === "orig" ? "" : "invisible"}`} />
        <button onClick={toggle} className="absolute inset-0" aria-label={playing ? "Pause" : "Play"} />
      </div>
      <div className="mt-3 flex items-center gap-3 text-[13px] text-dim">
        <button onClick={toggle} className="rounded-[8px] border border-line px-3 py-1.5 font-medium text-ink hover:bg-mist">{playing ? "Pause" : "Play"}</button>
        <button onClick={() => { const v = active.current; const m = !muted; setMuted(m); if (v) v.muted = m; }}
          className="rounded-[8px] border border-line px-3 py-1.5 font-medium text-ink hover:bg-mist">{muted ? "Sound on" : "Mute"}</button>
        <div className="h-[3px] flex-1 overflow-hidden rounded bg-line" aria-hidden="true">
          <div className="h-full bg-blue" style={{ width: `${Math.min(100, (t / len) * 100)}%` }} />
        </div>
        <span className="tabular-nums">{mmss(t)} / {mmss(len)}</span>
      </div>
    </div>
  );
}

function Hero(props) {
  return (
    <section className="relative overflow-hidden">
      <Sparkle className="absolute left-[6%] top-[18%] text-[#eceef2]" size={30} />
      <Sparkle className="absolute left-[42%] top-[8%] text-[#eceef2]" size={18} />
      <Sparkle className="absolute right-[4%] top-[62%] text-[#eceef2]" size={34} />
      <Sparkle className="absolute left-[18%] bottom-[10%] text-[#eceef2]" size={22} />
      <div className="relative mx-auto grid max-w-[1180px] items-center gap-10 px-5 pb-16 pt-8 md:grid-cols-[1.25fr_1fr] md:gap-16 md:px-8 md:pb-24 md:pt-14">
        <div>
          <h1 className="text-[46px] font-extrabold leading-[0.98] tracking-[-0.045em] md:text-[84px]">
            Your Short,
            <span className="block font-serif text-[54px] font-normal italic leading-[1] tracking-[-0.01em] md:text-[98px]">
              cut to <Counter /> seconds.
            </span>
          </h1>
          <p className="mt-7 max-w-[52ch] text-[17px] leading-relaxed text-[#2a2b30] md:text-[19px]">
            A re-cut of “You are using AI incorrectly for email” from Faraday's YouTube. Same footage, same words, nothing added to what she says. It opens on her question and keeps both founder stories.
          </p>
          <p className="mt-4 max-w-[52ch] text-[15px] leading-relaxed text-dim">
            Switch between the two versions with the toggle, or jump to any cut in the edit list below.
          </p>
        </div>
        <div className="mx-auto w-full max-w-[340px] md:max-w-[360px]">
          <Player {...props} />
        </div>
      </div>
    </section>
  );
}

function Bar({ label, len, children }) {
  return (
    <div>
      <div className="mb-2 flex justify-between text-[13px] text-dim"><span>{label}</span><span className="tabular-nums">{mmss(len)}</span></div>
      <div className="relative h-10 rounded-[8px]" style={{ width: `${(len / SRC_LEN) * 100}%` }}>{children}</div>
    </div>
  );
}

function EditList({ t, mode, jump }) {
  const cur = mode === "cut" ? EDL.findIndex((e, i) => t >= e.at && t < (EDL[i + 1]?.at ?? END.at)) : -1;
  return (
    <section id="edits" className="border-t border-line bg-mist" data-i>
      <div className="mx-auto max-w-[1180px] px-5 py-20 md:px-8 md:py-28">
        <h2 className="text-[34px] font-extrabold leading-[1.05] tracking-[-0.04em] md:text-[48px]">
          The edit list, <span className="font-serif font-normal italic tracking-normal">cut by cut</span>
        </h2>
        <p className="mt-4 max-w-[60ch] text-[16px] leading-relaxed text-dim">
          The top bar is the original. Blue pieces were kept, striped ones were dropped. The bar under it is the re-cut, in its new order. Click a piece or a row to play it.
        </p>

        <div className="mt-10 space-y-6">
          <Bar label="Original" len={SRC_LEN}>
            <div className="cutbar absolute inset-0 rounded-[8px]" />
            {EDL.map((e, i) => (
              <button key={i} onClick={() => jump(i)} aria-label={`Play cut ${i + 1}`}
                className={`absolute top-0 h-full rounded-[4px] text-[11px] font-semibold text-paper transition-colors ${cur === i ? "bg-ink" : "bg-blue hover:bg-ink"}`}
                style={{ left: `${(e.from / SRC_LEN) * 100}%`, width: `calc(${((e.to - e.from) / SRC_LEN) * 100}% - 2px)` }}>{i + 1}</button>
            ))}
          </Bar>
          <Bar label="Re-cut" len={CUT_LEN}>
            {EDL.map((e, i) => {
              const len = (EDL[i + 1]?.at ?? END.at) - e.at;
              return (
                <button key={i} onClick={() => jump(i)} aria-label={`Play cut ${i + 1}`}
                  className={`absolute top-0 h-full rounded-[4px] text-[11px] font-semibold text-paper transition-colors ${cur === i ? "bg-ink" : "bg-blue hover:bg-ink"}`}
                  style={{ left: `${(e.at / CUT_LEN) * 100}%`, width: `calc(${(len / CUT_LEN) * 100}% - 2px)` }}>{i + 1}</button>
              );
            })}
            <div className="absolute top-0 flex h-full items-center justify-center rounded-[4px] border border-line bg-paper text-[10px] text-dim"
              style={{ left: `${(END.at / CUT_LEN) * 100}%`, width: `${(END.len / CUT_LEN) * 100}%` }} title="End card">end</div>
          </Bar>
        </div>

        <ol className="mt-14 divide-y divide-line border-y border-line">
          {EDL.map((e, i) => (
            <li key={i}>
              <button onClick={() => jump(i)}
                className={`grid w-full grid-cols-[2.2rem_1fr] gap-x-4 gap-y-2 px-1 py-6 text-left transition-colors md:grid-cols-[2.2rem_7.5rem_1.3fr_1fr] md:gap-x-8 ${cur === i ? "bg-paper" : "hover:bg-paper/70"}`}>
                <span className={`text-[15px] font-extrabold tabular-nums ${cur === i ? "text-blue" : ""}`}>{i + 1}</span>
                <span className="text-[13px] leading-6 text-dim tabular-nums">
                  {mmss(e.at)} now<span className="md:block"><span className="md:hidden"> · </span>was {mmss(e.from)}</span>
                </span>
                <span className="col-start-2 font-serif text-[21px] italic leading-snug md:col-start-auto md:text-[23px]">“{e.line}”</span>
                <span className="col-start-2 text-[15px] leading-relaxed text-[#3a3b41] md:col-start-auto">{e.why}</span>
              </button>
            </li>
          ))}
        </ol>

        <div className="mt-14 grid gap-8 md:grid-cols-[1fr_2fr]">
          <h3 className="text-[22px] font-extrabold tracking-[-0.03em]">What came out</h3>
          <ul className="space-y-4">
            {DROPPED.map((d, i) => (
              <li key={i} className="text-[16px] leading-relaxed text-dim">
                <span className="mr-3 tabular-nums text-[13px]">{mmss(d.from)}–{mmss(d.to)}</span>
                <span className="font-serif text-[19px] italic text-[#55575e] line-through decoration-[#c4c6cd]">{d.line}</span>
              </li>
            ))}
            <li className="text-[15px] leading-relaxed text-[#3a3b41]">Nothing in these lines is wrong. The question at the top already tells busy founders this is for them, so the greeting can go, and the last thought is the same point as the closing card.</li>
          </ul>
        </div>
      </div>
    </section>
  );
}

function Me() {
  return (
    <section id="me" className="border-t border-line">
      <div className="mx-auto grid max-w-[1180px] gap-10 px-5 py-20 md:grid-cols-[1fr_1.4fr] md:px-8 md:py-28">
        <h2 className="text-[34px] font-extrabold leading-[1.05] tracking-[-0.04em] md:text-[48px]">
          Who <span className="font-serif font-normal italic tracking-normal">made this</span>
        </h2>
        <div className="text-[17px] leading-relaxed">
          <p>
            I'm Dhruv Paleja, 20, from Mumbai, studying B.Tech in AI at NMIMS. I've edited video for two years in Premiere, CapCut, DaVinci and Edits, and I make AI UGC with Google Flow. I also build with React and Next.js, and our astrology app at Soul Yatri is used by 5,000 astrologers.
          </p>
          <p className="mt-4">
            I saw the Growth & Marketing internship on Internshala and applied on 9 December. The role talks about founder-led content as a way to grow, and your Shorts already have the founder talking. They mostly need tighter openings, so I cut one to show what I mean.
          </p>
          <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[15px]">
            <a className="underline decoration-line underline-offset-4 hover:decoration-ink" href="https://yatrimedia.com">yatrimedia.com</a>
            <a className="underline decoration-line underline-offset-4 hover:decoration-ink" href="https://www.linkedin.com/in/dhruvpaleja">LinkedIn</a>
            <a className="underline decoration-line underline-offset-4 hover:decoration-ink" href="https://dhruvpaleja.vercel.app">dhruvpaleja.vercel.app</a>
            <a className="underline decoration-line underline-offset-4 hover:decoration-ink" href="mailto:dhruvpaleja19@gmail.com">dhruvpaleja19@gmail.com</a>
          </p>
        </div>
      </div>
    </section>
  );
}

export default function App() {
  const cutRef = useRef(null);
  const origRef = useRef(null);
  const [mode, setMode] = useState("cut");
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis();
    let id;
    const raf = (x) => { lenis.raf(x); id = requestAnimationFrame(raf); };
    id = requestAnimationFrame(raf);
    return () => { cancelAnimationFrame(id); lenis.destroy(); };
  }, []);

  useEffect(() => {
    const v = (mode === "cut" ? cutRef : origRef).current;
    if (!v) return;
    const tick = () => setT(v.currentTime);
    const on = () => setPlaying(true);
    const off = () => setPlaying(false);
    v.addEventListener("timeupdate", tick); v.addEventListener("play", on); v.addEventListener("pause", off);
    setPlaying(!v.paused);
    return () => { v.removeEventListener("timeupdate", tick); v.removeEventListener("play", on); v.removeEventListener("pause", off); };
  }, [mode]);

  useEffect(() => {
    const v = cutRef.current;
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    v.play().catch(() => {});
  }, []);

  const jump = (i) => {
    origRef.current?.pause();
    setMode("cut");
    const v = cutRef.current;
    if (!v) return;
    v.currentTime = EDL[i].at + 0.02;
    v.muted = muted;
    v.play().catch(() => {});
  };

  return (
    <>
      <div className="bg-ink px-5 py-2 text-center text-[13px] text-[#c4c6cd]">
        Unofficial concept by Dhruv Paleja. Not Faraday's site, and not affiliated with Faraday or Hyprofound Technologies.
      </div>
      <header className="mx-auto flex max-w-[1180px] items-center justify-between gap-4 px-5 py-5 md:px-8">
        <p className="text-[15px] font-extrabold tracking-[-0.02em] md:text-[17px]">A Faraday Short, <span className="font-serif font-normal italic tracking-normal">re-cut</span></p>
        <a href="#me" className="shrink-0 whitespace-nowrap rounded-[10px] bg-blue px-4 py-2 text-[14px] font-semibold text-paper hover:bg-[#0c6fd4]">Who made this</a>
      </header>
      <main>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
          <Hero mode={mode} setMode={setMode} cutRef={cutRef} origRef={origRef} t={t} playing={playing} setPlaying={setPlaying} muted={muted} setMuted={setMuted} />
        </motion.div>
        <EditList t={t} mode={mode} jump={jump} />
        <Me />
      </main>
      <footer className="border-t border-line bg-mist px-5 py-8 text-center text-[13px] leading-relaxed text-dim md:px-8">
        A concept made by Dhruv Paleja to apply for a role. Faraday is a trademark of its owner. Both videos use footage from Faraday's public YouTube Short; the re-cut was made for this page and hasn't been posted anywhere.
      </footer>
    </>
  );
}
