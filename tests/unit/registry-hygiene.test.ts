import { join } from 'node:path';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const REGISTRY = join(import.meta.dirname, '../../registry/new-york');

const COMPONENTS = [
  'sticky-scroll-cards/StickyScrollCard.vue',
  'sticky-scroll-cards/StickyScrollCards.vue',
  'orbit-card-stack/OrbitCardStack.vue',
  'orbit-card-stack/OrbitCardStackPortrait.vue',
  'card-swap/CardSwap.vue',
];

const FLOOR_PX = 12;

// Same shape as the doctor's design rules that stay on in consumer apps
// (geolith keeps them on for app/components/ui/**).
const DEFAULT_PALETTE =
  /(?:^|[\s:'"`])(?:bg|text|border|ring|shadow|from|via|to|accent|caret|fill|stroke|outline|decoration|divide|ring-offset|placeholder)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}\b/;
const RAW_HEX = /#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})\b/i;

function read(file: string): string {
  return readFileSync(join(REGISTRY, file), 'utf8');
}

function templateOf(source: string): string {
  const start = source.indexOf('<template>');
  const end = source.lastIndexOf('</template>');
  return start === -1 || end === -1 ? '' : source.slice(start, end);
}

function textSizes(source: string): Array<{ raw: string; px: number }> {
  const sizes: Array<{ raw: string; px: number }> = [];
  for (const match of source.matchAll(/text-\[(\d+(?:\.\d+)?)(px|rem)\]/g)) {
    const value = Number(match[1]);
    sizes.push({
      raw: match[0],
      px: match[2] === 'rem' ? value * 16 : value,
    });
  }
  for (const match of source.matchAll(
    /font-size:\s*(\d+(?:\.\d+)?)(px|rem)/g,
  )) {
    const value = Number(match[1]);
    sizes.push({
      raw: match[0],
      px: match[2] === 'rem' ? value * 16 : value,
    });
  }
  return sizes;
}

describe('the 12 px text floor in the previewed registry components', () => {
  it.each(COMPONENTS)('%s has no text under 12 px', (file) => {
    const below = textSizes(read(file)).filter((size) => size.px < FLOOR_PX);
    expect(below).toEqual([]);
  });
});

describe('the doctor design rules that consumers keep on', () => {
  it.each(COMPONENTS)('%s uses no default Tailwind palette', (file) => {
    const template = templateOf(read(file));
    expect(template).not.toMatch(DEFAULT_PALETTE);
  });

  it.each(COMPONENTS)('%s embeds no raw hex colour in its template', (file) => {
    const template = templateOf(read(file));
    expect(template).not.toMatch(RAW_HEX);
  });

  it('card-swap keys its cards from the item, not the loop index', () => {
    const template = templateOf(read('card-swap/CardSwap.vue'));
    expect(template).not.toMatch(/:key="index"/);
    expect(template).toMatch(/:key="card\.key"/);
  });

  it('sticky-scroll-cards passes a stable range prop', () => {
    const template = templateOf(
      read('sticky-scroll-cards/StickyScrollCards.vue'),
    );
    expect(template).not.toMatch(/:range="\[/);
    expect(template).toMatch(/:range="view\.range"/);
  });
});
