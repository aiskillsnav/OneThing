const promptText = document.getElementById("promptText");
const launchCodeInput = document.getElementById("launchCode");
const copyStatus = document.getElementById("copyStatus");
const decodeStatus = document.getElementById("decodeStatus");
const launchStatus = document.getElementById("launchStatus");
const rundownPanel = document.getElementById("rundownPanel");
const rundownHandoff = document.getElementById("rundownHandoff");
const rundownCollab = document.getElementById("rundownCollab");
const rundownHuman = document.getElementById("rundownHuman");

const taskInput = document.getElementById("task");
const payloadName = document.getElementById("payloadName");
const payloadId = document.getElementById("payloadId");
const payloadBadge = document.getElementById("payloadBadge");
const launchBay = document.getElementById("launchBay");
const briefWhy = document.getElementById("briefWhy");
const briefOutput = document.getElementById("briefOutput");
const briefCollab = document.getElementById("briefCollab");
const briefHuman = document.getElementById("briefHuman");

let launchData = {
  task: "",
  context: "",
  inputs: [],
  outputFormat: "",
  constraints: [],
  doneWhen: "",
  collabTask: "",
  humanTask: "",
  whyAiFit: "",
};

const interviewPrompt = `Can you identify one thing I can hand off to AI today, one thing I can work with AI on together, and one thing today only I can do as a human?

After I answer, run a short interview only on the first item (the one I should hand off to AI).
Keep it light and practical. Ask no more than 6 quick questions to capture:
- task
- context
- inputs
- desired output format
- constraints
- done criteria

Important interaction style:
- Present each question as clickable choice cards (3-5 options) whenever your interface supports cards.
- Include a "Other / custom" card option for each question.
- If cards are not supported, present numbered options so I can reply with a number.

Then return:
1) A one-paragraph summary.
2) A clean handoff prompt I can paste into AI.
3) A launch code in this exact machine-readable format:
LC1|<base64url of JSON>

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
  "whyAiFit": "string (optional)"
}

Rules:
- Output only one LC1 code.
- Use URL-safe base64 (replace + with -, / with _, remove = padding).
- Keep all fields concise and practical.`;

promptText.value = interviewPrompt;
refreshPayloadVisuals();

document.getElementById("copyPrompt").addEventListener("click", async () => {
  await navigator.clipboard.writeText(interviewPrompt);
  copyStatus.textContent = "Prompt copied.";
});

document.getElementById("decodeCode").addEventListener("click", () => {
  try {
    const parsed = decodeLaunchCode(launchCodeInput.value.trim());
    hydrateFromCode(parsed);
    decodeStatus.textContent = "Launch code decoded.";
    launchStatus.textContent = "Payload loaded and ready for launch.";
    renderQuickRundown();
  } catch (error) {
    decodeStatus.textContent = error.message;
  }
});

taskInput.addEventListener("input", () => {
  launchData.task = taskInput.value.trim();
  refreshPayloadVisuals();
});

document.getElementById("launchRocket").addEventListener("click", () => {
  if (!launchData.task) {
    launchStatus.textContent = "Add your one thing first, then launch.";
    return;
  }
  playLaunchAnimation();
});

document.getElementById("downloadPrompt").addEventListener("click", () => {
  const prompt = buildHandoffPrompt(launchData);
  downloadText(prompt, "ai-handoff-prompt.txt");
});

document.getElementById("downloadCard").addEventListener("click", () => {
  renderOneThingCard(launchData);
  downloadCanvas("one-thing-card.png");
});

function decodeLaunchCode(input) {
  if (!input.startsWith("LC1|")) {
    throw new Error("Code must start with LC1|");
  }
  const encoded = input.slice(4).trim();
  if (!encoded) {
    throw new Error("Launch code is empty.");
  }
  const normalized = encoded.replace(/-/g, "+").replace(/_/g, "/");
  const padLength = (4 - (normalized.length % 4)) % 4;
  const padded = normalized + "=".repeat(padLength);
  const json = atob(padded);
  const parsed = JSON.parse(json);
  if (!parsed.task) {
    throw new Error("Launch code is missing task data.");
  }
  return parsed;
}

function hydrateFromCode(data) {
  launchData = {
    task: data.task || "",
    context: data.context || "",
    inputs: Array.isArray(data.inputs) ? data.inputs : [],
    outputFormat: data.outputFormat || "",
    constraints: Array.isArray(data.constraints) ? data.constraints : [],
    doneWhen: data.doneWhen || "",
    collabTask: data.collabTask || "",
    humanTask: data.humanTask || "",
    whyAiFit: data.whyAiFit || "",
  };
  taskInput.value = launchData.task;
  refreshPayloadVisuals();
}

function refreshPayloadVisuals() {
  const payload = buildPayloadIdentity(launchData.task);
  payloadName.textContent = launchData.task || "No task loaded yet";
  payloadId.textContent = payload.id;
  payloadBadge.textContent = payload.symbol;
  payloadBadge.style.borderColor = payload.color;
  payloadBadge.style.boxShadow = `0 0 0 2px ${payload.shadow}`;
  renderMissionBrief();
}

function renderMissionBrief() {
  const task = launchData.task || "your selected task";
  const context = launchData.context || "";
  const output = launchData.outputFormat || "a clear first draft";
  const doneWhen = launchData.doneWhen || "you can review and use it immediately";

  briefWhy.textContent =
    launchData.whyAiFit ||
    (context
      ? `Because ${task} is repeatable and context-rich, AI can handle the first pass faster while keeping your intent.`
      : `Because ${task} is a bounded task, AI can produce a strong first draft quickly for you to refine.`);

  briefOutput.textContent = `AI should produce ${output}. Success looks like: ${doneWhen}.`;
  briefCollab.textContent =
    launchData.collabTask || "You and AI refine the draft together before final delivery.";
  briefHuman.textContent =
    launchData.humanTask || "You keep judgment, stakeholder alignment, and final decision quality.";
}

function renderQuickRundown() {
  rundownHandoff.textContent = launchData.task || "Not provided in launch code.";
  rundownCollab.textContent =
    launchData.collabTask || "Not provided in launch code. Add this to improve the handoff.";
  rundownHuman.textContent =
    launchData.humanTask || "Not provided in launch code. Add this to keep clear human ownership.";
  rundownPanel.hidden = false;
}

function buildPayloadIdentity(task) {
  const seed = task || "one thing";
  const hash = hashString(seed);
  const symbols = ["🧠", "🛠️", "⚡", "📊", "🎯", "🧩", "🛰️", "📝", "🔍", "💡"];
  const symbol = symbols[hash % symbols.length];
  const number = String(hash % 10000).padStart(4, "0");
  const hue = hash % 360;
  return {
    id: `OT-${number}`,
    symbol,
    color: `hsl(${hue} 80% 75%)`,
    shadow: `hsl(${hue} 70% 55% / 0.45)`,
  };
}

function hashString(value) {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }
  return hash;
}

function playLaunchAnimation() {
  launchBay.classList.remove("launching");
  void launchBay.offsetWidth;
  launchBay.classList.add("launching");
  launchStatus.textContent = `Launching "${launchData.task}" to orbit...`;
  window.setTimeout(() => {
    launchStatus.textContent = "Launch complete. Your one thing is in orbit.";
  }, 1850);
}

function buildHandoffPrompt(data) {
  return `You are helping with one specific task handoff.

Task:
${data.task}

Context:
${data.context}

Inputs:
${data.inputs.map((item) => `- ${item}`).join("\n") || "- (none provided)"}

Output format:
${data.outputFormat || "(not specified)"}

Constraints:
${data.constraints.map((item) => `- ${item}`).join("\n") || "- (none provided)"}

Definition of done:
${data.doneWhen || "(not specified)"}

Work with me together on:
${data.collabTask || "(not specified)"}

Keep for me as human-only responsibility:
${data.humanTask || "(not specified)"}

Return the output now.`;
}

function renderOneThingCard(data) {
  const canvas = document.getElementById("cardCanvas");
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  const task = data.task || "My one thing";
  const payload = buildPayloadIdentity(task);

  ctx.clearRect(0, 0, width, height);

  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, "#0b2640");
  gradient.addColorStop(0.55, "#143b52");
  gradient.addColorStop(1, "#3b2b73");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "#56d7c6";
  ctx.font = "700 36px Segoe UI";
  ctx.fillText("ONE THING LAUNCH CARD", 70, 90);

  ctx.fillStyle = payload.color;
  ctx.font = "700 64px Segoe UI";
  ctx.fillText(payload.symbol, 70, 190);

  ctx.fillStyle = "#7ec7de";
  ctx.font = "600 34px Segoe UI";
  ctx.fillText(payload.id, 160, 185);

  ctx.fillStyle = "#f3fbff";
  ctx.font = "700 76px Segoe UI";
  const nextY = wrapText(ctx, task, 70, 300, width - 140, 86);

  ctx.fillStyle = "#a9c7d9";
  ctx.font = "600 30px Segoe UI";
  let y = nextY + 28;
  y = drawCardLine(ctx, "Why AI fit", data.whyAiFit || briefWhy.textContent, y, width);
  y = drawCardLine(ctx, "AI delivers", briefOutput.textContent, y, width);
  y = drawCardLine(ctx, "Human focus", briefHuman.textContent, y, width);

  ctx.font = "500 24px Segoe UI";
  ctx.fillText("Handing this one task to AI today.", 70, Math.min(960, y + 40));
}

function drawCardLine(ctx, label, value, y, width) {
  ctx.fillStyle = "#56d7c6";
  ctx.font = "700 24px Segoe UI";
  ctx.fillText(`${label}:`, 70, y);
  ctx.fillStyle = "#d2e1eb";
  ctx.font = "500 24px Segoe UI";
  return wrapText(ctx, value, 250, y, width - 320, 30) + 10;
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const lines = String(text).split("\n");
  let cursorY = y;

  for (const rawLine of lines) {
    const words = rawLine.split(" ");
    let line = "";

    for (const word of words) {
      const testLine = line ? `${line} ${word}` : word;
      if (ctx.measureText(testLine).width > maxWidth && line) {
        ctx.fillText(line, x, cursorY);
        line = word;
        cursorY += lineHeight;
      } else {
        line = testLine;
      }
    }

    ctx.fillText(line, x, cursorY);
    cursorY += lineHeight;
  }

  return cursorY;
}

function downloadCanvas(fileName) {
  const canvas = document.getElementById("cardCanvas");
  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = fileName;
  link.click();
}

function downloadText(content, fileName) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}
