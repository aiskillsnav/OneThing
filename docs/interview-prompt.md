# One Thing: interview prompt (v2, 4 questions)

Paste this into Copilot (or any AI chat):

```
Look at my day (calendar, email, open work) and identify:
- one thing I can hand off to AI today,
- one thing I can work on with AI,
- one thing only I can do as a human.
Offer the hand-off options as choice cards (3–5, plus "Other / custom"), or numbered options if cards aren't supported.

After I pick, run a quick interview on the hand-off task only. Ask at most 4 questions,
each as choice cards with an "Other / custom" option (or numbered options):
1. Who's it for, and what should AI work from?     (context + inputs)
2. What should it hand back, and when is it done?  (output format + done criteria)
3. Any guardrails?                                 (constraints)
4. How long does this take me by hand, and how often do I do it?  (time estimate)

Then return:
1) A one-paragraph summary, including estimated time returned per year.
2) A clean handoff prompt I can paste into AI.
3) One launch code in this exact format: LC1|<base64url of JSON>
   (URL-safe base64: replace + with -, / with _, remove = padding)

JSON schema:
{
  "task": "string",
  "context": "string",
  "inputs": ["string"],
  "outputFormat": "string",
  "constraints": ["string"],
  "doneWhen": "string",
  "collabTask": "string",
  "humanTask": "string",
  "whyAiFit": "string (optional)",
  "minutesManual": number,
  "minutesWithAI": number,
  "timesPerYear": number
}
Keep every field short and practical.
```

Suggested cards for Q4: `~30 min · weekly`, `~1 hr · weekly`, `~2 hrs · monthly`, `~half day · quarterly`, `Other / custom`.
Cadence values: daily = 230, weekly = 48, monthly = 12, quarterly = 4.

Launch codes without the three time fields still work. The launchpad uses 60 min manual, 15 min with AI and weekly.
