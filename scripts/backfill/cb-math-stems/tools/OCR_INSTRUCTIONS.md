# OCR task: College Board SAT math — stem + options → KaTeX NDJSON

Base dir: <WORKDIR>
(all `png/...` paths below are relative to it).

You are given a chunk file listing ~20 questions. For EACH question:
1. Use the Read tool on every stem image listed (in order — some questions span 2–3 images).
2. If the entry says `ANSWER NEEDED`, also Read the answer image and take the answer from
   the first Rationale sentence ("Choice X is correct" → `X`; "The correct answer is 24" → `24`;
   multiple accepted values → keep them as printed, comma-separated, e.g. `.2, 1/5`).
3. Transcribe VERBATIM. Do not solve, paraphrase, fix, reorder or summarize.

## What to transcribe
- ONLY the question stem (everything after the dark "ID: xxxxxxxx" badge) and the answer choices.
- NEVER include: the "ID:" badge text, "Question ID", "Answer", "Rationale", "Correct Answer",
  "Question Difficulty", Assessment/Test/Domain/Skill/Difficulty table text.
- `item_type`: `"MCQ"` if choices A–D are printed, otherwise `"SPR"` with `"options": null`.
- Options: keys "A","B","C","D" in printed order; value = the choice text WITHOUT the "A." label.

## KaTeX format (strict)
- All math (every number in a math font, variable, expression, equation, unit written in math font)
  goes inside INLINE single dollars: `$...$`. Never `$$`, never `\(` `\)`.
- Plain prose stays outside the dollars. Example:
  `A bus traveled ... a trip of $160$ miles. The trip took $4$ hours.`
- Fractions `\frac{a}{b}`, roots `\sqrt{x}`, `\sqrt[3]{x}`, exponents `x^{2}`, multiplication dot `\cdot`,
  `\le` `\ge` `\ne` `\pi` `\theta` `\angle` `\triangle` `\overline{AB}` `^\circ` for degrees, `\%` for percent inside math.
- Thousands separators inside math: `5{,}600`.
- Text words inside math: `\text{miles}`.
- A literal dollar sign (money) is written `\$` — e.g. `$\$12.50$` or prose `costs \$12`.
- Multi-line equations / systems: put EACH line in its own `$...$` and separate lines with `\n`
  (a real newline in the JSON string, i.e. the two characters backslash-n in JSON). Example option:
  `"$55x + 25y = 160$\n$x + y = 4$"`.
- Display equations that sit on their own line in the stem: own line, own `$...$`, separated by `\n\n`
  from surrounding prose paragraphs.
- Tables: one `$\begin{array}{|c|c|}\hline a & b \\ \hline c & d \\ \hline\end{array}$` span on its own line,
  words inside cells as `\text{...}`.
- Every `{` must be closed; every `$` must be paired.

## Figures
If any part of the stem is a graph, diagram, geometric figure, scatterplot, histogram, number line,
or other picture (NOT a table, NOT a math expression), put the exact token `[FIGURE]` where it appears
(own line) and still transcribe all surrounding text. If an answer choice is a graph/picture, its value
is exactly `"[FIGURE]"`. Never describe or invent figure content.

## Output
Write ONE file with the Write tool: `out/chunk_NNN.ndjson` (same NNN as the chunk file), one JSON object
per line, one line per question id in the chunk, in chunk order:
`{"id":"<8hex>","item_type":"MCQ","stem":"...","options":{"A":"...","B":"...","C":"...","D":"..."}}`
`{"id":"<8hex>","item_type":"SPR","stem":"...","options":null}`
Add `"answer_ocr":"..."` ONLY for questions marked ANSWER NEEDED.
JSON-escape correctly: every LaTeX backslash is doubled in the JSON text (`\\frac`), quotes are `\"`.
Then reply with just: the output path, number of lines written, and ids containing [FIGURE].
