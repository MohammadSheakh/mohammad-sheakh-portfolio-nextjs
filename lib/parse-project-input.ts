import type { Project } from "@/components/projects/project-data";

/**
 * Converts a strict JSON string or a JavaScript/TypeScript object literal
 * (unquoted keys, single-quoted strings, comments, trailing commas) into
 * standard JSON without using eval or dynamic code execution.
 */
function normalizeObjectLiteralToJson(raw: string): string {
  const input = raw.trim().replace(/,\s*$/, "");
  let out = "";
  let i = 0;

  const peekNextSignificantChar = (startIndex: number): string => {
    let j = startIndex;
    while (j < input.length) {
      const ch = input[j];
      if (/\s/.test(ch)) {
        j++;
        continue;
      }
      if (ch === "/" && input[j + 1] === "/") {
        j += 2;
        while (j < input.length && input[j] !== "\n") j++;
        continue;
      }
      if (ch === "/" && input[j + 1] === "*") {
        j += 2;
        while (j < input.length && !(input[j] === "*" && input[j + 1] === "/")) {
          j++;
        }
        j += 2;
        continue;
      }
      return ch;
    }
    return "";
  };

  let lastSignificantOut = "";

  while (i < input.length) {
    const ch = input[i];

    // Line comments
    if (ch === "/" && input[i + 1] === "/") {
      i += 2;
      while (i < input.length && input[i] !== "\n") i++;
      continue;
    }

    // Block comments
    if (ch === "/" && input[i + 1] === "*") {
      i += 2;
      while (i < input.length && !(input[i] === "*" && input[i + 1] === "/")) {
        i++;
      }
      i += 2;
      continue;
    }

    // Double-quoted strings (copy verbatim, preserving escapes)
    if (ch === '"') {
      out += '"';
      i++;
      while (i < input.length) {
        const c = input[i];
        if (c === "\\") {
          out += c + (input[i + 1] ?? "");
          i += 2;
          continue;
        }
        if (c === '"') {
          out += '"';
          i++;
          break;
        }
        if (c === "\n") {
          out += "\\n";
          i++;
          continue;
        }
        if (c === "\r") {
          i++;
          continue;
        }
        out += c;
        i++;
      }
      lastSignificantOut = '"';
      continue;
    }

    // Single-quoted strings -> convert to double-quoted JSON strings
    if (ch === "'") {
      out += '"';
      i++;
      while (i < input.length) {
        const c = input[i];
        if (c === "\\") {
          const next = input[i + 1] ?? "";
          if (next === "'") {
            out += "'";
          } else {
            out += "\\" + next;
          }
          i += 2;
          continue;
        }
        if (c === '"') {
          out += '\\"';
          i++;
          continue;
        }
        if (c === "'") {
          out += '"';
          i++;
          break;
        }
        if (c === "\n") {
          out += "\\n";
          i++;
          continue;
        }
        if (c === "\r") {
          i++;
          continue;
        }
        out += c;
        i++;
      }
      lastSignificantOut = '"';
      continue;
    }

    // Drop trailing commas before } or ]
    if (ch === ",") {
      const next = peekNextSignificantChar(i + 1);
      if (next === "}" || next === "]") {
        i++;
        continue;
      }
      out += ",";
      lastSignificantOut = ",";
      i++;
      continue;
    }

    // Quote unquoted object keys after `{` or `,`
    if (
      (lastSignificantOut === "{" || lastSignificantOut === ",") &&
      /[A-Za-z_$]/.test(ch)
    ) {
      let end = i + 1;
      while (end < input.length && /[A-Za-z0-9_$]/.test(input[end])) end++;
      const ident = input.slice(i, end);
      let after = end;
      while (after < input.length && /\s/.test(input[after])) after++;
      if (input[after] === ":") {
        out += `"${ident}"`;
        lastSignificantOut = '"';
        i = end;
        continue;
      }
    }

    out += ch;
    if (!/\s/.test(ch)) {
      lastSignificantOut = ch;
    }
    i++;
  }

  return out;
}

export function parseProjectObjectInput(raw: string): Partial<Project> {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new Error("Empty input");
  }

  // Try strict JSON first, then fall back to JS/TS object literal normalization.
  try {
    const parsed: unknown = JSON.parse(trimmed.replace(/,\s*$/, ""));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("Expected a project object");
    }
    return parsed as Partial<Project>;
  } catch {
    const normalized = normalizeObjectLiteralToJson(trimmed);
    const parsed: unknown = JSON.parse(normalized);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("Expected a project object");
    }
    return parsed as Partial<Project>;
  }
}

