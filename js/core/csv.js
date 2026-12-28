// Pure CSV / Anki TSV parser and serializer for Lingua's custom notebook.

function detectDelimiter(line) {
  if (line.includes("\t")) return "\t";
  const semicolons = (line.match(/;/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  return semicolons > commas ? ";" : ",";
}

function parseLine(line, delimiter) {
  const fields = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      fields.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  fields.push(current.trim());
  return fields;
}

const HEADER_HINTS = new Set([
  "prompt", "front", "recto", "francais", "français", "french", "question", "mot", "source"
]);

function isHeaderRow(cols) {
  const first = String(cols[0] || "").toLowerCase().trim();
  return HEADER_HINTS.has(first);
}

/**
 * Parses CSV (comma/semicolon) or Anki TSV (.txt) into [{ prompt, answer, example, exampleFr }].
 */
export function parseDelimitedCards(rawText) {
  const clean = String(rawText || "").replace(/^\uFEFF/, "");
  const lines = clean
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"));

  if (lines.length === 0) return [];
  const delimiter = detectDelimiter(lines[0]);
  const cards = [];

  lines.forEach((line, idx) => {
    const cols = parseLine(line, delimiter);
    if (idx === 0 && isHeaderRow(cols)) return;
    const prompt = String(cols[0] || "").trim().slice(0, 120);
    const answer = String(cols[1] || "").trim().slice(0, 120);
    if (!prompt || !answer) return;
    const example = String(cols[2] || "").trim().slice(0, 200);
    const exampleFr = String(cols[3] || "").trim().slice(0, 200);
    cards.push({ prompt, answer, example, exampleFr });
  });

  return cards;
}

function escapeCsvCell(value) {
  const str = String(value || "");
  if (/[",\r\n;]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function serializeToCsv(cards) {
  const header = ["prompt", "answer", "example", "exampleFr"].join(",");
  const rows = (cards || []).map((c) =>
    [c.prompt, c.answer, c.example || "", c.exampleFr || ""].map(escapeCsvCell).join(",")
  );
  return `\uFEFF${[header, ...rows].join("\n")}\n`;
}

function cleanTsvCell(value) {
  return String(value || "").replace(/[\t\r\n]+/g, " ").trim();
}

export function serializeToAnkiTsv(cards) {
  const header = [
    "#separator:tab",
    "#html:false",
    "#columns:Front\tBack\tExample\tExampleFR"
  ];
  const rows = (cards || []).map((c) =>
    [c.prompt, c.answer, c.example || "", c.exampleFr || ""].map(cleanTsvCell).join("\t")
  );
  return `${[...header, ...rows].join("\n")}\n`;
}
