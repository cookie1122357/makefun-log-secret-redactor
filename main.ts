// Log secret redactor: mask API keys, emails and card numbers in the one
// log under /input, in the brief's order, leaving every other byte as it
// was. The three passes are the brief's own regular expressions applied
// to the whole text, keys first, then emails on the key-masked text,
// then cards on the result, so a match an earlier pass writes (or the
// boundary it creates) is exactly what the later passes see.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const KEYS = /(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g;
const EMAILS = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const CARDS = /\b(?:\d{4}[- ]?){3}\d{4}\b/g;

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const name = readdirSync(inDir).find((f) => f.endsWith('.in'));
const text = readFileSync(inDir + '/' + name, 'utf8');
const masked = text
  .replace(KEYS, '[KEY]')
  .replace(EMAILS, '[EMAIL]')
  .replace(CARDS, '[CARD]');

mkdirSync(outDir, { recursive: true });
writeFileSync(outDir + '/' + name.slice(0, -3) + '.out', masked, 'utf8');
