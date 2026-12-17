import type { ChatTurn, Shortlist, TripContext } from "../assistant-protocol";
import type { PlanDetails } from "../saved-plans";

export type Message = ChatTurn & {
  id: number;
  mode?: "ai" | "curated";
  contextId?: string;
  plan?: PlanDetails;
  savedId?: string;
  shortlist?: Shortlist;
};

export type Conversation = {
  id: string;
  scope: string;
  updated: number;
  messages: Message[];
  selectedDestination: string;
  trip?: TripContext;
};

const prefix = "yourtour-chat:";
const activeKey = (scope: string) => "yourtour-active-chat:" + scope;
export const chatTitle = (chat: Conversation) =>
  chat.messages.find(message => message.role === "user")?.content || "Travel chat";

function validMessages(value: unknown): value is Message[] {
  return Array.isArray(value) && value.length > 0 && value.every(item =>
    item && Number.isSafeInteger(item.id) && typeof item.content === "string" &&
    (item.role === "user" || item.role === "assistant") &&
    (!item.plan || Number.isFinite(item.plan.estimatedTotal)) &&
    (!item.shortlist || Array.isArray(item.shortlist.picks)));
}

function read(id: string): Conversation | undefined {
  const raw = localStorage.getItem(prefix + id);
  if (!raw) return;
  try {
    const chat = JSON.parse(raw);
    if (chat?.id === id && typeof chat.scope === "string" && Number.isFinite(chat.updated) &&
        typeof chat.selectedDestination === "string" && validMessages(chat.messages)) return chat;
  } catch {
    // One unreadable record should not prevent opening other conversations.
  }
}

export function listChats() {
  const chats: Conversation[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key?.startsWith(prefix)) continue;
    const chat = read(key.slice(prefix.length));
    if (chat) chats.push(chat);
  }
  return chats.sort((a, b) => b.updated - a.updated);
}

export function activateChat(scope: string, id: string) {
  sessionStorage.setItem(activeKey(scope), id);
}

export function saveChat(chat: Conversation) {
  localStorage.setItem(prefix + chat.id, JSON.stringify(chat));
  activateChat(chat.scope, chat.id);
}

export function deleteChat(chat: Conversation) {
  localStorage.removeItem(prefix + chat.id);
  if (sessionStorage.getItem(activeKey(chat.scope)) === chat.id) activateChat(chat.scope, "");
}

export function restoreChat(scope: string) {
  const id = sessionStorage.getItem(activeKey(scope));
  if (id) return read(id);
  const legacyKey = "yourtour-guide:" + scope;
  const messages = JSON.parse(sessionStorage.getItem(legacyKey) ?? "null");
  if (!validMessages(messages)) return;
  const chat = { id: crypto.randomUUID(), scope, messages, updated: Date.now(), selectedDestination: "" };
  saveChat(chat);
  sessionStorage.removeItem(legacyKey);
  return chat;
}
