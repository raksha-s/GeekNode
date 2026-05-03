# Designer's runbook

A non-developer guide to using, sharing, and updating GeekNode. If you can copy-paste a command and click around in a dashboard, you can do everything in this doc.

---

## 1. Using the live site

**URL:** https://geek-node-geeknode.vercel.app
**Password:** the one you set as `SITE_PASSWORD` on Vercel.

1. Open the URL.
2. You'll be redirected to `/login`. Type the password. The browser remembers it (in `localStorage`) until you clear it or your session expires.
3. From the dashboard, click "New project". Walk through context → files → regions → personas → scenarios.
4. The simulation runs against Claude. First call usually takes 8–20s.
5. On the workspace page:
   - **R** re-simulates with the same inputs.
   - **E** opens export.
   - **?** toggles the keyboard shortcut help.
   - The chat panel on the left lets you refine the brief; each refinement gets folded into the next simulation.

### If the password stops working
You're seeing 401s, or the login form rejects you. Either:
- The password was rotated. Ask whoever rotated it for the new value.
- Your `localStorage` was cleared. Just re-enter it on `/login`.

---

## 2. Sharing access with someone

Don't share the URL alone — share the URL **and** the current password. There's only one shared password; you can't issue per-person credentials. If a person should lose access, you have to rotate the password (see §4) and re-share with everyone who's still allowed in.

---

## 3. Watching the bill

Every simulation costs money on your Anthropic account. Roughly $0.01–0.03 per `/api/simulate` call at the current `claude-sonnet-4-5` model.

**Things you should have already done (verify these now):**

1. **Anthropic spending cap.** https://console.anthropic.com/settings/limits → set a monthly cap (e.g. $20). This is the only thing that bounds worst-case loss.
2. **Auto-reload OFF.** https://console.anthropic.com/settings/billing → confirm auto-reload of credit is disabled. You want hard-stops, not silent top-ups.
3. **Vercel Analytics enabled** (optional). Vercel dashboard → Analytics → enable. Free tier covers what we need.

**Watching usage:**

- Anthropic console → "Usage" tab → see daily spend.
- Vercel dashboard → "Logs" → filter to `/api/simulate` to see how often it's called.

If you see unexpected traffic, **rotate the password** (§4) before doing anything else.

---

## 4. Rotating the access password

You'd do this if:
- You shared the password with someone you don't want in anymore.
- You suspect the password has leaked.
- It's just been a while.

Steps:

1. Open https://vercel.com/raksha-s-projects-6b05a2e1/geek-node-geeknode/settings/environment-variables
2. Find `SITE_PASSWORD` → click the `⋯` menu → **Edit** → set the new value → save.
3. **Redeploy** so the new env var actually takes effect:
   - Either click **Redeploy** on the latest deployment (Deployments tab → top entry → ⋯ → Redeploy), or
   - Push any commit to `main` (e.g. a tiny README tweak).
4. Tell the people you still want to keep the new password. Anyone using the old one gets bounced to `/login` on their next API call.

**Do NOT** rotate the password by editing local `.env` — that only changes your laptop.

---

## 5. Pushing a change to the live site

Anything that lands on `main` deploys automatically. Two paths:

### Path A — Edit on GitHub (zero-install)
1. Open https://github.com/raksha-s/GeekNode in the browser.
2. Find the file → press `e` to edit → make the change → "Commit changes" → directly to `main`.
3. Wait ~2 min. https://vercel.com/raksha-s-projects-6b05a2e1/geek-node-geeknode shows the new deploy go green.

Good for: copy tweaks, README edits, fixing a typo. Bad for: anything that needs to compile / lint.

### Path B — Locally with Claude Code

1. `cd ~/Claude\ Projects/Behaviour-simulator-claude-project/GeekNode`
2. `git pull`
3. Open Claude Code in this directory and describe the change in plain English.
4. Once it's working: `git add -A && git commit -m "..." && git push`.
5. Vercel deploys automatically.

### Rolling back a bad deploy

1. https://vercel.com/raksha-s-projects-6b05a2e1/geek-node-geeknode → Deployments tab.
2. Find the last green deploy from before things broke → ⋯ menu → **Promote to Production**.
3. (Then) revert the bad commit on `main` so the code stops matching the rolled-back deploy. Ask Claude Code to do this if you don't want to touch git directly.

---

## 6. Common things that go wrong

| Symptom | Likely cause | Fix |
|---|---|---|
| `/login` rejects the right password | `SITE_PASSWORD` not set on Vercel, or the deploy hasn't picked up the change | Check env vars page; redeploy |
| API calls all return `503 Server misconfigured` | `SITE_PASSWORD` env var missing | Add it on Vercel → redeploy |
| Simulations all return `502 Anthropic call failed` | `ANTHROPIC_API_KEY` missing, expired, or out of credit | Anthropic console → check; refill credit; rotate key on Vercel if needed |
| Slow first request (~30s) | Vercel cold start on the Edge function | Normal. Subsequent calls are fast. |
| `429 Rate limit` | You hit the per-IP cap (30 simulations/hour) | Wait an hour, or bump the limit in `api/simulate.ts` if it's too tight |
| Site loads but you stay on `/login` | localStorage blocked (private browsing, strict cookies) | Use a normal browser tab |

---

## 7. People who help

- **Claude Code** — your day-to-day pair. Good at reading the codebase and proposing diffs.
- **Anthropic support** — for API key / billing issues. https://support.anthropic.com
- **Vercel support** — for hosting / deploy issues. https://vercel.com/help

---

## 8. Things to NOT do without thinking

- Don't commit `.env` (it's gitignored — but double-check before any `git add -A`).
- Don't share screenshots that include the password input with the password visible.
- Don't disable the Anthropic spending cap.
- Don't push directly to `main` if you skipped the `pnpm build` check locally. Use a PR.
- Don't change `vercel.json` without testing — the deploy can break in subtle ways.
