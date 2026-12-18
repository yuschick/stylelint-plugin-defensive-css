/**
 * Tokenize grid template value by splitting on whitespace outside of functions and brackets
 */
export function tokenizeGridValue(value: string): string[] {
  const tokens: string[] = [];
  let current = '';
  let depth = 0;
  let isInBrackets = false;

  for (const char of value) {
    if (char === '(') {
      depth++;
      current += char;
    } else if (char === ')') {
      depth--;
      current += char;
    } else if (char === '[') {
      isInBrackets = true;
      current += char;
    } else if (char === ']') {
      isInBrackets = false;
      current += char;
    } else if (char === ' ' && depth === 0 && !isInBrackets) {
      if (current.trim()) {
        tokens.push(current.trim());
        current = '';
      }
    } else {
      current += char;
    }
  }

  if (current.trim()) {
    tokens.push(current.trim());
  }

  return tokens;
}

/**
 * Check if a repeat() function contains named lines
 */
function hasNamedLinesInRepeat(repeatValue: string): boolean {
  // Extract content inside repeat()
  const match = repeatValue.match(/repeat\s*\(\s*[^,]+,\s*(.+)\s*\)/i);
  if (!match) {
    return false;
  }

  const content = match[1] ?? '';
  // Check if the content has at least one named line
  return /\[[^\]]+\]/.test(content);
}

/**
 * Check if a grid value is missing line names
 * A value is invalid if it contains track sizes without corresponding line names
 */
export function isValueInvalidForLineNames(value: string): boolean {
  if (!value || value.trim() === '') {
    return false;
  }

  const tokens = tokenizeGridValue(value);

  // If there are no tokens, nothing to validate
  if (tokens.length === 0) {
    return false;
  }

  // A subgrid adopts the parent grid's tracks and line names. It defines no track
  // sizes of its own, and anything following the keyword is an optional line-name list.
  if (tokens[0]?.toLowerCase() === 'subgrid') {
    return false;
  }

  // Check each token
  for (const [index, token] of tokens.entries()) {
    const isLineName = /^\[[^\]]+\]$/.test(token);
    const isRepeat = /^repeat\s*\(/i.test(token);

    if (isRepeat) {
      // Check if repeat has named lines inside it
      if (!hasNamedLinesInRepeat(token)) {
        return true; // Invalid - repeat without named lines
      }
    } else if (!isLineName) {
      // This is a track size - check if previous token was a line name
      if (index === 0) {
        return true; // Invalid - first token is a track without a preceding line name
      }

      const previousToken = tokens[index - 1] ?? '';
      const isPreviousLineName = /^\[[^\]]+\]$/.test(previousToken);

      if (!isPreviousLineName) {
        return true; // Invalid - track without preceding line name
      }
    }
  }

  return false;
}

/**
 * Parse grid shorthand to extract rows and columns values
 */
export function parseGridShorthand(value: string): {
  columns: string;
  rows: string;
} | null {
  const slashIndex = value.indexOf('/');

  if (slashIndex === -1) {
    return null;
  }

  return {
    columns: value.slice(slashIndex + 1).trim(),
    rows: value.slice(0, slashIndex).trim(),
  };
}

/**
 * Check if rows value should skip validation (e.g., single keyword value)
 */
export function shouldSkipRowsValidation(rowsValue: string): boolean {
  const tokens = tokenizeGridValue(rowsValue);
  const [firstToken = ''] = tokens;

  return (
    tokens.length === 1 &&
    !/^\[[^\]]+\]$/.test(firstToken) &&
    !/repeat\s*\(/i.test(firstToken)
  );
}
