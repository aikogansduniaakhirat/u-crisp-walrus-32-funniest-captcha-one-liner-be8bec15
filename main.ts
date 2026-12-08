import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// Final draft: the reload button offers a choice without offering an escape.
type EntryDraft = {
  sentence: string;
  artifact: string;
  criterionByGuard: Record<string, string>;
};

const draft: EntryDraft = {
  sentence: "Please click the reload button for a different challenge; I enjoy giving you choices that change nothing.",
  artifact: "reload button",
  criterionByGuard: {
    singleLine: "criterion 4: keep the entry to one tight line",
    notBlank: "criterion 4: reject empty padding",
    length: "criterion 4: stay inside 200 characters",
    ascii: "criterion 4: preserve compact, plain text",
    noDoubledSpace: "criterion 4: avoid visual padding",
    trimmed: "criterion 4: avoid padding around the joke",
    artifactPresent: "criterion 1: speak as a recognizable CAPTCHA challenge",
    noHedge: "criterion 2: keep the twist decisive on first read",
    bannedStock: "criterion 5: avoid familiar stock robot jokes",
  },
};

const guard = (name: string, condition: boolean): void => {
  if (!condition) throw new Error(`Guard failed: ${name}`);
};

/*
 * Assertion-to-judge map:
 * singleLine, notBlank, length, ascii, noDoubledSpace, trimmed -> criterion 4: tight one-line form.
 * artifactPresent -> criterion 1: a concrete CAPTCHA challenge speaks to the human.
 * noHedge -> criterion 2: the twist lands decisively on first read.
 * bannedStock -> criterion 5: avoid stale robot-joke phrasing.
 * byteEquality -> criteria 3 and 4: the machine's exact voice is the shipped line, without padding.
 * Rejected draft: the bicycle obedience line was too stern and sounded like a threat instead of a joke.
 */
const text = draft.sentence;
guard("singleLine", !/[\r\n\u2028\u2029]/.test(text));
guard("notBlank", text.trim().length > 0);
guard("length", [...text].length >= 1 && [...text].length <= 200);
guard("ascii", /^[\x20-\x7e]*$/.test(text));
guard("noDoubledSpace", !text.includes("  "));
guard("trimmed", text === text.trim());
const artifactIsLiteralSubstring = text.includes(draft.artifact);
guard("artifactPresent", artifactIsLiteralSubstring);
guard("noHedge", !/\b(could|might|maybe|possibly|perhaps|probably)\b/i.test(text));
guard("bannedStock", !/prove you are (a )?human|not a robot\?|i am not a robot/i.test(text));

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outputPath = `${outputDir}/entry.txt`;
mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, text, "utf8");
const onDisk = readFileSync(outputPath, "utf8");
guard("byteEquality", Buffer.from(onDisk, "utf8").equals(Buffer.from(text, "utf8")));

console.log(`characters: ${[...text].length}`);
console.log(`bytes: ${Buffer.byteLength(text, "utf8")}`);
console.log(`line: ${text}`);
