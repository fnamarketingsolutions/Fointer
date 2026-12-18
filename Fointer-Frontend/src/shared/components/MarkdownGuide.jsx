import { parseMarkdown } from "../../../../docs/renderMarkdown.js";

function renderInline(text, keyPrefix = "t") {
  const source = String(text || "");
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  const nodes = [];
  let last = 0;
  let index = 0;
  let match = pattern.exec(source);

  while (match) {
    if (match.index > last) {
      nodes.push(source.slice(last, match.index));
    }
    const token = match[0];
    const key = `${keyPrefix}-${index}`;
    if (token.startsWith("**")) {
      nodes.push(
        <strong key={key} className="font-semibold text-fo-text">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("`")) {
      nodes.push(
        <code
          key={key}
          className="px-1 py-0.5 rounded bg-fo-surface-3 text-[0.92em] text-fo-accent"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else {
      const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      const label = link?.[1] || token;
      const href = link?.[2] || "";
      if (href.startsWith("#") || href.startsWith("http://") || href.startsWith("https://") || href.startsWith("/")) {
        nodes.push(
          <a
            key={key}
            href={href}
            className="text-fo-accent hover:underline"
            {...(href.startsWith("http")
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
          >
            {label}
          </a>
        );
      } else {
        nodes.push(<span key={key}>{label}</span>);
      }
    }
    last = match.index + token.length;
    index += 1;
    match = pattern.exec(source);
  }

  if (last < source.length) nodes.push(source.slice(last));
  return nodes;
}

function Block({ block, index }) {
  if (block.type === "h1") {
    return (
      <h1
        id={block.id}
        className="text-3xl sm:text-5xl font-serif text-fo-text leading-tight scroll-mt-24"
      >
        {renderInline(block.text, `h1-${index}`)}
      </h1>
    );
  }
  if (block.type === "h2") {
    return (
      <h2
        id={block.id}
        className="text-xl sm:text-2xl font-serif text-fo-text pt-4 scroll-mt-24"
      >
        {renderInline(block.text, `h2-${index}`)}
      </h2>
    );
  }
  if (block.type === "h3") {
    return (
      <h3
        id={block.id}
        className="text-base sm:text-lg font-medium text-fo-accent font-serif pt-2 scroll-mt-24"
      >
        {renderInline(block.text, `h3-${index}`)}
      </h3>
    );
  }
  if (block.type === "p") {
    return (
      <p className="text-sm text-fo-muted font-light leading-relaxed">
        {renderInline(block.text, `p-${index}`)}
      </p>
    );
  }
  if (block.type === "ul" || block.type === "ol") {
    const Tag = block.type === "ol" ? "ol" : "ul";
    return (
      <Tag
        className={`space-y-2 text-sm text-fo-muted font-light leading-relaxed pl-5 ${
          block.type === "ol" ? "list-decimal" : "list-disc"
        }`}
      >
        {block.items.map((item, itemIndex) => (
          <li key={itemIndex}>{renderInline(item, `li-${index}-${itemIndex}`)}</li>
        ))}
      </Tag>
    );
  }
  if (block.type === "quote") {
    return (
      <blockquote className="border-l-2 border-fo-accent/60 pl-4 text-sm text-fo-text font-light leading-relaxed">
        {renderInline(block.text, `q-${index}`)}
      </blockquote>
    );
  }
  if (block.type === "hr") {
    return <hr className="border-fo-border" />;
  }
  if (block.type === "table") {
    return (
      <div className="overflow-x-auto rounded-2xl border border-fo-border">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="bg-fo-surface-3 text-fo-text">
            <tr>
              {block.headers.map((cell, cellIndex) => (
                <th key={cellIndex} className="px-3 py-2 font-semibold align-top">
                  {renderInline(cell, `th-${index}-${cellIndex}`)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row, rowIndex) => (
              <tr key={rowIndex} className="border-t border-fo-border">
                {block.headers.map((_, cellIndex) => (
                  <td
                    key={cellIndex}
                    className="px-3 py-2 align-top text-fo-muted font-light"
                  >
                    {renderInline(row[cellIndex] || "", `td-${index}-${rowIndex}-${cellIndex}`)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  return null;
}

export default function MarkdownGuide({ source }) {
  const blocks = parseMarkdown(source);
  const toc = blocks.filter((block) => block.type === "h2");

  return (
    <div className="bg-fo-bg text-fo-text font-sans relative">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-fo-accent/10 rounded-full blur-[180px]" />
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 py-10 sm:py-16">
        <div className="lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10 lg:items-start">
          {toc.length ? (
            <nav
              className="hidden lg:block lg:sticky lg:top-24 lg:z-[1] lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto lg:overscroll-contain pr-2 space-y-2"
              aria-label="On this page"
            >
              <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-fo-accent">
                On this page
              </p>
              {toc.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className="block text-xs text-fo-subtle hover:text-fo-accent leading-snug"
                >
                  {item.text.replace(/[`*_]/g, "")}
                </a>
              ))}
            </nav>
          ) : null}
          <article className="max-w-3xl space-y-4">
            {blocks.map((block, index) => (
              <Block key={`${block.type}-${block.id || index}`} block={block} index={index} />
            ))}
          </article>
        </div>
      </div>
    </div>
  );
}
