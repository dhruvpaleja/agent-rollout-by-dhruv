import { useEffect, useMemo, useState } from "react";
import { CUSTOMER, TEAMS, TOOLS, CAUTION, buildPlan } from "./plan.js";

function Strip() {
  return (
    <div className="bg-ink text-white/85 text-[13px] px-5 py-2 text-center">
      A concept demo by Dhruv Paleja for the Forward Deployed Engineer role at Kortix. Not a Kortix site or product. {CUSTOMER} is made up, and the file layout is my own sketch.
    </div>
  );
}

function Choice({ active, onClick, children, kind = "radio" }) {
  return (
    <button role={kind} aria-checked={active} onClick={onClick}
      className={`text-left px-3.5 py-2 rounded-md border text-[15px] transition-colors ${active ? "bg-signal border-ink text-ink font-semibold" : "bg-white border-line hover:border-ink"}`}>
      {children}
    </button>
  );
}

function Tree({ files, open, setOpen }) {
  const groups = {};
  Object.keys(files).forEach((p) => { const [dir, name] = p.split("/"); (groups[dir] ||= []).push({ p, name }); });
  return (
    <nav aria-label="Workspace files" className="font-mono text-[13.5px] leading-7">
      <div className="text-mute">larkspur-workspace/</div>
      {Object.entries(groups).map(([dir, items]) => (
        <div key={dir} className="pl-3">
          <div className="text-mute">{dir}/</div>
          {items.map(({ p, name }) => (
            <button key={p} onClick={() => setOpen(p)}
              className={`block w-full text-left pl-3 pr-2 rounded ${open === p ? "bg-ink text-white" : "hover:bg-line/60"}`}>
              {name}
            </button>
          ))}
        </div>
      ))}
    </nav>
  );
}

function Planner() {
  const [tk, setTk] = useState("support");
  const [tools, setTools] = useState(["zendesk", "slack"]);
  const [ck, setCk] = useState("external");
  const plan = useMemo(() => buildPlan(tk, tools, ck), [tk, tools, ck]);
  const first = `agents/${plan.team.agent}.md`;
  const [open, setOpen] = useState(first);
  useEffect(() => setOpen(first), [first]);
  const toggle = (k) => setTools((t) => (t.includes(k) ? t.filter((x) => x !== k) : [...t, k]));

  return (
    <section className="max-w-[1180px] mx-auto px-5 md:px-8 pt-10 md:pt-16 pb-16">
      <h1 className="font-display text-[44px] md:text-[76px] leading-[0.95] font-bold tracking-[-0.02em] max-w-[14ch]">
        Two weeks to an agent team that works.
      </h1>
      <p className="mt-5 text-lg text-mute max-w-[60ch]">
        How I'd roll out agents at a customer as a forward-deployed engineer. Pick the team, the apps they use and how careful they want to be. The workspace files, the rules and the day-by-day plan change as you pick.
      </p>

      <div className="mt-10 grid lg:grid-cols-[300px_1fr] gap-8">
        <div className="space-y-7">
          <fieldset>
            <legend className="text-sm text-mute mb-2">Which team at {CUSTOMER}</legend>
            <div className="grid grid-cols-2 gap-2">
              {TEAMS.map((t) => <Choice key={t.k} active={tk === t.k} onClick={() => { setTk(t.k); setTools(t.wants.slice(0, 2)); }}>{t.label}</Choice>)}
            </div>
          </fieldset>
          <fieldset>
            <legend className="text-sm text-mute mb-2">Apps they already use</legend>
            <div className="grid grid-cols-2 gap-2">
              {TOOLS.map((t) => <Choice key={t.k} kind="checkbox" active={tools.includes(t.k)} onClick={() => toggle(t.k)}>{t.label}</Choice>)}
            </div>
          </fieldset>
          <fieldset>
            <legend className="text-sm text-mute mb-2">How careful in week one</legend>
            <div className="grid gap-2">
              {CAUTION.map((c) => <Choice key={c.k} active={ck === c.k} onClick={() => setCk(c.k)}>{c.label}</Choice>)}
            </div>
            <p className="mt-2 text-sm text-mute">{CAUTION.find((c) => c.k === ck).note}</p>
          </fieldset>
        </div>

        <div className="min-w-0">
          <div className="rounded-lg border border-ink bg-white">
            <div className="px-5 py-4 border-b border-line">
              <div className="text-sm text-mute">The problem, in the team's words</div>
              <p className="mt-1 text-xl font-semibold">"{plan.team.pain}"</p>
            </div>
            <div className="grid md:grid-cols-[230px_1fr]">
              <div className="p-4 border-b md:border-b-0 md:border-r border-line bg-paper">
                <Tree files={plan.files} open={open} setOpen={setOpen} />
              </div>
              <pre className="p-5 font-mono text-[13.5px] leading-6 whitespace-pre-wrap break-words min-h-[260px]" aria-live="polite">{plan.files[open] || plan.files[first]}</pre>
            </div>
          </div>

          <div className="mt-6 grid md:grid-cols-2 gap-6">
            <div>
              <h2 className="font-display text-2xl font-bold">Rules for each action</h2>
              <ul className="mt-3 divide-y divide-line border-y border-line">
                {plan.rules.length === 0 && <li className="py-2.5 text-mute">Pick an app to see what the agent may do with it.</li>}
                {plan.rules.map((r) => (
                  <li key={r.tool + r.act} className="py-2 flex justify-between gap-3 text-[15px]">
                    <span>{r.tool}: {r.act}</span>
                    <span className={`font-mono text-[13px] px-2 rounded ${r.mode === "ask" ? "bg-signal text-ink" : "bg-line/70"}`}>{r.mode}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold">Before go-live</h2>
              <ul className="mt-3 space-y-2.5">
                {plan.checks.map((c) => (
                  <li key={c.t} className="flex gap-3 text-[15px]">
                    <span aria-hidden="true" className={`mt-1 h-3.5 w-3.5 shrink-0 rounded-sm ${c.ok ? "bg-go" : "bg-stop"}`} />
                    <span><span className="sr-only">{c.ok ? "Done: " : "To fix: "}</span>{c.t}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-14">
        <h2 className="font-display text-3xl md:text-4xl font-bold">The two weeks</h2>
        <ol className="mt-6 grid md:grid-cols-7 gap-px bg-line border border-line rounded-lg overflow-hidden">
          {plan.days.map((d) => (
            <li key={d.d} className="bg-white p-4">
              <div className="font-mono text-[12.5px] text-mute">{d.d}</div>
              <div className="mt-1 font-semibold leading-snug">{d.t}</div>
              <p className="mt-2 text-[14px] text-mute leading-snug">{d.s}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Me() {
  return (
    <section id="me" className="bg-ink text-white">
      <div className="max-w-[1180px] mx-auto px-5 md:px-8 py-16 md:py-20 grid md:grid-cols-[1.3fr_1fr] gap-10">
        <div>
          <h2 className="font-display text-[34px] md:text-[46px] font-bold leading-[1]">I'm Dhruv. I've been the person in the room who makes it work.</h2>
          <p className="mt-5 text-lg text-white/75 max-w-[58ch]">
            I co-founded Soul Yatri and built it end to end: a NestJS API, Postgres, Redis and BullMQ queues, Razorpay and Stripe payments, and an AI calling agent. 5,000 astrologers use it.
            I also ran communications at Go Shoonya for almost four years and did 600+ interviews, so sitting with a team and writing down how they really work is familiar ground. I'm in Mumbai, remote, any hours, and can join immediately.
          </p>
          <p className="mt-4 text-lg">I've applied for the FDE role on your careers page.</p>
        </div>
        <div className="flex flex-col gap-3 text-lg md:pt-3">
          <a className="underline underline-offset-4 hover:text-signal" href="https://dhruvpaleja.vercel.app">dhruvpaleja.vercel.app</a>
          <a className="underline underline-offset-4 hover:text-signal" href="https://github.com/dhruvpaleja">github.com/dhruvpaleja</a>
          <a className="underline underline-offset-4 hover:text-signal" href="https://linkedin.com/in/dhruvpaleja">linkedin.com/in/dhruvpaleja</a>
          <a className="underline underline-offset-4 hover:text-signal" href="https://x.com/dhruvpaleja_19">x.com/dhruvpaleja_19</a>
        </div>
      </div>
    </section>
  );
}

export default function App() {
  return (
    <>
      <Strip />
      <nav className="max-w-[1180px] mx-auto px-5 md:px-8 py-5 flex justify-between items-center">
        <span className="font-display font-bold text-lg">Agent rollout, a demo</span>
        <a href="#me" className="text-mute hover:text-ink">Who built it</a>
      </nav>
      <main><Planner /><Me /></main>
      <footer className="max-w-[1180px] mx-auto px-5 md:px-8 py-10 text-sm text-mute">
        Built by Dhruv Paleja as a job application. Not affiliated with or endorsed by Kortix. {CUSTOMER} and its teams are made up; the files show how I'd lay out a workspace, not Kortix's actual format.
      </footer>
    </>
  );
}
