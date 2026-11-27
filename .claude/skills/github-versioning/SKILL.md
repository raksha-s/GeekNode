---
name: github-versioning
description: >
  Use this skill whenever Raksha wants to push, commit, version, or save changes to GitHub.
  Trigger on phrases like "push my changes", "commit this", "make it v1.1", "save to GitHub",
  "new version", "tag a release", or anything about versioning the GeekNode project.
  Always run the full safety-first workflow — secret scan, diff review, commit, push, tag.
  Never skip the safety scan, even for "quick" pushes.
---

# github-versioning

> A safety-first workflow for pushing GeekNode code to GitHub as a named version.

This skill exists because pushing code without checking what you're committing is risky —
especially for a project with API keys in `.env` files. The goal is to make every push
deliberate, clearly described, and safe.

---

## Step 0 — Find the repo and understand what's needed

First, locate the GeekNode repo in the current Cowork session:

```bash
REPO=$(find /sessions -maxdepth 4 -name ".git" -type d 2>/dev/null | grep "GeekNode" | head -1 | xargs dirname)
echo "Repo found at: $REPO"
```

If the repo isn't found, tell Raksha: "I can't find the GeekNode folder. Make sure you've selected it as your workspace folder in Cowork."

Then ask:
1. **What changed?** A sentence or two about what's different — no jargon needed. ("I moved the button", "fixed the loading spinner", etc.)
2. **Is this a numbered release?** (v1.0.1, v1.1.0, etc.) — or just a save?

If she's not sure about version numbers, explain SemVer simply:

| What happened | Version change | Example |
|---|---|---|
| Tiny fix, nothing visible changed much | Last number: `v1.0.0 → v1.0.1` | Fixed a broken link |
| New thing added, nothing broken | Middle number: `v1.0.0 → v1.1.0` | Added PDF export |
| Big redesign or major overhaul | First number: `v1.0.0 → v2.0.0` | Rebuilt the canvas |

---

## Step 1 — Safety scan (always run this before any git command)

The reason for this step: `.env` files hold your Anthropic API key and site password. If those ever get into a commit, they become public and your account could be compromised. We check every time, even when you're sure it's fine.

### 1a. Check what's changed

```bash
cd "$REPO" && git status
```

Tell Raksha which files changed and how many. If nothing has changed (`nothing to commit, working tree clean`), tell her: "Your code is already up to date on GitHub — nothing new to push."

### 1b. Scan for accidental secrets

```bash
cd "$REPO" && git diff --unified=0 | grep -iE "(api_key|secret|password|token|sk-ant|sk-pro|ANTHROPIC)" || echo "CLEAN"
```

- If anything comes back **other than "CLEAN"**: stop everything. Show Raksha the exact line that matched and which file it's in. Tell her to remove it before continuing. Do not proceed to Step 2 until this is resolved.
- If it says "CLEAN": tell her "✓ No secrets found in your changes — safe to proceed."

### 1c. Confirm .env is protected

```bash
cd "$REPO" && grep -E "^\.env" .gitignore && git ls-files --cached | grep "^\.env" || echo "SAFE"
```

- If `.env` appears as a tracked file: run `git rm --cached .env` and alert Raksha immediately.
- If it shows "SAFE" after confirming .env is in .gitignore: move on.

---

## Step 2 — Show what will be committed

Before touching anything, show Raksha exactly what she's about to send to GitHub:

```bash
cd "$REPO" && git diff --stat HEAD
```

Translate the output into plain language — don't just dump the raw git output. For example:
"These 3 files changed: the workspace CSS, the simulate API handler, and the dashboard component."

Ask: **"Does this look right? Anything here you didn't mean to include?"**

Wait for her to say yes before moving on.

---

## Step 3 — Stage and commit

### Stage everything

```bash
cd "$REPO" && git add -A
```

### Write the commit message

Use this format, called Conventional Commits — it helps future-you understand why something changed:

```
<type>(<area>): <what changed, in plain language>
```

**Type cheat-sheet:**
- `feat` — something new was added
- `fix` — a bug was fixed
- `design` — visual changes (colours, spacing, layout)
- `chore` — behind-the-scenes stuff (config, docs, dependencies)
- `refactor` — code reorganised but nothing visually changed
- `perf` — something got faster

**Area** is the part of the app: `dashboard`, `workspace`, `simulate`, `chat`, `ui`, `api`, etc.

**Examples:**
```
feat(workspace): add zoom controls to the graph canvas
fix(simulate): prevent crash when brief is left empty
design(dashboard): update card shadows to match new spec
chore: add AGPL-3.0 license file
```

Write the message based on what Raksha told you in Step 0. Show it to her and ask:
**"Does this description feel accurate? I'll use this as the commit message."**

Once she confirms:

```bash
cd "$REPO" && git commit -m "<message>"
```

---

## Step 4 — Push to GitHub

```bash
cd "$REPO" && git push
```

Show her the output. If it fails:
- `rejected (non-fast-forward)` → "Someone (or another device) pushed changes since your last push. I'll pull those in and try again." Then run `git pull --rebase && git push`.
- Authentication error → "GitHub isn't accepting the push — your credentials may need refreshing. Check the Terminal for more info."

---

## Step 5 — Tag the version (only if this is a named release)

If Raksha said yes to a version number in Step 0, first check whether any versions have been tagged before:

```bash
cd "$REPO" && git tag -l | sort -V | tail -5
```

**If no tags exist yet (empty output):** this is the first ever release. Tell her:
> "This looks like your first release — I'll tag it as **v1.0.0**, your Version 1. Does that feel right?"

Wait for her confirmation. If she says yes, use `v1.0.0`. If she wants a different number, use that.

**If tags already exist:** show her the most recent one (e.g. "Your last release was v1.0.2") and suggest the next logical version based on what changed. She can override with any number she prefers.

Once the version is confirmed, create the tag using the **same commit message already agreed on in Step 3** — don't ask her to describe the changes again, she already did that:

```bash
cd "$REPO" && git tag -a v<VERSION> -m "Version <VERSION> — <commit message from Step 3>"
cd "$REPO" && git push origin v<VERSION>
```

Tell her: "Tag v<VERSION> is now live on GitHub. You can see it under the 'Tags' section of your repo."

---

## Step 6 — Wrap up

Tell her:
- ✓ What was pushed and when
- ✓ What tag was created (if any)
- 🔗 Link: https://github.com/raksha-s/GeekNode
- 💡 If it was a release: "You can write release notes at github.com/raksha-s/GeekNode/releases/new — pick v<VERSION> from the dropdown."

---

## What not to do

- Don't run `git add -A` before completing Step 1.
- Don't push if Step 1b found anything matching a secret pattern.
- Don't tag without confirming the version with Raksha first.
- Don't skip Step 2's diff review — Raksha should always see what's going before it goes.
- Don't run `git push --force` unless Raksha explicitly asks for it and you've warned her it overwrites history.
- If `.env` shows up in `git status` as an untracked file, that's expected and good — remind her it's safely excluded.
