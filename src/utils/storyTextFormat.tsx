import React from 'react';

const HIGHLIGHT_REGEX = /==([^=\n](?:[\s\S]*?[^=\n])?)==/g;

/**
 * Safely renders inline `==highlighted text==` syntax into React JSX `<mark>` elements.
 * Uses pure React nodes (zero raw HTML injection).
 */
export function renderHighlightedText(text: string): React.ReactNode {
  const source = String(text ?? '');
  if (!source.includes('==')) {
    return source;
  }

  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  HIGHLIGHT_REGEX.lastIndex = 0;
  while ((match = HIGHLIGHT_REGEX.exec(source)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(source.slice(lastIndex, match.index));
    }
    const inner = match[1];
    nodes.push(
      <mark
        key={`hl-${keyIdx++}`}
        className="bg-[#FEF08A]/80 text-[#1A242B] px-1 py-0.5 rounded-[2px] font-medium box-decoration-clone"
      >
        {inner}
      </mark>
    );
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < source.length) {
    nodes.push(source.slice(lastIndex));
  }

  return nodes.length > 0 ? nodes : source;
}

/**
 * Strips `==...==` highlight markers for plain-text previews, dropdown labels, and excerpts.
 */
export function stripHighlightMarkers(text: string): string {
  return String(text ?? '').replace(HIGHLIGHT_REGEX, '$1');
}

/**
 * Counts active `==...==` highlights in a text block.
 */
export function countHighlights(text: string): number {
  const source = String(text ?? '');
  if (!source.includes('==')) return 0;
  const matches = source.match(HIGHLIGHT_REGEX);
  return matches ? matches.length : 0;
}

/**
 * Removes redundant outer quotation marks so typographic quotes render cleanly once.
 */
export function stripWrappingQuotes(text: string): string {
  return String(text ?? '')
    .trim()
    .replace(/^[“”"']+|[“”"']+$/g, '')
    .trim();
}

/**
 * Determines the 1-based paragraph number where the cursor/selection currently sits.
 */
export function getParagraphIndexAtCursor(text: string, cursorPos: number): number {
  const safeText = String(text ?? '');
  const before = safeText.slice(0, Math.max(0, cursorPos));
  const parasBefore = before
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  return Math.max(1, parasBefore.length);
}

/**
 * Toggles `==...==` around the selected range inside a textarea (or inserts a placeholder if empty).
 * Returns the updated string and the new selection start/end to restore focus smoothly.
 */
export function computeHighlightToggle(
  currentValue: string,
  selectionStart: number,
  selectionEnd: number,
  placeholderText: string
): { nextValue: string; nextStart: number; nextEnd: number } {
  const value = String(currentValue ?? '');
  const start = Math.max(0, Math.min(value.length, selectionStart));
  const end = Math.max(start, Math.min(value.length, selectionEnd));

  if (start === end) {
    const inserted = `==${placeholderText}==`;
    const nextValue = value.slice(0, start) + inserted + value.slice(end);
    return {
      nextValue,
      nextStart: start + 2,
      nextEnd: start + 2 + placeholderText.length,
    };
  }

  const selected = value.slice(start, end);

  // Case 1: Selected text itself starts and ends with `==` -> unwrap
  if (selected.startsWith('==') && selected.endsWith('==') && selected.length > 4) {
    const unwrapped = selected.slice(2, -2);
    return {
      nextValue: value.slice(0, start) + unwrapped + value.slice(end),
      nextStart: start,
      nextEnd: start + unwrapped.length,
    };
  }

  // Case 2: Immediately surrounded by `==` outside the selection -> unwrap
  if (
    start >= 2 &&
    value.slice(start - 2, start) === '==' &&
    value.slice(end, end + 2) === '=='
  ) {
    return {
      nextValue: value.slice(0, start - 2) + selected + value.slice(end + 2),
      nextStart: start - 2,
      nextEnd: end - 2,
    };
  }

  // Case 3: Wrap selected text (preserving leading/trailing whitespace cleanly outside markers)
  const leadingSpaces = selected.match(/^\s*/)?.[0] || '';
  const trailingSpaces = selected.match(/\s*$/)?.[0] || '';
  const trimmed = selected.trim();
  if (!trimmed) {
    const inserted = `==${placeholderText}==`;
    const nextValue = value.slice(0, start) + inserted + value.slice(end);
    return {
      nextValue,
      nextStart: start + 2,
      nextEnd: start + 2 + placeholderText.length,
    };
  }

  // Avoid spanning blank paragraph breaks inside a single ==...== marker
  const safeInner = trimmed.replace(/\n\s*\n/g, '==\n\n==');
  const wrapped = `${leadingSpaces}==${safeInner}==${trailingSpaces}`;
  return {
    nextValue: value.slice(0, start) + wrapped + value.slice(end),
    nextStart: start + leadingSpaces.length + 2,
    nextEnd: start + leadingSpaces.length + 2 + safeInner.length,
  };
}
