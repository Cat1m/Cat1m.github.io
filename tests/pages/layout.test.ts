import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const css = (name: string) => readFileSync(join(process.cwd(), 'src/styles', name), 'utf8');

const WIDE = '@media screen and (min-width: 900px)';

function wideBlock(source: string): string {
  const start = source.indexOf(WIDE);
  if (start === -1) return '';
  let depth = 0;
  for (let i = source.indexOf('{', start); i < source.length; i++) {
    if (source[i] === '{') depth++;
    if (source[i] === '}' && --depth === 0) return source.slice(start, i + 1);
  }
  return '';
}

describe('wide screen layout', () => {
  it('wide screens put the page on a grey desk', () => {
    const block = wideBlock(css('global.css'));
    expect(block).toContain('background: var(--desk)');
    expect(block).toMatch(/\.page\s*\{[^}]*background: var\(--paper\)/);
    expect(block).toMatch(/\.page\s*\{[^}]*border: 1px solid var\(--sheet-edge\)/);
  });

  it('wide screens keep the text measure at 760px by adding the sheet padding', () => {
    const block = wideBlock(css('global.css'));
    expect(block).toContain('max-width: calc(var(--measure) + 2 * var(--sheet-pad))');
  });

  it('narrow screens and the base body stay plain white', () => {
    const source = css('global.css');
    const outside = source.replace(wideBlock(source), '');
    expect(outside).toMatch(/body\s*\{[^}]*background: var\(--paper\)/);
    expect(outside).not.toContain('--desk');
  });

  it('print never gets the desk, border or shadow', () => {
    const print = css('print.css');
    expect(print).not.toContain('--desk');
    expect(print).not.toContain('--sheet');
    expect(print).not.toContain('box-shadow');
  });
});
