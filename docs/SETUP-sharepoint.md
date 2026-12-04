# Shared galaxy setup: SharePoint + Power Automate (~30 min)

GitHub Pages can't store data, so the galaxy saves launches to a SharePoint list through two small flows.

> **Licensing:** the *When an HTTP request is received* trigger is a **premium** Power Automate connector.
> **Security:** HTTP trigger URLs carry a signature, so anyone with a URL can call that flow. The URLs live in `config.js`, which is public on GitHub Pages. That's fine for a pilot of non-sensitive data. Validate inputs (step 4 below), and for wider rollout move to Azure Static Web Apps with Entra sign-in.

## 1. Create the SharePoint list `OneThingLaunches`

| Column | Type |
|---|---|
| Title | Single line of text (built in) |
| LaunchId | Single line of text |
| Category | Choice: Summarize, Draft, Analyze, Plan, Automate, Other |
| MinutesSaved | Number |
| TimesPerYear | Number |
| HoursPerYear | Number (1 decimal) |
| DisplayName | Single line of text |

## 2. Flow A: "OneThing - Save launch"

1. **Trigger:** *When an HTTP request is received*. Method `POST`, *Who can trigger:* Anyone.
   The page sends `Content-Type: text/plain` so the browser skips the CORS preflight.
2. **Compose** `Body`:
   `json(base64ToString(triggerBody()?['$content']))`
3. **Parse JSON** on `outputs('Body')` using this schema:
   ```json
   {"type":"object","properties":{"id":{"type":"string"},"title":{"type":"string"},"category":{"type":"string"},
    "minutesSaved":{"type":"number"},"timesPerYear":{"type":"number"},"hoursPerYear":{"type":"number"},"name":{"type":"string"}}}
   ```
4. **Condition (validation):** `length(title) <= 60` **and** `hoursPerYear <= 5000` **and** `length(name) <= 40`. If false, respond 400 and stop.
5. **Create item** in `OneThingLaunches`: map Title, LaunchId←id, Category, MinutesSaved, TimesPerYear, HoursPerYear, DisplayName←name.
6. **Response:** status `200`, header `Access-Control-Allow-Origin: *`, body `{"ok":true}`.

## 3. Flow B: "OneThing - List launches"

1. **Trigger:** *When an HTTP request is received*, method `GET`, *Who can trigger:* Anyone.
2. **Get items** from `OneThingLaunches`. Order by `Created desc`, Top count `500`.
3. **Select** with the map
   `id`←LaunchId · `title`←Title · `category`←Category/Value · `minutesSaved`←MinutesSaved · `timesPerYear`←TimesPerYear · `hoursPerYear`←HoursPerYear · `name`←DisplayName · `ts`←Created
4. **Response:** status `200`. Headers `Content-Type: application/json` and `Access-Control-Allow-Origin: *` (or your Pages origin, e.g. `https://aiskillsnav.github.io`). Body:
   `{"launches": @{body('Select')}}`

## 4. Connect the site

Paste both trigger URLs into `assets/config.js`:
```js
saveUrl: "https://prod-xx.westus.logic.azure.com/...",   // Flow A
listUrl: "https://prod-yy.westus.logic.azure.com/...",   // Flow B
```
Commit and push. The galaxy footer should change to **SHARED GALAXY · LIVE**.

## Moderation

To remove a rocket, delete its row in the SharePoint list. It disappears on the next refresh.
