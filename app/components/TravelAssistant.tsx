"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { assistantStreamType, responseLines, type AssistantEvent, type ChatTurn, type TripContext, type Shortlist } from "../assistant-protocol";
import { useFavorites } from "./useFavorites";
import { planError, saveVisitPlan, useSavedPlans, type PlanDetails } from "../saved-plans";
import { destinations, getCountry } from "../data";
import { BrandLogo } from "./BrandLogo";
import { ThemeSwitch } from "./ThemeSwitch";
import { TrashIcon } from "./TrashIcon";
import { DeleteDialog } from "./DeleteDialog";
import "./TravelAssistant.css";

import { activateChat, chatTitle, deleteChat, listChats, restoreChat, saveChat, type Conversation, type Message } from "./guide-history";

function normalizeName(text: string) {
  return " " + text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
    .replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim() + " ";
}

const catalogueNames = destinations.map(place => ({
  place,
  names: [...new Set([place.name, place.id, ...place.name.split(" & "),
    place.id === "amazon-manaus" ? "Manaus" : place.name].map(normalizeName))],
}));

function Recommendations({ answer, question, shortlist, messageId, destinationId, favorites, toggleFavorite, onPlan, onBack, create, busy }: {
  messageId: number;
  shortlist?: Shortlist;
  answer: string;
  question?: Message;
  destinationId?: string;
  favorites: string[];
  toggleFavorite: (id: string) => void;
  onPlan?: (days?: number) => void;
  onBack: () => void;
  create: (id: string, name: string) => void;
  busy: boolean;
}) {
  const strip = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ previous: false, next: false });
  const matches = useMemo(() => {
    if (shortlist) return shortlist.picks.flatMap(pick => destinations.filter(place => place.id === pick.id));
    const text = normalizeName(answer);
    const found = catalogueNames.flatMap(({ place, names }) => {
      const index = Math.min(...names.map(name => text.indexOf(name)).filter(i => i >= 0));
      return Number.isFinite(index) ? [{ place, index }] : [];
    }).sort((a, b) => a.index - b.index);
    if (found.length) return found.slice(0, 5).map(item => item.place);
    return destinations.filter(place => place.id === (destinationId ?? question?.contextId));
  }, [answer, destinationId, question?.contextId, shortlist]);
  useEffect(() => {
    const row = strip.current;
    if (!row || matches.length < 2) return;
    const update = () => {
      const previous = row.scrollLeft > 2;
      const next = row.scrollWidth - row.clientWidth - row.scrollLeft > 2;
      setEdges(old => old.previous === previous && old.next === next ? old : { previous, next });
    };
    const observer = new ResizeObserver(update);
    observer.observe(row);
    row.addEventListener("scroll", update);
    return () => {
      observer.disconnect();
      row.removeEventListener("scroll", update);
    };
  }, [matches]);
  function move(direction: number) {
    const row = strip.current;
    if (row?.firstElementChild) row.scrollBy({ left: direction * (row.firstElementChild.clientWidth + 14) });
  }
  if (!matches.length) return null;
  const requested = Number(question?.content.match(/\b(\d{1,2})[ -]days?\b/i)?.[1]);
  const days = shortlist?.trip.days ?? (requested >= 1 && requested <= 30 ? requested : undefined);
  const back = new URLSearchParams(window.location.search);
  back.set("assistant", "1");
  const params = new URLSearchParams({ from: "guide", back: back.toString() });
  if (shortlist) params.set("recommendation", String(messageId));
  if (destinationId) params.set("guideOrigin", destinationId);
  return <>
    {(edges.previous || edges.next) && <div className="guide-place-nav">
      <button type="button" disabled={!edges.previous} aria-label="Previous recommendation" onClick={() => move(-1)}>←</button>
      <button type="button" disabled={!edges.next} aria-label="Next recommendation" onClick={() => move(1)}>→</button>
    </div>}
    <div ref={strip} className="guide-recommendations" role="group" aria-label="Recommended destinations">
    {matches.map(d => {
      const estimate = shortlist?.picks.find(item => item.id === d.id);
      const saved = favorites.includes(d.id);
      const href = `/destinations/${d.id}?${params}`;
      const same = d.id === destinationId;
      return <article key={d.id} className="guide-place">
        <div className="guide-place-photo">
          <Image src={d.image} alt="" fill sizes="280px" unoptimized={d.image.startsWith("/api/")} />
          <button type="button" className="guide-place-save" aria-pressed={saved}
            aria-label={`Save ${d.name}`} onClick={() => toggleFavorite(d.id)}>
            <svg viewBox="0 0 24 24" width="19" height="19" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M12 21 3.5 12.5C-2 6.5 6 0 12 6c6-6 14 .5 8.5 6.5Z" />
            </svg>
          </button>
        </div>
        <div className="guide-place-body">
          <small>{getCountry(d.countryId)?.name} · {estimate && days ? days + (days === 1 ? " day" : " days") : d.duration}</small>
          <h3>{d.name}</h3>
          <p>Est. <strong>₦{(estimate?.total ?? d.dailyCost).toLocaleString("en-NG")}</strong> {estimate ? "group total" : "/ person / day"}</p>
          {same ? <button className="guide-details" type="button" onClick={onBack}>See details</button> :
            <Link className="guide-details" href={href} aria-label={`See details for ${d.name}`}>See details</Link>}
          <div className="guide-place-tools">
            <button type="button" disabled={busy} onClick={() => create(d.id, d.name)}>Create itinerary</button>
            {same && onPlan ? <button type="button" onClick={() => onPlan(days)}>Open planner</button> :
              <Link href={href + "&build=1" + (days ? "&days=" + days : "")}>Open planner</Link>}
          </div>
        </div>
      </article>;
    })}
    </div>
  </>;
}

function GuidePlan({ plan, savedId, onSaved }: { plan: PlanDetails; savedId?: string; onSaved: (id: string) => void }) {
  const { plans } = useSavedPlans();
  const saved = savedId && plans.some(item => item.id === savedId);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const issue = planError(plan);
  async function save() {
    if (saving || saved || issue) return;
    setSaving(true);
    try {
      const result = await saveVisitPlan(plan);
      onSaved(result.id);
      setError("");
    } catch {
      setError("Couldn’t save this trip. Check browser storage and try again.");
    } finally {
      setSaving(false);
    }
  }
  return <section className="guide-trip" aria-label={plan.destination + " trip summary"}>
    <strong>₦{plan.estimatedTotal.toLocaleString("en-NG")} estimated total</strong>
    <span>From {plan.city} · {plan.startDate || "Flexible dates"} · {plan.style}</span>
    <span>{plan.adults} {plan.adults === 1 ? "adult" : "adults"}{plan.children ? ` · ${plan.children} ${plan.children === 1 ? "child" : "children"}` : ""}</span>
    {saved ? <><span role="status">Saved to My Plan</span><button type="button" onClick={() => window.location.assign("/?tab=plans")}>View My Plan</button></> :
      <button type="button" disabled={saving || !!issue} onClick={save}>{saving ? "Saving…" : "Save to My Plan"}</button>}
    {(error || issue) && <span role="alert">{error || issue}</span>}
  </section>;
}
type Draft = { question: string; history: ChatTurn[]; destinationId?: string; previous?: TripContext };
type SpeechInput = {
  start(): void;
  abort(): void;
  lang: string;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
};

const photoPrompts = [
  { image: "/home/paris.png", label: "Plan 3 days in Paris", prompt: "Help me plan a 3-day trip to Paris." },
  { image: "/home/japan.png", label: "Explore Kyoto", prompt: "What should I do on a trip to Kyoto?" },
  { image: "/guide/waterfall.png", label: "Waterfall hikes", prompt: "Where could I plan a trip around waterfalls and hiking?" },
  { image: "/guide/savanna.png", label: "Plan a safari", prompt: "Help me choose a destination for a safari." },
  { image: "/guide/coast.png", label: "Coastal escapes", prompt: "Help me find a destination for a coastal trip." },
  { image: "/destinations/venice.jpg", label: "Venice on a budget", prompt: "How can I explore Venice on a budget?" },
];

function speechConstructor() {
  const browser = window as Window & { SpeechRecognition?: new () => SpeechInput; webkitSpeechRecognition?: new () => SpeechInput };
  return browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
}

function GuideIcon({ name }: { name: "back" | "send" | "stop" | "new" | "copy" | "check" | "history" }) {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      {name === "back" && <path d="M19 12H5m7 7-7-7 7-7" />}
      {name === "history" && <path d="M3 4v6h6M3 10a9 9 0 1 1 1 7M12 7v5l3 2" />}
      {name === "send" && <path d="M12 19V5m-6 6 6-6 6 6" />}
      {name === "stop" && <rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" />}
      {name === "new" && <path d="M12 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-6M20 4l-8 8-3 1 1-3 8-8 2 2Z" />}
      {name === "check" && <path d="m5 12 4 4L19 6" />}
      {name === "copy" && <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></>}
    </svg>
  );
}

function inlineText(content: string) {
  return content.split(/(\*\*[^*\n]+\*\*)/).map((part, index) =>
    part.startsWith("**") && part.endsWith("**") ? <strong key={index}>{part.slice(2, -2)}</strong> : part
  );
}

function tableCells(line: string) {
  return line.trim().replace(/^\||(?<!\\)\|$/g, "").split(/(?<!\\)\|/)
    .map(cell => cell.trim().replace(/\\\|/g, "|"));
}

function Answer({ content }: { content: string }) {
  const lines = content.split(/\r?\n/);
  const blocks = [];
  let start = 0;
  for (let i = 0; i + 1 < lines.length; i++) {
    if (!lines[i].includes("|") || !lines[i + 1].includes("|")) continue;
    const headers = tableCells(lines[i]);
    const divider = tableCells(lines[i + 1]);
    if (headers.length < 2 || headers.length !== divider.length ||
        !divider.every(cell => /^:?-+:?$/.test(cell))) continue;

    if (start < i) blocks.push(<div key={start}>{inlineText(lines.slice(start, i).join("\n").trimEnd())}</div>);
    const rows = [];
    let end = i + 2;
    while (end < lines.length && lines[end].includes("|")) {
      const cells = tableCells(lines[end]);
      if (cells.length > headers.length) break;
      rows.push(cells);
      end++;
    }
    blocks.push(
      <div className="guide-table" key={i}>
        <table>
          <thead><tr>{headers.map((label, col) => <th key={col} scope="col">{inlineText(label)}</th>)}</tr></thead>
          <tbody>{rows.map((cells, row) => (
            <tr key={row} className={/^(?:\*\*)?(?:grand )?total\b/i.test(cells[0]) ? "guide-table-total" : undefined}>
              <th scope="row">{inlineText(cells[0])}</th>
              {headers.slice(1).map((label, col) => (
                <td key={col}>
                  <span aria-hidden="true">{inlineText(label)}</span>
                  <div>{inlineText(cells[col + 1] ?? "")}</div>
                </td>
              ))}
            </tr>
          ))}</tbody>
        </table>
      </div>
    );
    start = end;
    i = end - 1;
  }
  if (start < lines.length) blocks.push(<div key={start}>{inlineText(lines.slice(start).join("\n").trimStart())}</div>);
  return <div className="guide-answer">{blocks}</div>;
}

export function TravelAssistant({ open, onBack, destinationId, destinationName, tripContext, onPlan }: {
  open: boolean;
  onBack: () => void;
  destinationId?: string;
  destinationName?: string;
  tripContext?: TripContext;
  onPlan?: (days?: number) => void;
}) {
  const backButton = useRef<HTMLButtonElement>(null);
  const contextButton = useRef<HTMLButtonElement>(null);
  const contextSelect = useRef<HTMLSelectElement>(null);
  const compose = useRef<HTMLTextAreaElement>(null);
  const transcript = useRef<HTMLDivElement>(null);
  const request = useRef<AbortController | null>(null);
  const speech = useRef<SpeechInput | null>(null);
  const nextId = useRef(0);
  const stickToBottom = useRef(true);
  const [messages, setMessages] = useState<Message[]>([]);
  const [activeChat, setActiveChat] = useState<Pick<Conversation, "id" | "scope" | "trip">>();
  const [archive, setArchive] = useState<Conversation[]>();
  const deleteDialog = useRef<HTMLDialogElement>(null);
  const [pendingDelete, setPendingDelete] = useState<Conversation>();
  const [deleteError, setDeleteError] = useState("");
  const [storageIssue, setStorageIssue] = useState("");
  const historyButton = useRef<HTMLButtonElement>(null);
  const savedMessages = useRef<Message[]>([]);
  const [input, setInput] = useState("");
  const [selectedDestination, setSelectedDestination] = useState("");
  const [picker, setPicker] = useState(false);
  useEffect(() => {
    if (picker) contextSelect.current?.focus();
  }, [picker]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const [retry, setRetry] = useState<Draft>();
  const [copied, setCopied] = useState<number>();
  const [voiceAvailable, setVoiceAvailable] = useState(false);
  const [listening, setListening] = useState(false);
  const { favorites, toggleFavorite, favoriteError } = useFavorites();
  const [showLatest, setShowLatest] = useState(false);
  useEffect(() => {
    if (copied === undefined) return;
    const timer = window.setTimeout(() => setCopied(undefined), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  useEffect(() => {
    if (!picker || !open) return;
    function dismiss(event: Event) {
      if (event.target instanceof Element && !event.target.closest(".guide-context-picker, .guide-add")) setPicker(false);
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [picker, open]);

  const place = destinationId ?? (selectedDestination || undefined);
  const scope = destinationId ?? "home";

  function loadChat(chat?: Conversation) {
    const previous = chat?.messages ?? [];
    nextId.current = previous.reduce((max, item) => Math.max(max, item.id), 0);
    savedMessages.current = previous;
    stickToBottom.current = true;
    setShowLatest(false);
    setActiveChat(chat);
    setMessages(previous);
    setSelectedDestination(chat?.selectedDestination ?? "");
  }

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
        if (!request.current) loadChat(restoreChat(scope));
      } catch {
        setStorageIssue("Unable to restore chat history in this browser.");
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [scope]);

  useEffect(() => {
    if (!activeChat || !messages.length || busy || messages === savedMessages.current) return;
    try {
      saveChat({ ...activeChat, messages, selectedDestination, updated: Date.now() });
      savedMessages.current = messages;
    } catch {
      const frame = requestAnimationFrame(() => setStorageIssue("Chat not saved. Check browser storage before leaving this chat."));
      return () => cancelAnimationFrame(frame);
    }
  }, [activeChat, busy, messages, selectedDestination]);

  useEffect(() => {
    if (!open) return;
    window.scrollTo({ top: 0, behavior: "instant" });
    const frame = window.requestAnimationFrame(() => {
      setVoiceAvailable(Boolean(speechConstructor()));
      if (window.matchMedia("(pointer: fine)").matches) compose.current?.focus({ preventScroll: true });
      else backButton.current?.focus({ preventScroll: true });
    });
    return () => {
      window.cancelAnimationFrame(frame);
      speech.current?.abort();
    };
  }, [open]);

  useEffect(() => () => {
    request.current?.abort();
    speech.current?.abort();
  }, []);

  useEffect(() => {
    const field = compose.current;
    if (!field) return;
    field.style.height = "auto";
    field.style.height = Math.min(field.scrollHeight, 144) + "px";
  }, [input, open]);

  useEffect(() => {
    const element = transcript.current;
    if (element && stickToBottom.current) element.scrollTop = messages.length ? element.scrollHeight : 0;
  }, [messages, busy, open, archive]);

  function updateMessage(id: number, content: string, mode?: Message["mode"], plan?: PlanDetails, shortlist?: Shortlist) {
    setMessages((current) => current.some((message) => message.id === id)
      ? current.map((message) => message.id === id ? { ...message, content, mode, plan, shortlist } : message)
      : [...current, { id, role: "assistant", content, mode, plan, shortlist }]);
  }

  async function answer(draft: Draft) {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    const id = ++nextId.current;
    let received = "";
    let completed = false;
    stickToBottom.current = true;
    setShowLatest(false);
    setBusy(true);
    setError("");
    setRetry(undefined);
    setAnnouncement("YourTour is preparing a reply.");

    try {
      const response = await fetch("/api/location-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: assistantStreamType },
        body: JSON.stringify({ message: draft.question, history: draft.history, destinationId: draft.destinationId, tripContext: draft.previous ?? activeChat?.trip ?? tripContext }),
        signal: controller.signal,
      });
      if (!response.ok || !response.body) throw new Error("YourTour couldn’t answer. Try again.");
      for await (const line of responseLines(response.body)) {
        if (controller.signal.aborted) return;
        if (!line) continue;
        const event = JSON.parse(line) as AssistantEvent;
        if (event.type === "error") throw new Error(event.message);
        if (event.type === "delta") {
          received += event.text;
          updateMessage(id, received);
        }
        if (event.type === "done") {
          completed = true;
          updateMessage(id, received, event.mode, event.plan, event.shortlist);
          break;
        }
      }
      if (!completed && !controller.signal.aborted) throw new Error("The response was interrupted. Try again.");
      if (completed) setAnnouncement("YourTour replied.");
    } catch (cause) {
      if (!controller.signal.aborted) {
        setError(cause instanceof Error && cause.name !== "TypeError" ? cause.message : "Couldn’t connect to YourTour. Try again.");
        setRetry(draft);
      }
    } finally {
      if (request.current === controller) {
        request.current = null;
        setBusy(false);
      }
    }
  }

  function send(text: string, target = place, preferences?: TripContext) {
    const question = text.trim();
    if (!question || request.current) return;
    if (!activeChat) setActiveChat({ id: crypto.randomUUID(), scope, trip: tripContext });
    const recent = messages.slice(-20);
    const history = recent.map(({ role, content }) => ({ role, content }));
    const message: Message = { id: ++nextId.current, role: "user", content: question, contextId: target };
    setMessages((current) => [...current, message]);
    setInput("");
    setPicker(false);
    const latest = recent.findLast(item => item.plan || item.shortlist);
    const plan = latest?.plan;
    const previous = plan && (!target || plan.destinationId === target) ? {
      days: plan.days, adults: plan.adults, children: plan.children, city: plan.city,
      originIso: plan.originIso, startDate: plan.startDate, style: plan.style, currency: plan.currency,
    } : latest?.shortlist?.trip;
    void answer({ question, history, destinationId: target, previous: preferences ?? previous });
  }

  function stop() {
    request.current?.abort();
    request.current = null;
    setBusy(false);
    setAnnouncement("Response stopped.");
    compose.current?.focus();
  }

  function switchChat(chat?: Conversation) {
    try {
      activateChat(chat?.scope ?? scope, chat?.id ?? "");
    } catch {
      setStorageIssue("Chat history is unavailable in this browser.");
    }
    if (chat && chat.scope !== scope) {
      window.location.assign(chat.scope === "home" ? "/?assistant=1" : `/destinations/${encodeURIComponent(chat.scope)}?assistant=1`);
      return;
    }
    stop();
    speech.current?.abort();
    setArchive(undefined);
    loadChat(chat);
    setInput("");
    setPicker(false);
    setError("");
    setRetry(undefined);
    setCopied(undefined);
    setAnnouncement(chat ? "Conversation reopened." : "New chat started.");
    requestAnimationFrame(() => compose.current?.focus({ preventScroll: true }));
  }

  function startVoice() {
    if (listening) {
      speech.current?.abort();
      return;
    }
    const Recognition = speechConstructor();
    if (!Recognition) return;
    const instance = new Recognition();
    speech.current = instance;
    instance.lang = navigator.language;
    instance.onresult = (event) => {
      const result = event.results[0]?.[0]?.transcript;
      if (result) setInput((current) => [current, result].filter(Boolean).join(" ").slice(0, 1000));
    };
    instance.onerror = () => setAnnouncement("Voice input is unavailable. You can type your question.");
    instance.onend = () => {
      speech.current = null;
      setListening(false);
    };
    try {
      instance.start();
      setListening(true);
      setAnnouncement("Listening.");
    } catch {
      speech.current = null;
      setAnnouncement("Voice input is unavailable. You can type your question.");
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    send(input);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      send(input);
    }
  }

  const topic = destinationName || destinations.find(item => item.id === selectedDestination)?.name;
  const prompts = topic
    ? [
        { ...photoPrompts[0], label: "Plan my visit", prompt: "What would a short itinerary look like?" },
        { ...photoPrompts[1], label: "Estimate costs", prompt: "What should I budget for this trip?" },
        { ...photoPrompts[2], label: "What to pack", prompt: "What should I pack for this trip?" },
        { ...photoPrompts[3], label: "When to go", prompt: "When is the best time to visit and why?" },
      ]
    : photoPrompts;

  return (
    <section className="travel-guide" hidden={!open} aria-labelledby="guide-heading">
      <div className="guide-layout wrap">
        <header className="guide-topbar">
          <div className="guide-topbar-brand">
            <Link href="/" aria-label="YourTour home"><BrandLogo /></Link>
            <ThemeSwitch />
          </div>
          <div className="guide-topbar-controls">
            <button type="button" ref={backButton} className="guide-round" aria-label={archive ? "Back to chat" : destinationId ? "Back to Location Details" : "Back to Home"} onClick={() => {
              if (!archive) return onBack();
              setArchive(undefined);
              requestAnimationFrame(() => historyButton.current?.focus());
            }}><GuideIcon name="back" /></button>
            <h1 id="guide-heading">{archive ? "Chat history" : destinationName ? `AI tour guide for ${destinationName}` : "YourTour AI tour guide"}</h1>
            {archive && <button type="button" className="guide-start" onClick={() => switchChat()}>New chat</button>}
            {!archive && <button type="button" ref={historyButton} className="guide-round" aria-label="Chat history" title="Chat history" disabled={busy} onClick={() => {
              setPicker(false);
              speech.current?.abort();
              try {
                setArchive(listChats());
                requestAnimationFrame(() => backButton.current?.focus());
              } catch {
                setStorageIssue("Unable to read chat history in this browser.");
              }
            }}><GuideIcon name="history" /></button>}
            {!archive && messages.length > 0 && <button type="button" className="guide-round" aria-label="New chat" title="New chat" disabled={busy} onClick={() => switchChat()}><GuideIcon name="new" /></button>}
          </div>
        </header>
        {archive && <div className="guide-history">
          <p>{archive.length ? "Saved in this browser, most recent first." : "No saved chats yet. Start a chat and it’ll appear here."}</p>
          <ul>
            {archive.map(chat => <li key={chat.id}>
              <button type="button" className="guide-history-entry" aria-current={activeChat?.id === chat.id ? "true" : undefined} onClick={() => switchChat(chat)}>
                <strong>{chatTitle(chat)}</strong>
                <span>{destinations.find(item => item.id === (chat.selectedDestination || chat.scope))?.name ?? "YourTour guide"} · {new Date(chat.updated).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}{activeChat?.id === chat.id && " · Current"}</span>
              </button>
              <button type="button" className="guide-round guide-history-delete" title="Delete chat" aria-label={`Delete chat: ${chatTitle(chat)}`} onClick={() => {
                setPendingDelete(chat);
                setDeleteError("");
                deleteDialog.current?.showModal();
              }}><TrashIcon /></button>
            </li>)}
          </ul>
          {open && <DeleteDialog dialogRef={deleteDialog} item="chat" error={deleteError}
            onClose={() => setPendingDelete(undefined)}
            onConfirm={() => {
              if (!pendingDelete) return;
              try {
                deleteChat(pendingDelete);
                if (activeChat?.id === pendingDelete.id) {
                  loadChat();
                  setInput("");
                  setRetry(undefined);
                  setError("");
                }
                deleteDialog.current?.close();
                setArchive(archive.filter(item => item.id !== pendingDelete.id));
                backButton.current?.focus();
              } catch {
                setDeleteError("Couldn’t delete this chat. Please try again.");
              }
            }}>
            <strong>{pendingDelete && chatTitle(pendingDelete)}</strong> will be removed from Chat History in this browser. Trips saved to My Plan will stay.
          </DeleteDialog>}
        </div>}
        <div hidden={!!archive} className="guide-transcript" ref={transcript} role="region" aria-label="Conversation" tabIndex={0} onScroll={(event) => {
          const area = event.currentTarget;
          stickToBottom.current = area.scrollHeight - area.scrollTop - area.clientHeight < 64;
          setShowLatest(!stickToBottom.current);
        }}>
          {!messages.length ? (
            <div className="guide-welcome">
              <div className="guide-intro">
                <Image className="guide-orb" src="/guide/orb.svg" width={108} height={108} alt="" loading="eager" />
                <strong className="guide-greeting">{topic ? `Let’s plan your trip to ${topic}` : "Where to next?"}</strong>
                <p>{topic ? "Ask about local sights, travel costs or what to bring." : "Share your budget, dates and departure city for ideas that fit your trip."}</p>
              </div>
              <div className="guide-suggestions" role="group" aria-label="Ideas to get started">
                {prompts.map(item => (
                  <button key={item.label} type="button" onClick={() => send(item.prompt)}>
                    {!topic && <Image className="guide-suggestion-photo" src={item.image} alt="" width={52} height={52} loading="eager" />}
                    {item.label}
                    <GuideIcon name="send" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <ol className="guide-thread">
              {messages.map((message, index) => (
                <li key={message.id} className={`guide-message guide-${message.role}`}>
                  {message.role === "assistant" && <span className="guide-avatar" aria-label="YourTour" />}
                  <div className="guide-message-content">
                    {message.role === "assistant" ? <Answer content={message.content} /> : <p>{message.content}</p>}
                    {message.role === "assistant" && message.mode && !message.plan &&
                      <Recommendations answer={message.content} messageId={message.id} shortlist={message.shortlist} question={messages[index - 1]} destinationId={destinationId}
                        favorites={favorites} toggleFavorite={toggleFavorite} onPlan={onPlan} onBack={onBack} busy={busy}
                        create={(id, name) => send(`Create a personalized itinerary for ${name} based on our conversation.`, id, message.shortlist?.trip)} />}
                    {message.plan && <GuidePlan plan={message.plan} savedId={message.savedId} onSaved={savedId =>
                      setMessages(current => current.map(item => item.id === message.id ? { ...item, savedId } : item))} />}
                    {message.role === "assistant" && message.mode && (
                      <div className="guide-message-tools">
                        <button type="button" className="guide-round" aria-label={copied === message.id ? "Copied" : "Copy response"} title={copied === message.id ? "Copied" : "Copy response"} onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(message.content);
                            setCopied(message.id);
                            setAnnouncement("Response copied.");
                          } catch {
                            setAnnouncement("Couldn’t copy the response.");
                          }
                        }}><GuideIcon name={copied === message.id ? "check" : "copy"} /></button>
                        {message.mode === "curated" && <span>Destination guide</span>}
                      </div>
                    )}
                  </div>
                </li>
              ))}
              {busy && messages.at(-1)?.role !== "assistant" && (
                <li className="guide-message guide-assistant">
                  <span className="guide-avatar" aria-hidden="true" />
                  <span className="guide-thinking" role="status">Thinking<span aria-hidden="true"><i /><i /><i /></span></span>
                </li>
              )}
            </ol>
          )}
          {favoriteError && <p className="app-error" role="alert">{favoriteError}</p>}
          {error && <div className="guide-error app-error" role="alert"><p>{error}</p>{retry && <button type="button" onClick={() => {
            setMessages((current) => current.at(-1)?.role === "assistant" ? current.slice(0, -1) : current);
            void answer(retry);
          }}>Retry</button>}</div>}
        </div>
        {storageIssue && <p role="alert" className="app-error">{storageIssue}</p>}
        <div hidden={!!archive} className="guide-footer">
          {!!messages.length && showLatest && <button type="button" className="guide-round guide-latest" aria-label="Jump to latest message" onClick={() => {
            const area = transcript.current;
            if (area) area.scrollTop = area.scrollHeight;
          }}><GuideIcon name="send" /></button>}
          <form className="guide-form" onSubmit={submit} onKeyDown={event => {
            if (picker && event.key === "Escape") {
              event.preventDefault();
              setPicker(false);
              contextButton.current?.focus();
            }
          }}>
            {picker && (
              <div className="guide-context-picker" id="guide-context">
                <label htmlFor="guide-destination">Destination context</label>
                <select ref={contextSelect} id="guide-destination" value={selectedDestination} onChange={(event) => {
                  setSelectedDestination(event.target.value);
                  setPicker(false);
                  compose.current?.focus();
                }}>
                  <option value="">Any destination</option>
                  {destinations.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
              </div>
            )}
            <div className="guide-composer">
              {!destinationId && <button ref={contextButton} type="button" className="guide-round guide-add" aria-label="Choose destination context" aria-expanded={picker} aria-controls={picker ? "guide-context" : undefined} onClick={() => setPicker(!picker)} />}
              <div className="guide-compose-input">
                {selectedDestination && <button type="button" className="guide-topic" aria-label={`Remove ${topic} from chat`} onClick={() => {
                  setSelectedDestination("");
                  compose.current?.focus();
                }}>{topic} ×</button>}
                <label className="guide-sr-only" htmlFor="guide-question">Ask your tour guide</label>
                <textarea id="guide-question" name="question" ref={compose} rows={1} required placeholder={listening ? "Listening…" : "Ask about a trip"} value={input} maxLength={1000} onChange={(event) => setInput(event.target.value)} onKeyDown={handleKeyDown} />
              </div>
              {!busy && !input.trim() && voiceAvailable && <button type="button" className="guide-round guide-mic" aria-label={listening ? "Stop voice input" : "Use voice input"} aria-pressed={listening} onClick={startVoice} />}
              {busy ? (
                <button type="button" className="guide-round guide-send" aria-label="Stop response" onClick={stop}><GuideIcon name="stop" /></button>
              ) : (
                <button type="submit" className="guide-round guide-send" aria-label="Send message" disabled={!input.trim()}><GuideIcon name="send" /></button>
              )}
            </div>
          </form>
          <span className="guide-sr-only" role="status">{announcement}</span>
        </div>
      </div>
    </section>
  );
}
