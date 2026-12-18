/** Turn the guide markdown into blocks the web pages can render. */

export function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[`*_]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .trim()
    .replace(/\s+/g, "-");
}

function uniqueId(text, used) {
  const base = slugify(text) || "section";
  let id = base;
  let n = 2;
  while (used.has(id)) {
    id = `${base}-${n}`;
    n += 1;
  }
  used.add(id);
  return id;
}

function splitTableRow(line) {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function isTableSep(line) {
  const trimmed = line.trim();
  if (!trimmed.includes("-")) return false;
  return /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?$/.test(trimmed);
}

function isTableRow(line) {
  const trimmed = line.trim();
  return trimmed.startsWith("|") && trimmed.endsWith("|");
}

export function parseMarkdown(source) {
  const lines = String(source || "").replace(/\r\n/g, "\n").split("\n");
  const blocks = [];
  const usedIds = new Set();
  let paragraph = [];
  let list = null;
  let quote = [];
  let table = null;

  const flushParagraph = () => {
    if (!paragraph.length) return;
    blocks.push({ type: "p", text: paragraph.join(" ") });
    paragraph = [];
  };

  const flushList = () => {
    if (!list) return;
    blocks.push(list);
    list = null;
  };

  const flushQuote = () => {
    if (!quote.length) return;
    blocks.push({ type: "quote", text: quote.join(" ") });
    quote = [];
  };

  const flushTable = () => {
    if (!table) return;
    blocks.push(table);
    table = null;
  };

  const flushAll = () => {
    flushParagraph();
    flushList();
    flushQuote();
    flushTable();
  };

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();
    const trimmed = line.trim();

    if (!trimmed) {
      flushAll();
      continue;
    }

    if (trimmed === "---" || trimmed === "***") {
      flushAll();
      blocks.push({ type: "hr" });
      continue;
    }

    const heading = /^(#{1,3})\s+(.+)$/.exec(trimmed);
    if (heading) {
      flushAll();
      const level = heading[1].length;
      const text = heading[2].trim();
      blocks.push({
        type: `h${level}`,
        text,
        id: uniqueId(text, usedIds),
      });
      continue;
    }

    if (trimmed.startsWith(">")) {
      flushParagraph();
      flushList();
      flushTable();
      quote.push(trimmed.replace(/^>\s?/, ""));
      continue;
    }

    if (isTableRow(trimmed) || (table && isTableSep(trimmed))) {
      flushParagraph();
      flushList();
      flushQuote();
      if (isTableSep(trimmed)) {
        if (table) table.expectBody = true;
        continue;
      }
      const cells = splitTableRow(trimmed);
      if (!table) {
        table = { type: "table", headers: cells, rows: [], expectBody: false };
      } else if (!table.expectBody && !table.rows.length) {
        table.headers = cells;
      } else {
        table.rows.push(cells);
      }
      continue;
    }

    const bullet = /^[-*]\s+(.+)$/.exec(trimmed);
    const ordered = /^\d+\.\s+(.+)$/.exec(trimmed);
    if (bullet || ordered) {
      flushParagraph();
      flushQuote();
      flushTable();
      const kind = bullet ? "ul" : "ol";
      const text = (bullet || ordered)[1];
      if (!list || list.type !== kind) {
        flushList();
        list = { type: kind, items: [] };
      }
      list.items.push(text);
      continue;
    }

    flushList();
    flushQuote();
    flushTable();
    paragraph.push(trimmed);
  }

  flushAll();
  return blocks;
}
