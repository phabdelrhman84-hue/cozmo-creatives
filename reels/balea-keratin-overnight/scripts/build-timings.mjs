// يقرأ مدة كل ملف صوت في public/vo/<id>.mp3 ويكتب src/voTimings.json
// لو الملف مش موجود بيحط مدة تقديرية (عشان نقدر نشتغل على المونتاج قبل الصوت)
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
const seg = JSON.parse(readFileSync("scripts/segments.json", "utf8")).segments;
const out = {};
for (const [id, text] of Object.entries(seg)) {
  const f = `public/vo/${id}.mp3`;
  if (existsSync(f)) {
    const d = parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString());
    out[id] = { duration: +d.toFixed(3), file: `vo/${id}.mp3` };
  } else {
    out[id] = { duration: +(text.replace(/\s+/g, "").length / 15 + 0.3).toFixed(2), file: null };
  }
}
writeFileSync("src/voTimings.json", JSON.stringify(out, null, 2));
console.log(out);
