---
name: ga-report
description: Pull Google Analytics (GA4) data for a game in this repo and analyse it: retry rate, where runs end, Daily play, users and runs per session. Use when the user asks how a game is doing, for its numbers or analytics, or whether a slice improved things.
---

# GA report

Script: `.claude/skills/ga-report/ga.py` (Python standard library only). It prints tab-separated tables. The access token comes from gcloud and is never printed.

## Run

```
python3 .claude/skills/ga-report/ga.py check          # auth OK? which custom dimensions exist?
python3 .claude/skills/ga-report/ga.py events         # event counts by name
python3 .claude/skills/ga-report/ga.py retry          # Endless deaths, retries, retry rate (per app_version)
python3 .claude/skills/ga-report/ga.py blocks         # run_end by mode and floor: where runs end
python3 .claude/skills/ga-report/ga.py daily          # daily_start / daily_end / share_copy by rule
python3 .claude/skills/ga-report/ga.py users          # per day: users, sessions, runs, runs per session
python3 .claude/skills/ga-report/ga.py raw --dims date,eventName --metrics eventCount --event run_end
```

Every command takes `--days N` (default 30). For `raw`, custom parameters are named `customEvent:<param>`.

Start with `check`. If it fails, show the user its message and the setup steps below. Don't guess at fixes.

## Analyse

- Lead with the numbers that answer the question, then say what they mean in plain words.
- Give sample sizes. Below about 30 Endless deaths per version, call the result a hunch, not a finding.
- Abandoned runs = `run_start` minus `run_end` (there is no quit event).
- `retry` only fires in Endless, so retry rate = retry ÷ Endless `run_end`.
- Compare slices by `app_version` once it is sent. Events without it are the "before" baseline.
- If the script reports thresholding, say that small counts were hidden by GA.
- Don't save the numbers to memory. Save only the decisions the user makes about them.

## Setup (one-off, done by the user)

1. Property id: GA4 → Admin → Property details → the number (not `G-12LJQZ49KH`). Save it to `.claude/skills/ga-report/config.json` as `{"property_id": "123456789"}`. You can also set `"quota_project"` there.
2. Auth runs through a service account, because Google blocks gcloud's own login for the Analytics scope ("This app is blocked"). The current setup is `ga-reader@gemini-langchain.iam.gserviceaccount.com`, set in `config.json` as `token_cmd`. gcloud impersonates the account, so no key file is kept. It needs:
   - the `analyticsdata` and `iamcredentials` APIs enabled on the project
   - the user holding `roles/iam.serviceAccountTokenCreator` on the service account
   - the service account's email added as Viewer in GA4 → Admin → Property access management
3. Register the custom dimensions that `check` lists as MISSING: Admin → Custom definitions → Create custom dimension, scope Event, using the parameter name. Register `run_seconds` as a custom metric. Registration isn't retroactive: data only counts from that day.
