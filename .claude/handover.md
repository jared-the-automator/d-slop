# d-slop state — 2026-12-22

## Live
- Cloudflare KV `rules` = **v6** (worker d-slop-rules.jared-the-automator.workers.dev). Clients refresh every 24 h.
- v6 test split, engine2 at 0.25: human FP 0.6% blocks / 3.3% pages; AI recall 25.5% of docs.
  By source: Gemini chat 45%, GPT chat 33%, open models 27%, Claude chat 12%, Dec 2026 PR text 0–3%.
- Gate: `config/eval-gate.json` (minAiDoc 0.20; FP limits 1% blocks / 5% pages). Live v4 fails it.

## Pipeline
- `validate.yml` (dispatch or called by weekly `discover.yml`): fetch corpus → validate → gate → commit → KV push if repo version > KV.
- Phrase review uses Gemini 3.1 Flash-Lite, free tier, repo secret `GEMINI_API_KEY` (`scripts/lib/gemini.mjs`).
  The prompt asks for kept phrases copied back; positional booleans misaligned. A failed review adds nothing and keeps candidates queued.
- `ANTHROPIC_API_KEY` repo secret is unused (that account has no credit).

## Eval corpus (`scripts/corpus/`)
- Human: `fetch-human.mjs` (HN, SE, Wikipedia, Wikinews; Wayback is opt-in `--wayback`), `fetch-c4.mjs` (400 marketing + essay pages, C4 2019).
- AI: `corpus/ai/*.jsonl` (committed), `fetch-arena.mjs` (1364 LMArena answers, git-ignored), `fetch-github-ai.mjs`
  (181 attributed Dec 2026 PRs: Claude Code, Codex, Gemini Code Assist; manifest `config/eval-github-ai.json`; resumable via `.part`).
- Splits: calib / test by sha1(id); `calib-a` / `calib-b` halve calib to check tuning without touching test.

## Open items
- PR-genre text from 2026 coding agents has no lexical tells (top n-grams are topic words). No rule fix found.
- Claude chat recall is lowest (12%).
- A v0.3.0 extension release has not been made (outward; needs Jared).
- Never stage `public/icon-*.png` (pre-existing local changes).
