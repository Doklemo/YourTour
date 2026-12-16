"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import { assistantStreamType, responseLines, type AssistantEvent, type ChatTurn, type TripContext } from "../assistant-protocol";
import { useFavorites } from "./useFavorites";
import { destinations } from "../data";
import { BrandLogo } from "./BrandLogo";
import { ThemeSwitch } from "./ThemeSwitch";
import "./TravelAssistant.css";

type Message = ChatTurn & { id: number; mode?: "ai" | "curated"; contextId?: string };
type Draft = { question: string; history: ChatTurn[]; destinationId?: string };
type SpeechInput = {
  start(): void;
  abort(): void;
  lang: string;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
};

const photoPrompts = [
  { image: "/home/paris.png", label: "Plan a trip to Paris", prompt: "Help me plan a trip to Paris." },
  { image: "/home/japan.png", label: "Explore Kyoto", prompt: "What should I do on a trip to Kyoto?" },
  { image: "/guide/waterfall.png", label: "Find a waterfall trip", prompt: "Where could I plan a trip around waterfalls and hiking?" },
  { image: "/guide/savanna.png", label: "Explore a safari trip", prompt: "Help me choose a destination for a safari." },
  { image: "/guide/coast.png", label: "Find a coastal escape", prompt: "Help me find a destination for a coastal trip." },
];

function speechConstructor() {
  const browser = window as Window & { SpeechRecognition?: new () => SpeechInput; webkitSpeechRecognition?: new () => SpeechInput };
  return browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
}

function GuideIcon({ name }: { name: "back" | "send" | "stop" | "new" | "copy" }) {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      {name === "back" && <path d="M19 12H5m7 7-7-7 7-7" />}
      {name === "send" && <path d="M12 19V5m-6 6 6-6 6 6" />}
      {name === "stop" && <rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" />}
      {name === "new" && <path d="M12 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-6M20 4l-8 8-3 1 1-3 8-8 2 2Z" />}
      {name === "copy" && <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></>}
    </svg>
  );
}

function Answer({ content }: { content: string }) {
  return <div className="guide-answer">{content.split(/(\*\*[^*\n]+\*\*)/).map((part, index) =>
    part.startsWith("**") && part.endsWith("**") ? <strong key={index}>{part.slice(2, -2)}</strong> : part
  )}</div>;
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
  const [restored, setRestored] = useState(false);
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
  const place = destinationId ?? (selectedDestination || undefined);
  const lastQuestion = messages.findLast(message => message.role === "user");
  const lastAnswer = messages.at(-1);
  const requested = Number(lastQuestion?.content.match(/\b(\d{1,2})[ -]days?\b/i)?.[1]);
  const length = requested >= 1 && requested <= 30 ? requested : undefined;
  const context = destinationId ?? lastQuestion?.contextId;
  const text = (lastQuestion?.content + " " + lastAnswer?.content).toLowerCase();
  const matches = !busy && lastAnswer?.role === "assistant" && lastAnswer.mode
    ? destinations.filter(d => context ? d.id === context : text.includes(d.name.toLowerCase())).slice(0, 3)
    : [];
  const conversationKey = `yourtour-guide:${destinationId ?? "home"}`;

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
        const saved: unknown = JSON.parse(sessionStorage.getItem(conversationKey) ?? "[]");
        if (Array.isArray(saved) && !request.current) {
          const previous = saved.filter((entry): entry is Message => Boolean(entry &&
            Number.isSafeInteger(entry.id) && typeof entry.content === "string" &&
            (entry.role === "user" || entry.role === "assistant")));
          nextId.current = Math.max(nextId.current, ...previous.map((entry) => entry.id));
          setMessages(previous);
        }
      } catch {
        // Chat remains available when session storage is disabled.
      }
      setRestored(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [conversationKey]);

  useEffect(() => {
    if (!restored || busy) return;
    try {
      if (messages.length) sessionStorage.setItem(conversationKey, JSON.stringify(messages.slice(-40)));
      else sessionStorage.removeItem(conversationKey);
    } catch {
      // The current conversation stays available in memory.
    }
  }, [busy, conversationKey, messages, restored]);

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
    if (element && stickToBottom.current) element.scrollTop = element.scrollHeight;
  }, [messages, busy, open]);

  function updateMessage(id: number, content: string, mode?: Message["mode"]) {
    setMessages((current) => current.some((message) => message.id === id)
      ? current.map((message) => message.id === id ? { ...message, content, mode } : message)
      : [...current, { id, role: "assistant", content, mode }]);
  }

  async function answer(draft: Draft) {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    const id = ++nextId.current;
    let received = "";
    let completed = false;
    stickToBottom.current = true;
    setBusy(true);
    setError("");
    setRetry(undefined);
    setAnnouncement("YourTour is preparing a reply.");

    try {
      const response = await fetch("/api/location-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: assistantStreamType },
        body: JSON.stringify({ message: draft.question, history: draft.history, destinationId: draft.destinationId, tripContext }),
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
          updateMessage(id, received, event.mode);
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

  function send(text: string) {
    const question = text.trim();
    if (!question || request.current) return;
    const history = messages.slice(-8).map(({ role, content }) => ({ role, content }));
    const message: Message = { id: ++nextId.current, role: "user", content: question, contextId: place };
    setMessages((current) => [...current, message]);
    setInput("");
    setPicker(false);
    void answer({ question, history, destinationId: place });
  }

  function stop() {
    request.current?.abort();
    request.current = null;
    setBusy(false);
    setAnnouncement("Response stopped.");
    compose.current?.focus();
  }

  function reset() {
    stop();
    setMessages([]);
    setInput("");
    setSelectedDestination("");
    setPicker(false);
    setError("");
    setRetry(undefined);
    setCopied(undefined);
    setAnnouncement("New chat started.");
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

  const prompts = destinationName
    ? [
        { ...photoPrompts[0], label: "Plan my visit", prompt: "What would a short itinerary look like?" },
        { ...photoPrompts[1], label: "Estimate costs", prompt: "What should I budget for this trip?" },
        { ...photoPrompts[2], label: "What to pack", prompt: "What should I pack for this trip?" },
      ]
    : photoPrompts;

  return (
    <main className="travel-guide" hidden={!open} aria-label="YourTour travel assistant">
      <div className="guide-layout">
        <header className="guide-topbar">
          <div className="guide-topbar-brand">
            <Link href="/" aria-label="YourTour home"><BrandLogo /></Link>
            <ThemeSwitch />
          </div>
          <div className="guide-topbar-controls">
            <button type="button" ref={backButton} className="guide-round" aria-label={destinationId ? "Back to Location Details" : "Back to Home"} onClick={onBack}><GuideIcon name="back" /></button>
            <span>{destinationName ?? "YourTour guide"}</span>
            {messages.length > 0 && <button type="button" className="guide-round" aria-label="New chat" title="New chat" onClick={reset}><GuideIcon name="new" /></button>}
          </div>
        </header>
        <div className="guide-transcript" ref={transcript} role="region" aria-label="Conversation" tabIndex={0} onScroll={(event) => {
          const area = event.currentTarget;
          stickToBottom.current = area.scrollHeight - area.scrollTop - area.clientHeight < 64;
        }}>
          {!messages.length ? (
            <div className="guide-welcome">
              <span className="guide-orb" aria-hidden="true" />
              <h2>{destinationName ? `Let’s plan your trip to ${destinationName}` : "Let’s plan your next adventures!"}</h2>
            </div>
          ) : (
            <ol className="guide-thread">
              {messages.map((message) => (
                <li key={message.id} className={`guide-message guide-${message.role}`}>
                  {message.role === "assistant" && <span className="guide-avatar" aria-label="YourTour" />}
                  <div className="guide-message-content">
                    {message.role === "assistant" ? <Answer content={message.content} /> : <p>{message.content}</p>}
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
                        }}><GuideIcon name="copy" /></button>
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
          {matches.map(d => (
              <div className="guide-plan-actions" key={d.id}>
                <strong>{d.name}</strong>
                <button type="button" aria-pressed={favorites.includes(d.id)} onClick={() => toggleFavorite(d.id)}>
                  {favorites.includes(d.id) ? "Saved" : "Save place"}
                </button>
                {onPlan ? (
                  <button type="button" onClick={() => onPlan(length)}>{length ? `Plan ${length} days` : "Open planner"}</button>
                ) : (
                  <Link href={`/destinations/${d.id}?from=home&build=1${length ? "&days=" + length : ""}`}>
                    {length ? `Plan ${length} days` : "Open planner"}
                  </Link>
                )}
              </div>
          ))}
          {favoriteError && <p className="app-error" role="alert">{favoriteError}</p>}
          {error && <div className="guide-error app-error" role="alert"><p>{error}</p>{retry && <button type="button" onClick={() => {
            setMessages((current) => current.at(-1)?.role === "assistant" ? current.slice(0, -1) : current);
            void answer(retry);
          }}>Retry</button>}</div>}
        </div>
        <div className="guide-footer">
          {!messages.length && (
            <div className={`guide-suggestions ${destinationName ? "guide-suggestions-text" : ""}`} aria-label="Ideas to get started">
              {prompts.map((item) => (
                <button key={item.label} type="button" aria-label={item.label} title={item.label} onClick={() => send(item.prompt)}>
                  {destinationName ? item.label : <span className="guide-suggestion-photo" style={{ backgroundImage: `url(${item.image})` }} />}
                </button>
              ))}
            </div>
          )}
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
                {selectedDestination && <small>{destinations.find((item) => item.id === selectedDestination)?.name}</small>}
                <textarea ref={compose} rows={1} aria-label="Ask me anything" placeholder="Ask me anything" value={input} maxLength={1000} onChange={(event) => setInput(event.target.value)} onKeyDown={handleKeyDown} />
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
    </main>
  );
}
