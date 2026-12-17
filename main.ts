import fs from "node:fs";
import path from "node:path";

// IBAN mod-97, entrypoint main.ts run by Node 22: strip
// spaces, uppercase, shape check, rotate first 4 chars to
// the end and fold A-Z as 10-35, remainder must be 1.
const SHAPE = /^[A-Z]{2}\d{2}[A-Z0-9]+$/;

// Country code is the first two letters when present, else XX,
// even when the rest of the candidate is invalid. Length and
// shape are checked before the mod-97 fold runs.
export function checkLine(line) {
  const s = line.replace(/ /g, "").toUpperCase();
  const cc =
    s.length >= 2 && s[0] >= "A" && s[0] <= "Z" && s[1] >= "A" && s[1] <= "Z"
      ? s.slice(0, 2)
      : "XX";
  if (s.length < 15 || s.length > 34 || !SHAPE.test(s)) {
    return cc + " INVALID";
  }
  const rotated = s.slice(4) + s.slice(0, 4);
  let rem = 0;
  for (let i = 0; i < rotated.length; i++) {
    const code = rotated.charCodeAt(i);
    if (code >= 65) {
      const v = code - 55;
      rem = (rem * 10 + ((v / 10) | 0)) % 97;
      rem = (rem * 10 + (v % 10)) % 97;
    } else {
      rem = (rem * 10 + (code - 48)) % 97;
    }
  }
  return cc + (rem === 1 ? " VALID" : " INVALID");
}

export function solve(text) {
  const lines = text.split("\n");
  if (lines.length > 0 && lines[lines.length - 1] === "") lines.pop();
  return lines.map((line) => checkLine(line.replace(/\r$/, ""))).join("\n") + "\n";
}

function main() {
  let inputs = [];
  try {
    inputs = fs
      .readdirSync("/input")
      .filter((name) => name.endsWith(".in"))
      .sort();
  } catch {
    inputs = [];
  }
  if (inputs.length > 0) {
    fs.mkdirSync("/output", { recursive: true });
    for (const name of inputs) {
      const raw = fs.readFileSync(path.join("/input", name), "utf8");
      fs.writeFileSync(path.join("/output", name.slice(0, -3) + ".out"), solve(raw));
    }
  } else {
    process.stdout.write(solve(fs.readFileSync(0, "utf8")));
  }
}

main();
