export interface ParsedTag {
  name: string;
  attributes: Array<{ name: string; value: string }>;
}

/**
 * Lightweight, real state-machine tokenizer for HTML, JSX, TSX, Vue, Svelte, and Astro opening tags.
 * Handles quoted strings, nested JSX brace expressions (e.g. href={getUrl({ a: 1 })}),
 * and skips comments as well as <script> / <style> blocks.
 */
export function parseMarkupTags(source: string): ParsedTag[] {
  const tags: ParsedTag[] = [];
  const len = source.length;
  let i = 0;

  while (i < len) {
    // Skip HTML comments
    if (source.startsWith('<!--', i)) {
      const end = source.indexOf('-->', i + 4);
      i = end === -1 ? len : end + 3;
      continue;
    }

    // Skip JSX comments {/* ... */}
    if (source.startsWith('{/*', i)) {
      const end = source.indexOf('*/}', i + 3);
      i = end === -1 ? len : end + 3;
      continue;
    }

    if (source[i] !== '<') {
      i++;
      continue;
    }

    // Check opening tag name: <a, <button, <Link, etc. (ignore closing </...>, <!DOCTYPE>, <=, etc.)
    const nextChar = source[i + 1];
    if (!nextChar || !/[A-Za-z]/.test(nextChar)) {
      i++;
      continue;
    }

    // Avoid TypeScript generic type params like Array<string> or Foo<Bar> preceded by identifier/type char
    const prevNonSpaceIdx = i - 1;
    if (prevNonSpaceIdx >= 0 && /[A-Za-z0-9_$]/.test(source[prevNonSpaceIdx]!)) {
      i++;
      continue;
    }

    let j = i + 1;
    while (j < len && /[A-Za-z0-9_.:-]/.test(source[j]!)) {
      j++;
    }
    const tagName = source.slice(i + 1, j);
    const lowerTag = tagName.toLowerCase();

    // Parse attributes until unquoted '>' or '/>'
    const attributes: Array<{ name: string; value: string }> = [];
    let aborted = false;

    while (j < len) {
      while (j < len && /\s/.test(source[j]!)) j++;
      if (j >= len) {
        aborted = true;
        break;
      }
      if (source[j] === '>') {
        j++;
        break;
      }
      if (source[j] === '/' && source[j + 1] === '>') {
        j += 2;
        break;
      }

      // JSX spread {...props}
      if (source[j] === '{') {
        let depth = 1;
        j++;
        while (j < len && depth > 0) {
          const ch = source[j]!;
          if (ch === '"' || ch === "'" || ch === '`') {
            j = skipStringLiteral(source, j);
            continue;
          }
          if (ch === '{') depth++;
          else if (ch === '}') depth--;
          j++;
        }
        continue;
      }

      // Attribute name (including Vue/Svelte/Angular directives like @click, v-on:click, on:click)
      if (!/[A-Za-z0-9_:@.-]/.test(source[j]!)) {
        // Likely a TypeScript comparison/generic rather than a real tag
        aborted = true;
        break;
      }

      const nameStart = j;
      while (j < len && /[A-Za-z0-9_:@.-]/.test(source[j]!)) j++;
      const attrName = source.slice(nameStart, j);

      while (j < len && /\s/.test(source[j]!)) j++;

      let attrValue = '';
      if (source[j] === '=') {
        j++;
        while (j < len && /\s/.test(source[j]!)) j++;
        if (j < len && (source[j] === '"' || source[j] === "'")) {
          const quote = source[j]!;
          j++;
          const valStart = j;
          while (j < len && source[j] !== quote) {
            if (source[j] === '\\' && j + 1 < len) j += 2;
            else j++;
          }
          attrValue = source.slice(valStart, j);
          if (j < len) j++;
        } else if (j < len && source[j] === '{') {
          const valStart = j;
          let depth = 1;
          j++;
          while (j < len && depth > 0) {
            const ch = source[j]!;
            if (ch === '"' || ch === "'" || ch === '`') {
              j = skipStringLiteral(source, j);
              continue;
            }
            if (ch === '{') depth++;
            else if (ch === '}') depth--;
            j++;
          }
          attrValue = source.slice(valStart, j).replace(/\s+/g, ' ').trim();
        } else {
          const valStart = j;
          while (j < len && !/[\s>]/.test(source[j]!)) j++;
          attrValue = source.slice(valStart, j);
        }
      }

      if (attrName) {
        attributes.push({ name: attrName, value: attrValue });
      }
    }

    if (aborted) {
      i++;
      continue;
    }

    tags.push({ name: tagName, attributes });
    i = j;

    // Skip raw text inside <style> and <script> elements in HTML/Vue/Svelte
    if (lowerTag === 'style' || lowerTag === 'script') {
      const closeRegex = new RegExp(`</${lowerTag}\\s*>`, 'i');
      const rest = source.slice(i);
      const closeMatch = rest.match(closeRegex);
      if (closeMatch && closeMatch.index !== undefined) {
        i += closeMatch.index + closeMatch[0].length;
      }
    }
  }

  return tags;
}

function skipStringLiteral(source: string, start: number): number {
  const quote = source[start]!;
  let i = start + 1;
  while (i < source.length) {
    if (source[i] === '\\' && i + 1 < source.length) {
      i += 2;
      continue;
    }
    if (source[i] === quote) {
      return i + 1;
    }
    i++;
  }
  return source.length;
}
