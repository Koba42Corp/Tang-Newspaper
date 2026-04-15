/**
 * Pretext engine wrapper.
 *
 * Pretext (@chenglou/pretext) provides two-phase text layout:
 * - Cold path: prepare(text, font) - analyze text once per content change
 * - Hot path: layout(handle, width, lineHeight) - pure arithmetic, microseconds
 *
 * This wrapper bridges pretext into the newspaper's paginator and canvas renderer.
 *
 * Note: @chenglou/pretext is loaded dynamically since it may not be available
 * in all environments (SSR). The layout engine falls back to canvas measureText
 * when pretext is not available.
 */

export interface TextMeasurement {
  height: number;
  lineCount: number;
  lines?: Array<{
    text: string;
    x: number;
    y: number;
    width: number;
  }>;
}

interface PretextHandle {
  // Opaque handle from pretext.prepare()
  _handle: unknown;
}

let pretextModule: {
  prepare: (text: string, font: string, options?: Record<string, string>) => unknown;
  layout: (handle: unknown, width: number, lineHeight: number) => { height: number; lineCount: number };
  layoutWithLines: (
    handle: unknown,
    width: number,
    lineHeight: number
  ) => {
    height: number;
    lineCount: number;
    lines: Array<{ text: string; x: number; y: number; width: number }>;
  };
} | null = null;

let pretextLoadPromise: Promise<void> | null = null;

async function loadPretext(): Promise<void> {
  if (pretextModule) return;
  if (pretextLoadPromise) return pretextLoadPromise;

  pretextLoadPromise = (async () => {
    try {
      // Dynamic import of @chenglou/pretext
      const mod = await import('@chenglou/pretext' as string);
      pretextModule = mod;
    } catch {
      console.warn(
        'Pretext not available, falling back to canvas text measurement'
      );
      pretextModule = null;
    }
  })();

  return pretextLoadPromise;
}

/**
 * Prepare text for layout (cold path).
 * Call once per text content change.
 */
export function prepareText(
  text: string,
  font: string
): PretextHandle | null {
  if (!pretextModule) return null;

  const handle = pretextModule.prepare(text, font, {
    whiteSpace: 'normal',
    wordBreak: 'normal',
  });

  return { _handle: handle };
}

/**
 * Layout text at a given width (hot path).
 * Pure arithmetic, runs in microseconds.
 */
export function layoutText(
  handle: PretextHandle | null,
  width: number,
  lineHeight: number
): TextMeasurement {
  if (!handle || !pretextModule) {
    // Fallback: estimate based on character count
    return estimateLayout('', width, lineHeight);
  }

  const result = pretextModule.layout(handle._handle, width, lineHeight);
  return {
    height: result.height,
    lineCount: result.lineCount,
  };
}

/**
 * Layout with per-line data (for canvas rendering).
 */
export function layoutTextWithLines(
  handle: PretextHandle | null,
  width: number,
  lineHeight: number
): TextMeasurement {
  if (!handle || !pretextModule) {
    return estimateLayout('', width, lineHeight);
  }

  const result = pretextModule.layoutWithLines(handle._handle, width, lineHeight);
  return {
    height: result.height,
    lineCount: result.lineCount,
    lines: result.lines,
  };
}

/**
 * Fallback estimation when pretext is not available.
 * Uses average characters per line based on font size / width.
 */
function estimateLayout(
  text: string,
  width: number,
  lineHeight: number
): TextMeasurement {
  // Rough: ~7px per character at 14px font
  const charsPerLine = Math.floor(width / 7);
  const words = text.split(/\s+/);
  let lineCount = 1;
  let currentLineLength = 0;

  for (const word of words) {
    if (currentLineLength + word.length + 1 > charsPerLine) {
      lineCount++;
      currentLineLength = word.length;
    } else {
      currentLineLength += word.length + 1;
    }
  }

  return {
    height: lineCount * lineHeight,
    lineCount,
  };
}

/**
 * Measure text height for pagination.
 * This is the primary entry point for the paginator.
 */
export function measureTextHeight(
  text: string,
  font: string,
  width: number,
  lineHeight: number
): number {
  const handle = prepareText(text, font);
  if (handle) {
    const result = layoutText(handle, width, lineHeight);
    return result.height;
  }

  // Fallback
  return estimateLayout(text, width, lineHeight).height;
}

// Initialize pretext on module load (non-blocking)
if (typeof window !== 'undefined') {
  loadPretext();
}

export { loadPretext };
