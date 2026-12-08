# Audit: is the stored (prod) question the same question as the official PDF question?

Inputs: a file `judge/pdf_N.jsonl` (one official question per line: id, pdf_stem, pdf_options).
1. Load the tool: ToolSearch query "select:mcp__Supabase__execute_sql".
2. Fetch the stored versions for ALL ids in your file in one read-only query (project_id "hncolwkccbbjkfithhlo"):
   `SELECT id, stem, options FROM cb_questions WHERE section='M' AND id IN ('id1','id2',...) ORDER BY id;`
   Never run anything except this SELECT.
3. For each id compare stored vs official and decide:
   - SAME: the same question. Same given values/equations/data and the same thing asked, even if the wording is paraphrased,
     the stored stem describes a figure/graph/table in words where the PDF shows [FIGURE], the stored stem is missing some
     math, or the formatting differs. Options with the same values in any order also count as SAME.
   - DIFFERENT: a different question. Any different given number, equation, table data, function, or a different quantity
     asked (e.g. stored asks for x, official asks for y; stored uses 130, official 160). Same topic is not enough.
   - UNCLEAR: you genuinely cannot tell (e.g. both are mostly figure descriptions).
   Do not solve the problems. Compare the givens and the ask.
4. Write `judge/out_N.ndjson` (Write tool), one line per id in input order:
   `{"id":"<id>","verdict":"SAME|DIFFERENT|UNCLEAR","reason":"<= 15 words naming the decisive difference or match"}`
Reply with only the output path and the counts per verdict. Do not use Bash. Write no other file.
