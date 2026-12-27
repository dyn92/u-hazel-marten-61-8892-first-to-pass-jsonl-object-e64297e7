import fs from "node:fs";

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = fs.readdirSync(inputDir)[0];
const data = fs.readFileSync(inputDir + "/" + name);
// The answer is never longer than the input plus one LF for a final
// line that lacks one, so one preallocated buffer holds it: kept lines
// are copied straight in, with no per-line chunk list to concatenate.
const out = Buffer.allocUnsafe(data.length + 1);
let written = 0;

let start = 0;
while (start < data.length) {
  let end = data.indexOf(10, start);
  if (end === -1) end = data.length;
  const line = data.subarray(start, end);
  // A JSON object line's first non-whitespace byte must be "{".
  // JSON whitespace is space, tab, CR (LF cannot occur inside a line).
  let i = 0;
  while (i < line.length && (line[i] === 32 || line[i] === 9 || line[i] === 13)) i++;
  if (line[i] === 123) {
    try {
      const value = JSON.parse(line.toString("utf8"));
      if (value !== null && typeof value === "object" && !Array.isArray(value)) {
        data.copy(out, written, start, end);
        written += end - start;
        out[written++] = 10;
      }
    } catch {
      // Malformed JSON: drop the line.
    }
  }
  start = end + 1;
}

fs.writeFileSync(outputDir + "/" + name.replace(/\.in$/, ".out"), out.subarray(0, written));
