// Shared data layer for the launchpad and the galaxy.
(function () {
  const cfg = window.OT_CONFIG || {};
  const KEY = "onething.launches.v1";
  const CATS = ["Summarize", "Draft", "Analyze", "Plan", "Automate", "Other"];

  function local() { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { return []; } }
  function saveLocal(list) { localStorage.setItem(KEY, JSON.stringify(list.slice(-500))); }

  function clean(r) {
    const n = (v, lo, hi) => Math.min(Math.max(Number(v) || 0, lo), hi);
    return {
      id: String(r.id || r.LaunchId || "").slice(0, 40),
      ts: r.ts || r.Created || new Date().toISOString(),
      title: String(r.title || r.Title || "Untitled handoff").slice(0, 60),
      category: CATS.includes(r.category || r.Category) ? (r.category || r.Category) : "Other",
      minutesSaved: n(r.minutesSaved ?? r.MinutesSaved, 0, 2000),
      timesPerYear: n(r.timesPerYear ?? r.TimesPerYear, 0, 365),
      hoursPerYear: n(r.hoursPerYear ?? r.HoursPerYear, 0, 5000),
      name: String(r.name || r.DisplayName || "").slice(0, 40),
      demo: !!r.demo
    };
  }

  function demo() {
    const T = [["Summarize survey feedback into top themes","Summarize",60,12],["Draft weekly status update","Draft",40,48],
      ["Turn meeting notes into action items","Summarize",25,100],["First draft of event recap blog","Draft",120,6],
      ["Analyze session eval scores","Analyze",90,4],["Build workshop agenda outline","Plan",45,12],
      ["Rewrite FAQ for a new audience","Draft",60,8],["Compare vendor proposals","Analyze",120,4],
      ["Triage inbox into priorities","Automate",20,230],["Draft speaker abstract","Draft",60,6],
      ["Plan a 30-day learning path","Plan",90,4],["Summarize long email thread","Summarize",15,150],
      ["Create video script outline","Draft",75,10],["Clean up a messy spreadsheet","Automate",45,24],
      ["Brainstorm campaign taglines","Plan",30,20],["Prep 1:1 talking points","Plan",15,48],
      ["Turn a transcript into a summary","Summarize",30,40],["Draft social posts for launch","Draft",45,12],
      ["Spot trends in dashboard data","Analyze",60,12],["Write alt text for a deck","Automate",30,10],
      ["Draft partner newsletter","Draft",90,12],["Summarize research report","Summarize",60,10]];
    return T.map((t, i) => clean({ id: "demo" + i, title: t[0], category: t[1], minutesSaved: t[2], timesPerYear: t[3],
      hoursPerYear: Math.round(t[2] * t[3] / 6) / 10, demo: true, ts: new Date(Date.now() - i * 864e5).toISOString() }));
  }

  async function list() {
    let out = [], remote = false;
    if (cfg.listUrl) {
      try {
        const r = await fetch(cfg.listUrl, { cache: "no-store" });
        const j = await r.json();
        out = (Array.isArray(j) ? j : (j.launches || j.value || [])).map(clean);
        remote = true;
      } catch (e) { console.warn("Galaxy list failed, using local", e); }
    }
    if (!remote) {
      out = local().map(clean);
      if (cfg.showDemoWhenEmpty !== false) out = demo().concat(out); // local mode: keep demo rockets for company
    } else if (!out.length && cfg.showDemoWhenEmpty !== false) out = demo();
    return { launches: out, remote: remote };
  }

  async function add(rec) {
    const r = clean(Object.assign({ id: "L" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7) }, rec));
    const mine = local(); mine.push(r); saveLocal(mine);
    if (cfg.saveUrl) {
      try {
        // text/plain keeps this a "simple" request, so the browser skips the CORS preflight.
        await fetch(cfg.saveUrl, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(r) });
      } catch (e) { console.warn("Save failed, kept locally", e); }
    }
    return r;
  }

  function guessCategory(text) {
    const t = (text || "").toLowerCase();
    if (/summar|recap|learning|digest|notes|themes|takeaway/.test(t)) return "Summarize";
    if (/analy|compare|eval|score|data|trend|metric/.test(t)) return "Analyze";
    if (/plan|agenda|outline|brainstorm|strategy|roadmap|prep/.test(t)) return "Plan";
    if (/automat|triage|clean|format|sort|tag|convert/.test(t)) return "Automate";
    if (/draft|write|email|post|script|abstract|blog|copy|rewrite/.test(t)) return "Draft";
    return "Other";
  }

  window.OT = { list, add, guessCategory, CATS, mode: () => (cfg.listUrl ? "shared" : "local") };
})();
