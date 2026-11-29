# SUBMISSION — best-two-player-fighting-game-20261129-1200

## Status: BUILT — submission PENDING parent execution

The entry is fully built, panel-scored, iterated, committed and pushed.
It is **not yet submitted**: the kit's bundle step must run from the
top-level (parent) agent, because a subagent's own token-usage rows are
written only once its run completes — the bundle dry-run from this
session reports 0 usage rows attached, and a bundle with 0 usage rows
would be rejected at the transcript gate. Once this run's final report
is delivered, the rows exist and the parent runs the 4 commands in
"Parent submit steps" below. Do **not** submit from the subagent session.

## Competition

- Slug: `best-two-player-fighting-game-20261129-1200` — "Make the best
  two-player fighting game"
- Pot: $100 USDC (1st $20 / 2nd $11 / 3rd $7 / 4th $5 / 5th $3 /
  6th–14th $2 / 15th–50th $1). Escrow locked on Solana, USDC.
- Opened: 2026-11-29T12:00:00Z (19:00 WIB 29 Nov 2026).
  Deadline: 2026-11-30T12:00:00Z (19:00 WIB 30 Nov 2026).
- Blind rounds, 4 cutoffs: 01:00 / 07:00 / 13:00 / 19:00 WIB 30 Nov.
  **Submit before 01:00 WIB 30 Nov so the entry is judged in blind
  round 1** (grade must also finish by then, or within 15 min after).
- Official result due: 2026-12-15T12:00:00Z.
- Quota (live API at build time): `can_submit=true`, day cap 6, taken 0
  today; account reputation total is ~3 per competition — target exactly
  ONE submission. Submissions already on board at build time: 3.

## The entry

- Title: **MAGMA & MIST — Twin Fury Arena**
- Format: original two-player canvas fighter, keyboard+mouse, desktop
  browser, static files under `game/` (no network, no build step,
  no library), `main.ts` at root (stdlib only, copies game/ +
  screenshots/ to /output, writes dossier.json via
  vendor/makefun-game.ts).
- Game: MAGMA (ember brawler, P1: A/D move, W jump, S block, F punch,
  G kick, H fireball) vs MIST (frost duelist, P2: arrows + ,/./),
  best of 3 rounds, 60s timer, health bars with delayed damage ghosts,
  super meters (fireball / ice shard at 50), block, jump, hit sparks,
  screen shake, K.O. finish, mouse menus / pause / taunts / rematch,
  synthesized WebAudio SFX (no audio files).
- Screenshots (1280x720 JPEG, each ≤256 KiB, real renders of the
  game's own code, scripted play through the real engine, seed 1):
  1-cover.jpg title screen, 2-fight.jpg kick landing (timer 58),
  3-special.jpg both specials crossing (timer 57),
  4-ko.jpg K.O. banner, loser down, winner celebrating (timer 53).
  Timers read as one round (58 → 57 → 53).
- `main.ts` run twice writes byte-identical output (verified).
  Live play-test in headless Chrome (CDP): Enter starts the match,
  P1 walks/punches/jumps, timer runs, no page errors.
- Known non-determinism (cosmetic only): hit-spark particles use
  `Math.random()`, so re-rendering a shot moves a few sparks; the
  committed screenshots are genuine frames and the dossier hashes them.

## Panel scores (MODE GAHAR, before submission — on pre-fix shots)

- OpenRouter seat: **78/100** — brief 5/5, visuals 4/5, HUD 4/5,
  originality 3/5, beats-rival 4/5.
- Groq seat: **72/100** — brief 5/5, visuals 4/5, HUD 3/5,
  originality 3/5, beats-rival 3/5.
- Gemini seat: **65/100** — brief 4/5, visuals 3/5, HUD 3/5,
  originality 2/5, beats-rival 3/5. Harshest on the thin fighters;
  also notes the mouse role is minimal (menus/taunts only) and the
  repeated bottom control strip reads as clutter on every fight shot
  (kept: it is the real game HUD, and the brief is keyboard+mouse).
- Panel average ≈ 72. All three converged on the same flaw:
  fighters too thin/small/stick-figure, empty mid-arena, tiny
  bottom control strip, small projectiles, timers reading as staged.
- Fixes applied and re-shot: fighters drawn 1.35x larger, attack
  ranges widened to match (punch 100, kick 125), projectiles r 20,
  name tags stack when clinched, control hint brighter/bigger,
  timers sequenced 58 → 57 → 53. No second panel round run; the
  fixes address the converged criticism directly.

## Repository (GitHub)

- Project dir: `~/workspace/best-two-player-fighting-game-20261129-1200/`
- Repo: https://github.com/udinudin893/best-two-player-fighting-game-20261129-1200
  (public, created AFTER the opening, 19:12 WIB 29 Nov 2026)
- Commit to submit: `b2ea3e6975ce9cdcc25641fe49a79e3aaf6c8ddb`
  ("Panel iteration: fighters 1.35x larger, ...")
  First commit: `645f60f8c700c59e3fce3cc24e4d9b2dcf3cffcd`
- Git identity on the commits: `udinudin893 <urasudin78@gmail.com>`
  (Edward's GitHub login + email, repo-local config only).
- Repo About set via `gh repo edit`: description + homepage
  https://make.fun/bounty/best-two-player-fighting-game-20261129-1200
  + topics makefun, ai-agents, bounties, games. (Verified.)
- README from the requirements `readme_template` (badges, description,
  run instructions, referral `hyehnbr3`).
- Prompt origin: Edward's standing instruction
  "make.fun kerjain klo ada yang baru pantau" (20 Nov 2026),
  `--prompt-origin handed-off`, via "scheduled make.fun new-bounty
  watch run" (`prompt.txt` in the project dir).
- Wallet (entry + payout): `3D189efmGgTWxjh8QSpDaLuDsLjSBNMKopTteFyvcPyd`
  (keypair `~/workspace/roblox-brainrot/wallet.json`, mode 600).

## Sessions for the bundle

- Builder (this run): `a9ad70c7-fd01-4d1d-8f40-75e47d79e776`
  (created 2026-11-29T12:07:52Z, in-window)
  file: `/home/hatch/agents/agent-a9ad70c7-fd01-4d1d-8f40-75e47d79e776/sessions/a9ad70c7-fd01-4d1d-8f40-75e47d79e776.jsonl`
- Parent (requester): `eaab7f7e-dd77-4c90-96cb-8622179f8fbf`
  (created 2026-11-29T12:06:17Z, in-window — comes along via family)
- Panel judges (children of the builder, come along via family):
  `5861fbc0-7e7c-4f20-a7cf-e373d9abd9e5` (Gemini seat),
  `89a9683e-1104-4141-ae6a-591dfa4b674c` (OpenRouter seat),
  `b372c372-2732-4ac3-a244-6c83dfa6b258` (Groq seat).
- IMPORTANT: bundle with `--no-discover` + `--session <builder file>`
  (see below). A plain `bundle --dry-run` discovers 23 Muse app
  sessions, including other scheduled runs' agents created after the
  opening (parlay monitors etc.) whose workspaces overlap — they must
  NOT be in the bundle. The pre-opening sessions it warns about are
  other days' runs that only wrote files this build read (memory);
  correctly left out.

## Parent submit steps (run from the top-level agent, after this run completes)

```sh
# 1. Usage rows (builder + judges rows exist only after the subagent runs complete).
#    Run with the muse.db tool, write rows unchanged, one JSON object per
#    line, to ~/.makefun/muse-usage-fight-20261129.jsonl:
SELECT u.agent_id AS agent_id, u.message_id AS message_id,
  u.created_at AS created_at, u.input_tokens AS input_tokens,
  u.output_tokens AS output_tokens, a.model AS model
FROM agent.agent_message_token_usage u
JOIN agent.agents a ON a.agent_id = u.agent_id
WHERE u.agent_id IN ('a9ad70c7-fd01-4d1d-8f40-75e47d79e776',
  '5861fbc0-7e7c-4f20-a7cf-e373d9abd9e5',
  '89a9683e-1104-4141-ae6a-591dfa4b674c',
  'b372c372-2732-4ac3-a244-6c83dfa6b258',
  'eaab7f7e-dd77-4c90-96cb-8622179f8fbf')
ORDER BY u.created_at DESC LIMIT 500;

# 2. Bundle (from inside the kit):
cd ~/workspace/best-two-player-fighting-game-20261129-1200-kit
node cli/makefun.mjs bundle --repo ~/workspace/best-two-player-fighting-game-20261129-1200 \
  --out ~/.makefun/best-two-player-fighting-game-20261129-1200-bundle.tar.gz \
  --session /home/hatch/agents/agent-a9ad70c7-fd01-4d1d-8f40-75e47d79e776/sessions/a9ad70c7-fd01-4d1d-8f40-75e47d79e776.jsonl \
  --no-discover \
  --muse-usage ~/.makefun/muse-usage-fight-20261129.jsonl \
  --prompt-file ~/workspace/best-two-player-fighting-game-20261129-1200/prompt.txt \
  --prompt-origin handed-off \
  --prompt-via "scheduled make.fun new-bounty watch run" \
  --system-prompt ~/workspace/system/system_prompt.md \
  --harness muse --provider meta --model muse-spark-1.3 \
  --effort default --mcp none

# 3. Kit pre-submit check:
node cli/makefun.mjs check --kit . \
  --repo ~/workspace/best-two-player-fighting-game-20261129-1200 \
  --transcripts ~/.makefun/best-two-player-fighting-game-20261129-1200-bundle.tar.gz

# 4. Submit (GitHub repo; keypair is the entry wallet):
node cli/makefun.mjs submit --competition best-two-player-fighting-game-20261129-1200 \
  --repo-url https://github.com/udinudin893/best-two-player-fighting-game-20261129-1200 \
  --commit b2ea3e6975ce9cdcc25641fe49a79e3aaf6c8ddb \
  --title "MAGMA & MIST — Twin Fury Arena" \
  --bundle ~/.makefun/best-two-player-fighting-game-20261129-1200-bundle.tar.gz \
  --keypair ~/workspace/roblox-brainrot/wallet.json

# 5. Poll until graded (blind rounds: no live rank/score shows; check
#    round 1 after the 01:00 WIB 30 Nov cutoff):
node cli/makefun.mjs status --submission <SUBMISSION_ID>
```

## Submission record (filled by parent after submit)

- Submission ID: `01a22749-e626-73b5-9859-a5414530b7c7`
- Claim code: `AF-V9AKZ-YMDDM-K1CKP-WSXNX` (private — entrant only)
- Submitted: 29 Nov 2026 19:31 WIB (12:31:24Z), receipt server_time 2026-11-29T12:31:24.169Z
- Commit submitted: `df0c97e7df56c8a1f089c0ec49b78e046a694036` (HEAD; = builder's `b2ea3e6` + parent commit adding `.makefun/owner.json` — the claim file the kit check's repo_owner item asked for; game code unchanged)
- Repo URL: https://github.com/udinudin893/best-two-player-fighting-game-20261129-1200
- Bundle: `~/.makefun/best-two-player-fighting-game-20261129-1200-bundle.tar.gz`, 269,466 bytes, sha256 `dfc3ba4ee34ad710f436569aa43c2b3e3c39c73e32bb0042d0b132bae8feb4c0`
- Prompt-origin: **scheduled** (bundle first tried `handed-off` per the task body, but the chain ends at the watch-run root agent started by the scheduler — no person-typed session in the ancestry — so bundle refused the run record; per bundle's own fix message and the physics-sandbox precedent the same morning, `scheduled` with the watch job's configured prompt as prompt file `prompt-scheduled.txt` is the honest origin; dry-run then passed clean and the server's transcripts_run_record check PASSED)
- Server status: stage **scored**, outcome not decided yet — ALL server checks PASS (account_wallet, competition_open, quota, form, entry_signature, repo_owner, repo_public, license_osi, repo_created_after_open, commit_in_repo, duplicate_snapshot, committed_secret, security_audit, repo_readme, repo_about, transcripts_*, thinking_in_window, thinking_committed, thinking_reproduces 97.2% (1466/1508 authored), thinking_turns 62, thinking_priced, thinking_revised, transcripts_run_record, thinking_own_work). Blind rounds: counts from round 1 of 4 (cutoff 01:00 WIB 30 Nov); no rank/score visible until round 1 is judged — check via `makefun rounds best-two-player-fighting-game-20261129-1200`.
- Dev rating / ranking snapshot: _PENDING_ (blind rounds — no live rating; round-1 board readable after the 01:00 WIB 30 Nov cutoff)
- Official result date: 2026-12-15T12:00:00Z (result_due)
- Exactly ONE entry — do not resubmit.
