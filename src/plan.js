// A forward-deployed engineer's rollout plan for a made-up customer.
// The file layout is my own sketch of "company as code", not Kortix's real schema.

export const CUSTOMER = "Larkspur Freight"; // made up

export const TEAMS = [
  {
    k: "support", label: "Support", people: 6,
    pain: "Tickets pile up overnight, and the same twelve questions take most of the day.",
    agent: "support-triage", skills: ["triage-ticket", "draft-reply", "escalate-to-human"],
    goal: "Every new ticket is tagged, has a draft reply, and the urgent ones reach a person within minutes.",
    trigger: { kind: "event", text: "new ticket in the helpdesk" },
    wants: ["zendesk", "slack", "notion"],
  },
  {
    k: "sales", label: "Sales", people: 4,
    pain: "Reps spend their mornings researching accounts and writing the same follow-ups.",
    agent: "account-research", skills: ["research-account", "write-follow-up", "update-crm"],
    goal: "Every booked meeting has a one-page brief an hour before it, and every call gets a follow-up draft.",
    trigger: { kind: "schedule", text: "every weekday at 08:00, for that day's meetings" },
    wants: ["hubspot", "gmail", "slack"],
  },
  {
    k: "finance", label: "Finance", people: 3,
    pain: "Month-end means matching payouts to invoices by hand in a spreadsheet.",
    agent: "reconcile", skills: ["match-payouts", "flag-mismatch", "month-end-summary"],
    goal: "Payouts are matched to invoices daily, and only real mismatches reach a person.",
    trigger: { kind: "schedule", text: "every day at 06:00" },
    wants: ["stripe", "sheets", "gmail"],
  },
  {
    k: "ops", label: "Operations", people: 8,
    pain: "Shipment exceptions arrive by email and get lost between three inboxes.",
    agent: "exceptions-desk", skills: ["read-exception-email", "open-issue", "notify-owner"],
    goal: "Every exception email becomes a tracked issue with an owner, the same hour it arrives.",
    trigger: { kind: "webhook", text: "new mail in the exceptions inbox" },
    wants: ["gmail", "linear", "slack"],
  },
];

export const TOOLS = [
  { k: "gmail", label: "Gmail", acts: ["read mail", "send mail"], external: ["send mail"] },
  { k: "slack", label: "Slack", acts: ["read channel", "post message"], external: [] },
  { k: "hubspot", label: "HubSpot", acts: ["read records", "update records"], external: [] },
  { k: "zendesk", label: "Zendesk", acts: ["read tickets", "reply to customer"], external: ["reply to customer"] },
  { k: "stripe", label: "Stripe", acts: ["read payouts", "issue refund"], external: ["issue refund"] },
  { k: "notion", label: "Notion", acts: ["read pages", "edit pages"], external: [] },
  { k: "linear", label: "Linear", acts: ["read issues", "create issue"], external: [] },
  { k: "sheets", label: "Google Sheets", acts: ["read sheet", "write sheet"], external: [] },
];

export const CAUTION = [
  { k: "fast", label: "Move fast", note: "Agents act on their own; a person reviews a daily digest." },
  { k: "external", label: "Ask before anything leaves the company", note: "Anything a customer or vendor would see waits for a person." },
  { k: "all", label: "Ask before every write", note: "Agents only read and draft until the team trusts them." },
];

function rule(tool, act, caution) {
  if (caution === "all") return act.startsWith("read") ? "allow" : "ask";
  if (caution === "external") return tool.external.includes(act) ? "ask" : "allow";
  return "allow";
}

export function buildPlan(teamKey, toolKeys, cautionKey) {
  const team = TEAMS.find((t) => t.k === teamKey);
  const tools = TOOLS.filter((t) => toolKeys.includes(t.k));
  const missing = team.wants.filter((w) => !toolKeys.includes(w)).map((w) => TOOLS.find((t) => t.k === w).label);
  const rules = tools.flatMap((t) => t.acts.map((a) => ({ tool: t.label, act: a, mode: rule(t, a, cautionKey) })));
  const asks = rules.filter((r) => r.mode === "ask");

  const files = {};
  files[`agents/${team.agent}.md`] = [
    `# ${team.agent}`,
    ``,
    `Works for the ${team.label.toLowerCase()} team at ${CUSTOMER} (${team.people} people).`,
    ``,
    `Goal: ${team.goal}`,
    ``,
    `Skills: ${team.skills.join(", ")}`,
    `Connectors: ${tools.length ? tools.map((t) => t.label).join(", ") : "none yet"}`,
    `Starts on: ${team.trigger.kind}, ${team.trigger.text}`,
    ``,
    `When unsure, ask in #${team.k}-agents and wait.`,
  ].join("\n");
  for (const s of team.skills) {
    files[`skills/${s}.md`] = [
      `# ${s}`,
      ``,
      `1. Read the input and say in one line what it is.`,
      `2. Check memory for how this team handled the same case before.`,
      `3. Do the work with the connectors listed in the agent file.`,
      `4. If the result needs a person, post it to #${team.k}-agents with a one-line reason.`,
      ``,
      `Written with the ${team.label.toLowerCase()} lead on day 2. Changes go through review.`,
    ].join("\n");
  }
  files["connectors/rules.md"] = rules.length
    ? ["# What agents may do", "", ...rules.map((r) => `- ${r.tool}: ${r.act} = ${r.mode}`)].join("\n")
    : "# What agents may do\n\nNo apps connected yet.";
  files[`triggers/${team.agent}.md`] = `# When ${team.agent} starts\n\n${team.trigger.kind}: ${team.trigger.text}`;
  files["memory/README.md"] = `# Memory\n\nAgents write what they learn about ${CUSTOMER} here.\nEvery change is a change request a person merges.`;

  const days = [
    { d: "Day 1", t: "Sit with the team", s: `Shadow two ${team.label.toLowerCase()} people for a morning. Write down the exact steps behind "${team.pain}"` },
    { d: "Day 2", t: "Write the skills with them", s: `Turn what I saw into ${team.skills.length} skill files the team lead reads and signs off.` },
    { d: "Day 3", t: "Connect the apps", s: tools.length ? `Install ${tools.map((t) => t.label).join(", ")}. Set ${asks.length} action${asks.length === 1 ? "" : "s"} to ask first.` : "No apps picked yet. Pick the tools the team uses." },
    { d: "Day 4", t: "Shadow mode", s: `The agent runs on real ${team.k === "finance" ? "payouts" : "work"} but only drafts. I compare its drafts with what people actually did.` },
    { d: "Day 5", t: "Fix what it got wrong", s: "Every miss becomes a line in a skill or a memory note, merged through review." },
    { d: "Week 2", t: "Turn on the trigger", s: `${team.trigger.kind[0].toUpperCase() + team.trigger.kind.slice(1)}: ${team.trigger.text}. A person still approves anything set to ask.` },
    { d: "Day 10", t: "Hand over", s: "A one-page runbook, a channel the team owns, and a list of the next three workflows they asked for." },
  ];

  const checks = [
    { ok: tools.length > 0, t: "At least one app connected" },
    { ok: missing.length === 0, t: missing.length ? `Still missing: ${missing.join(", ")}` : "Every app this team needs is connected" },
    { ok: cautionKey !== "fast" || !tools.some((t) => t.external.length), t: cautionKey === "fast" && tools.some((t) => t.external.length) ? "Customer-facing actions run without a person. Fine later, risky in week one." : "Nothing customer-facing runs without a person" },
    { ok: true, t: "Agent changes to skills or memory wait for review" },
  ];

  return { team, tools, rules, asks, files, days, checks };
}
