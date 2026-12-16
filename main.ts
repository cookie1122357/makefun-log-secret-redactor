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

// Work on the bytes through a latin1 view instead of decoding UTF-8:
// every character the patterns name is ASCII, no match can hold a byte
// above 127, and such a byte is a non-word character to these regexes
// exactly as the non-ASCII character it belongs to is, so the masked
// bytes are identical either way (checked against the decoded-text
// version on the public examples and generated edge cases) while a
// megabyte of log is never decoded and re-encoded. Writing the string
// back as latin1 returns each untouched byte as it was, CR LF included.
let text = readFileSync(inDir + '/' + name, 'latin1');
// Every key prefix ends in "k_" and every email holds "@", so a log
// without one of those markers cannot match that pass at all.
if (text.includes('k_')) text = text.replace(KEYS, '[KEY]');
if (text.includes('@')) text = text.replace(EMAILS, '[EMAIL]');
text = text.replace(CARDS, '[CARD]');

mkdirSync(outDir, { recursive: true });
writeFileSync(outDir + '/' + name.slice(0, -3) + '.out', text, 'latin1');
