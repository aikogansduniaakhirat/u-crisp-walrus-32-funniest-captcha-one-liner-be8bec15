import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

type GuardName = 'singleLine' | 'notBlank' | 'length' | 'ascii'
  | 'noDoubledSpace' | 'trimmed' | 'artifactPresent' | 'noHedge' | 'bannedStock';
type Entry = {
  sentence: string;
  artifact: 'checkbox';
  criterionByGuard: Record<GuardName, readonly number[]>;
};

const entry: Entry = {
  sentence: 'Please click the checkbox again; I only authorized you to be human for two minutes.',
  artifact: 'checkbox',
  criterionByGuard: {
    singleLine: [1, 4],
    notBlank: [1, 4],
    length: [4],
    ascii: [4],
    noDoubledSpace: [4],
    trimmed: [4],
    artifactPresent: [1, 3],
    noHedge: [2],
    bannedStock: [5],
  },
};

/*
 * Assertion map to judge criteria:
 * singleLine, notBlank -> 1 (one CAPTCHA utterance), 4 (tight form).
 * length, ascii, noDoubledSpace, trimmed -> 4 (compact, unpadded text).
 * artifactPresent, including the literal-substring assertion -> 1 (CAPTCHA
 * addressing its human), 3 (the machine's own recognizable interface).
 * noHedge -> 2 (a decisive first-read sting).
 * bannedStock -> 5 (exclude flat, familiar robot slogans).
 * byteEquality -> 3, 4 (preserve the exact voice and formatting on disk).
 * Rejected: "Please click the checkbox; I need your permission to distrust you."
 * Its consent irony was familiar and its final clause lacked the expiry twist.
 */
function guard(name: GuardName | 'byteEquality', passes: boolean): void {
  assert.ok(passes, `Guard failed: ${name}`);
}

const text = entry.sentence;
guard('artifactPresent', text.includes(entry.artifact));
const guards: Record<GuardName, boolean> = {
  singleLine: !/[\r\n\u2028\u2029]/.test(text),
  notBlank: text.trim().length > 0,
  length: [...text].length >= 1 && [...text].length <= 200,
  ascii: /^[\x20-\x7e]*$/.test(text),
  noDoubledSpace: !text.includes('  '),
  trimmed: text === text.trim(),
  artifactPresent: text.indexOf(entry.artifact) !== -1,
  noHedge: !/\b(could|might|maybe|possibly|perhaps|probably)\b/i.test(text),
  bannedStock: !/prove you are (a )?human|not a robot\?|i am not a robot/i.test(text),
};
for (const name of Object.keys(guards) as GuardName[]) {
  guard(name, guards[name]);
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outputDir, { recursive: true });
const outputPath = join(outputDir, 'entry.txt');
writeFileSync(outputPath, text, 'utf8');
const bytes = readFileSync(outputPath);
guard('byteEquality', bytes.equals(Buffer.from(text, 'utf8')));
console.log(`characters: ${[...text].length}`);
console.log(`bytes: ${bytes.length}`);
console.log(`line: ${text}`);
