import { memo, type ReactNode } from "react";
import { marked, type MarkedToken, type Token, type Tokens } from "marked";

function Table({ header, rows }: Tokens.Table) {
  return (
    <div className="guide-table">
      <table>
        <thead><tr>{header.map((cell, col) => <th key={col} scope="col">{render(cell.tokens)}</th>)}</tr></thead>
        <tbody>{rows.map((cells, row) => (
          <tr key={row} className={/^(?:\*\*|__)?(?:grand )?total\b/i.test(cells[0].text) ? "guide-table-total" : undefined}>
            <th scope="row">{render(cells[0].tokens)}</th>
            {cells.slice(1).map((cell, col) => (
              <td key={col}>
                <span aria-hidden="true">{render(header[col + 1].tokens)}</span>
                <div>{render(cell.tokens)}</div>
              </td>
            ))}
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}

// Only render known elements. Model-provided HTML stays plain text.
function render(tokens: Token[]): ReactNode {
  return tokens.map((raw, key) => {
    const token = raw as MarkedToken;
    switch (token.type) {
      case "heading": {
        const Heading = (["h2", "h3", "h4", "h5", "h6"] as const)[Math.min(token.depth - 1, 4)];
        return <Heading key={key}>{render(token.tokens)}</Heading>;
      }
      case "list": {
        const items = token.items.map((item, i) => <li key={i}>{render(item.tokens)}</li>);
        return token.ordered
          ? <ol key={key} start={Number(token.start)}>{items}</ol>
          : <ul key={key}>{items}</ul>;
      }
      case "table": return <Table key={key} {...token} />;
      case "paragraph": return <p key={key}>{render(token.tokens)}</p>;
      case "strong": return <strong key={key}>{render(token.tokens)}</strong>;
      case "em": return <em key={key}>{render(token.tokens)}</em>;
      case "del": return <del key={key}>{render(token.tokens)}</del>;
      case "blockquote": return <blockquote key={key}>{render(token.tokens)}</blockquote>;
      case "br": return <br key={key} />;
      case "hr": return <hr key={key} />;
      case "text": return token.tokens ? render(token.tokens) : token.text;
      case "escape": case "codespan": return token.text;
      case "code": return <pre key={key}>{token.text}</pre>;
      case "space": return null;
      default: return token.raw;
    }
  });
}

export const Answer = memo(function Answer({ content }: { content: string }) {
  // Saved itineraries use bold lines for the trip title and day headings.
  const markdown = content
    .replace(/^\*\*([^*\n]+ · \d+ days?)\*\*$/gm, "# $1")
    .replace(/^\*\*(Day \d+)\*\*$/gm, "## $1")
    .replace(/^([ \t]*)[•▪◦][ \t]+/gm, "$1- ");
  const tokens = marked.lexer(markdown, { gfm: true });
  return <div className="guide-answer">{render(tokens)}</div>;
});
