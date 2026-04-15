import { FONTS, COLUMNS, PAGE_WIDTH, PAGE_HEIGHT } from '@tang/shared';
import type { NewspaperPage, Article } from '@tang/shared';
import type { LayoutBlock } from './content-types';

const MARGIN = 80;
const COLUMN_GAP = 24;
const SECTION_HEADER_HEIGHT = 120;
const HEADLINE_MIN_HEIGHT = 80;
const BODY_LINE_HEIGHT = 22;
const BODY_FONT_SIZE = 14;
const HEADLINE_FONT_SIZE = 32;
const SUBHEAD_FONT_SIZE = 18;
const BYLINE_FONT_SIZE = 11;

/**
 * Renders a newspaper page to an offscreen canvas.
 * This is the bridge between content data and Three.js textures.
 */
export function renderPageToCanvas(
  ctx: CanvasRenderingContext2D,
  page: NewspaperPage | undefined,
  width: number,
  height: number
): void {
  // Paper background
  ctx.fillStyle = '#f5f0e1';
  ctx.fillRect(0, 0, width, height);

  if (!page) {
    // Blank page
    drawCenteredText(ctx, 'The Tang Newspaper', width / 2, height / 2, {
      font: `bold 48px ${FONTS.headline}`,
      color: '#dcc9a9',
    });
    return;
  }

  const numColumns = COLUMNS[page.sectionSlug as keyof typeof COLUMNS] || 3;
  const contentWidth = width - MARGIN * 2;
  const colWidth = (contentWidth - COLUMN_GAP * (numColumns - 1)) / numColumns;

  let y = MARGIN;

  // Draw section header
  for (const block of page.blocks) {
    if (block.type === 'section-header') {
      y = drawSectionHeader(ctx, block.name, block.icon, width, y);
      y += 20;
    }
  }

  // Draw column rules
  for (let i = 1; i < numColumns; i++) {
    const x = MARGIN + i * (colWidth + COLUMN_GAP) - COLUMN_GAP / 2;
    ctx.strokeStyle = '#dcc9a9';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, height - MARGIN);
    ctx.stroke();
  }

  // Layout articles into columns
  let currentCol = 0;
  let colY = y;

  const articleBlocks = page.blocks.filter(
    (b) => b.type === 'headline'
  );

  for (const block of articleBlocks) {
    if (block.type !== 'headline' || !block.article) continue;

    const article = block.article;
    const isWideHeadline = block.columns >= numColumns;
    const headlineWidth = isWideHeadline
      ? contentWidth
      : colWidth * Math.min(block.columns, numColumns - currentCol) +
        COLUMN_GAP * (Math.min(block.columns, numColumns - currentCol) - 1);
    const headlineX = isWideHeadline
      ? MARGIN
      : MARGIN + currentCol * (colWidth + COLUMN_GAP);

    // Draw headline
    const headlineY = drawHeadline(
      ctx,
      article.title,
      headlineX,
      colY,
      headlineWidth
    );

    // Draw subtitle
    let currentY = headlineY + 8;
    if (article.subtitle) {
      currentY = drawSubtitle(ctx, article.subtitle, headlineX, currentY, headlineWidth);
      currentY += 4;
    }

    // Draw byline
    currentY = drawByline(ctx, article.byline, headlineX, currentY, headlineWidth);
    currentY += 12;

    // Draw ornamental rule under byline
    ctx.strokeStyle = '#c4a882';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(headlineX, currentY);
    ctx.lineTo(headlineX + headlineWidth, currentY);
    ctx.stroke();
    currentY += 12;

    // Draw body text in columns
    if (isWideHeadline) {
      // Multi-column body text
      currentY = drawMultiColumnBody(
        ctx,
        article.body,
        MARGIN,
        currentY,
        colWidth,
        numColumns,
        COLUMN_GAP,
        height - MARGIN
      );
      currentCol = 0;
      colY = currentY + 24;
    } else {
      // Single column body text
      currentY = drawBody(
        ctx,
        article.body,
        headlineX,
        currentY,
        colWidth,
        height - MARGIN - currentY
      );

      colY = currentY + 20;
      currentCol = (currentCol + block.columns) % numColumns;
      if (currentCol === 0) colY = y; // Wrap to next row
    }

    // Stop if we've run out of page
    if (colY > height - MARGIN - 100) break;
  }

  // Page border
  ctx.strokeStyle = '#c4a882';
  ctx.lineWidth = 2;
  ctx.strokeRect(MARGIN / 2, MARGIN / 2, width - MARGIN, height - MARGIN);
}

function drawSectionHeader(
  ctx: CanvasRenderingContext2D,
  name: string,
  icon: string | null,
  pageWidth: number,
  y: number
): number {
  const centerX = pageWidth / 2;

  // Decorative rules
  ctx.strokeStyle = '#704214';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(MARGIN, y);
  ctx.lineTo(pageWidth - MARGIN, y);
  ctx.stroke();

  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.moveTo(MARGIN, y + 4);
  ctx.lineTo(pageWidth - MARGIN, y + 4);
  ctx.stroke();

  y += 20;

  // Section name
  ctx.font = `bold 28px ${FONTS.headline}`;
  ctx.fillStyle = '#1a1a1a';
  ctx.textAlign = 'center';
  const text = icon ? `${icon} ${name}` : name;
  ctx.fillText(text, centerX, y + 28);
  ctx.textAlign = 'left';

  y += 40;

  // Bottom rules
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.moveTo(MARGIN, y);
  ctx.lineTo(pageWidth - MARGIN, y);
  ctx.stroke();

  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(MARGIN, y + 4);
  ctx.lineTo(pageWidth - MARGIN, y + 4);
  ctx.stroke();

  return y + 8;
}

function drawHeadline(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number
): number {
  ctx.font = `bold ${HEADLINE_FONT_SIZE}px ${FONTS.headline}`;
  ctx.fillStyle = '#1a1a1a';

  return wrapText(ctx, text, x, y + HEADLINE_FONT_SIZE, maxWidth, HEADLINE_FONT_SIZE * 1.2);
}

function drawSubtitle(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number
): number {
  ctx.font = `italic ${SUBHEAD_FONT_SIZE}px ${FONTS.body}`;
  ctx.fillStyle = '#333333';

  return wrapText(ctx, text, x, y + SUBHEAD_FONT_SIZE, maxWidth, SUBHEAD_FONT_SIZE * 1.3);
}

function drawByline(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number
): number {
  ctx.font = `${BYLINE_FONT_SIZE}px ${FONTS.caption}`;
  ctx.fillStyle = '#704214';
  const bylineText = `By ${text.toUpperCase()}`;
  ctx.fillText(bylineText, x, y + BYLINE_FONT_SIZE, maxWidth);
  return y + BYLINE_FONT_SIZE + 4;
}

function drawBody(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  maxHeight: number
): number {
  ctx.font = `${BODY_FONT_SIZE}px ${FONTS.body}`;
  ctx.fillStyle = '#1a1a1a';

  return wrapText(ctx, text, x, y + BODY_FONT_SIZE, maxWidth, BODY_LINE_HEIGHT, maxHeight);
}

function drawMultiColumnBody(
  ctx: CanvasRenderingContext2D,
  text: string,
  startX: number,
  startY: number,
  colWidth: number,
  numColumns: number,
  colGap: number,
  maxY: number
): number {
  ctx.font = `${BODY_FONT_SIZE}px ${FONTS.body}`;
  ctx.fillStyle = '#1a1a1a';

  const words = text.split(/\s+/);
  let wordIndex = 0;
  let maxUsedY = startY;

  for (let col = 0; col < numColumns && wordIndex < words.length; col++) {
    const x = startX + col * (colWidth + colGap);
    let y = startY + BODY_FONT_SIZE;
    let line = '';

    while (wordIndex < words.length && y < maxY) {
      const testLine = line ? `${line} ${words[wordIndex]}` : words[wordIndex];
      const metrics = ctx.measureText(testLine);

      if (metrics.width > colWidth && line) {
        ctx.fillText(line, x, y);
        y += BODY_LINE_HEIGHT;
        line = words[wordIndex];
      } else {
        line = testLine;
      }
      wordIndex++;
    }

    if (line) {
      ctx.fillText(line, x, y);
      y += BODY_LINE_HEIGHT;
    }

    maxUsedY = Math.max(maxUsedY, y);
  }

  return maxUsedY;
}

function drawCenteredText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  options: { font: string; color: string }
): void {
  ctx.font = options.font;
  ctx.fillStyle = options.color;
  ctx.textAlign = 'center';
  ctx.fillText(text, x, y);
  ctx.textAlign = 'left';
}

/**
 * Word-wrap text and draw it, returning the final Y position.
 */
function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxHeight?: number
): number {
  const paragraphs = text.split('\n\n');
  let currentY = y;

  for (const paragraph of paragraphs) {
    const words = paragraph.replace(/\n/g, ' ').split(/\s+/);
    let line = '';

    for (const word of words) {
      if (maxHeight && currentY - y > maxHeight) return currentY;

      const testLine = line ? `${line} ${word}` : word;
      const metrics = ctx.measureText(testLine);

      if (metrics.width > maxWidth && line) {
        ctx.fillText(line, x, currentY);
        currentY += lineHeight;
        line = word;
      } else {
        line = testLine;
      }
    }

    if (line) {
      ctx.fillText(line, x, currentY);
      currentY += lineHeight;
    }

    // Paragraph spacing
    currentY += lineHeight * 0.3;
  }

  return currentY;
}
