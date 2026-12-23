import { allowGuideAlias } from "../guide-aliases.mjs";
import { memo, type ReactNode } from "react";
import { AppLink as Link } from "../navigation";
import { destinations } from "../data";
import { marked, type MarkedToken, type Token, type Tokens } from "marked";

const aliases = new Map<string, string>();
for (const place of destinations) {
  const names = [place.name, place.id.replaceAll("-", " "), ...place.name.split(" & "), ...place.aliases ?? []];
  for (const name of names) {
    aliases.set(name.toLowerCase(), place.id);
    aliases.set(name.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase(), place.id);
  }
}
const names = [...aliases.keys()].sort((a, b) => b.length - a.length)
  .map(name => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
const destinationPattern = new RegExp("(?<![\\p{L}\\p{N}_])(" + names + ")(?![\\p{L}\\p{N}_])", "giu");

export function responseDestinations(text: string, context = "") {
  const ids = new Set(Array.from(text.replace(/[\u00a0\u202f]/g, " ").matchAll(destinationPattern), match => allowGuideAlias(match[0], text, context) ? aliases.get(match[0].toLowerCase()) : undefined));
  return [...ids].flatMap(id => destinations.find(place => place.id === id) ?? []);
}

type LinkContext = { query: string; content: string; context: string };

function destinationText(text: string, links?: LinkContext) {
  if (!links) return text;
  return text.replace(/[\u00a0\u202f]/g, " ").split(destinationPattern).map((part, index) => {
    if (index % 2 === 0 || !allowGuideAlias(part, links.content, links.context)) return part;
    const id = aliases.get(part.toLowerCase());
    return id ? <Link key={index} href={`/destinations/${id}?${links.query}`}>{part}</Link> : part;
  });
}

function webLink(token: Tokens.Link) {
  const href = /^www\./i.test(token.raw) ? "https://" + token.raw : token.href;
  if (!/^https?:\/\//i.test(href)) return null;
  try {
    const url = new URL(href);
    return url.username || url.password ? null : url;
  } catch {
    return null;
  }
}

function Table({ header, rows, links }: Tokens.Table & { links?: LinkContext }) {
  return (
    <div className="guide-table">
      <table>
        <thead><tr>{header.map((cell, col) => <th key={col} scope="col">{render(cell.tokens, links)}</th>)}</tr></thead>
        <tbody>{rows.map((cells, row) => (
          <tr key={row} className={/^(?:\*\*|__)?(?:grand )?total\b/i.test(cells[0].text) ? "guide-table-total" : undefined}>
            <th scope="row">{render(cells[0].tokens, links)}</th>
            {cells.slice(1).map((cell, col) => (
              <td key={col}>
                <span aria-hidden="true" inert>{render(header[col + 1].tokens)}</span>
                <div>{render(cell.tokens, links)}</div>
              </td>
            ))}
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}

// Only render known elements. Model-provided HTML stays plain text.
function render(tokens: Token[], links?: LinkContext): ReactNode {
  const children = (items: Token[]) => render(items, links);
  return tokens.map((raw, key) => {
    const token = raw as MarkedToken;
    switch (token.type) {
      case "heading": {
        const Heading = (["h2", "h3", "h4", "h5", "h6"] as const)[Math.min(token.depth - 1, 4)];
        return <Heading key={key}>{children(token.tokens)}</Heading>;
      }
      case "list": {
        const items = token.items.map((item, i) => <li key={i}>{children(item.tokens)}</li>);
        return token.ordered
          ? <ol key={key} start={Number(token.start)}>{items}</ol>
          : <ul key={key}>{items}</ul>;
      }
      case "table": return <Table key={key} {...token} links={links} />;
      case "link": {
        const url = webLink(token);
        const label = render(token.tokens);
        if (!url) return label;
        return <a key={key} href={url.href} target="_blank" rel="noopener noreferrer"
          title={url.hostname + " · Opens in a new tab"}>
          {token.text.trim() ? label : url.hostname}
          <span className="guide-sr-only"> (opens in a new tab)</span>
        </a>;
      }
      case "paragraph": return <p key={key}>{children(token.tokens)}</p>;
      case "strong": return <strong key={key}>{children(token.tokens)}</strong>;
      case "em": return <em key={key}>{children(token.tokens)}</em>;
      case "del": return <del key={key}>{children(token.tokens)}</del>;
      case "blockquote": return <blockquote key={key}>{children(token.tokens)}</blockquote>;
      case "html": return /^<br\s*\/?>$/i.test(token.raw) ? <br key={key} /> : token.raw;
      case "br": return <br key={key} />;
      case "hr": return <hr key={key} />;
      case "text": return token.tokens ? children(token.tokens) : destinationText(token.text, links);
      case "escape": case "codespan": return token.text;
      case "code": return <pre key={key}>{token.text}</pre>;
      case "space": return null;
      default: return token.raw;
    }
  });
}

export const Answer = memo(function Answer({ content, query, context }: { content: string; query: string; context: string }) {
  // Saved itineraries use bold lines for the trip title and day headings.
  const markdown = content
    .replace(/^\*\*([^*\n]+ · \d+ days?)\*\*$/gm, "# $1")
    .replace(/^\*\*(Day \d+)\*\*( · [^\n]+)?$/gm, "## $1$2")
    .replace(/^([ \t]*)[•▪◦][ \t]+/gm, "$1- ");
  const tokens = marked.lexer(markdown, { gfm: true });
  return <div className="guide-answer">{render(tokens, { query, content, context })}</div>;
});
