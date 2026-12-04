const promptText = document.getElementById("promptText");
const launchCodeInput = document.getElementById("launchCode");
const copyStatus = document.getElementById("copyStatus");
const decodeStatus = document.getElementById("decodeStatus");

const fields = {
  humanName: document.getElementById("humanName"),
  aiName: document.getElementById("aiName"),
  task: document.getElementById("task"),
  context: document.getElementById("context"),
  inputs: document.getElementById("inputs"),
  outputFormat: document.getElementById("outputFormat"),
  constraints: document.getElementById("constraints"),
  doneWhen: document.getElementById("doneWhen"),
  collabTask: document.getElementById("collabTask"),
  humanTask: document.getElementById("humanTask"),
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
  "humanTask": "string"
}

Rules:
- Output only one LC1 code.
- Use URL-safe base64 (replace + with -, / with _, remove = padding).
- Keep all fields concise and practical.`;

promptText.value = interviewPrompt;

document.getElementById("copyPrompt").addEventListener("click", async () => {
  await navigator.clipboard.writeText(interviewPrompt);
  copyStatus.textContent = "Prompt copied.";
});

document.getElementById("decodeCode").addEventListener("click", () => {
  try {
    const parsed = decodeLaunchCode(launchCodeInput.value.trim());
    hydrateForm(parsed);
    decodeStatus.textContent = "Launch code decoded.";
  } catch (error) {
    decodeStatus.textContent = error.message;
  }
});

document.getElementById("downloadPrompt").addEventListener("click", () => {
  const prompt = buildHandoffPrompt(readForm());
  downloadText(prompt, "ai-handoff-prompt.txt");
});

document.getElementById("downloadCard").addEventListener("click", () => {
  const data = readForm();
  renderCard(data);
  downloadCanvas("handoff-card.png");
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

function hydrateForm(data) {
  fields.task.value = data.task || "";
  fields.context.value = data.context || "";
  fields.outputFormat.value = data.outputFormat || "";
  fields.doneWhen.value = data.doneWhen || "";
  fields.collabTask.value = data.collabTask || "";
  fields.humanTask.value = data.humanTask || "";
  fields.inputs.value = (data.inputs || []).join("\n");
  fields.constraints.value = (data.constraints || []).join("\n");
}

function readForm() {
  return {
    humanName: fields.humanName.value.trim() || "Human",
    aiName: fields.aiName.value.trim() || "Copilot",
    task: fields.task.value.trim(),
    context: fields.context.value.trim(),
    inputs: splitLines(fields.inputs.value),
    outputFormat: fields.outputFormat.value.trim(),
    constraints: splitLines(fields.constraints.value),
    doneWhen: fields.doneWhen.value.trim(),
    collabTask: fields.collabTask.value.trim(),
    humanTask: fields.humanTask.value.trim(),
  };
}

function splitLines(value) {
  return value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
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

function renderCard(data) {
  const canvas = document.getElementById("cardCanvas");
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;

  ctx.clearRect(0, 0, width, height);

  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, "#0b2640");
  gradient.addColorStop(0.55, "#143b52");
  gradient.addColorStop(1, "#3b2b73");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "#56d7c6";
  ctx.font = "700 36px Segoe UI";
  ctx.fillText("MISSION CONTROL HANDOFF CARD", 70, 90);

  ctx.fillStyle = "#f3fbff";
  ctx.font = "700 64px Segoe UI";
  wrapText(ctx, data.task || "Task to hand off", 70, 170, width - 140, 74);

  ctx.font = "500 30px Segoe UI";
  ctx.fillStyle = "#b9d1df";
  ctx.fillText(`From: ${data.humanName}    To: ${data.aiName}`, 70, 330);

  let y = 390;
  y = drawSection(ctx, "Context", data.context, y, width);
  y = drawSection(ctx, "Inputs", bulletText(data.inputs), y, width);
  y = drawSection(ctx, "Output format", data.outputFormat, y, width);
  y = drawSection(ctx, "Constraints", bulletText(data.constraints), y, width);
  y = drawSection(ctx, "Done when", data.doneWhen, y, width);
  y = drawSection(ctx, "Work with AI together", data.collabTask, y, width);
  y = drawSection(ctx, "Human-only focus", data.humanTask, y, width);

  ctx.fillStyle = "#7ec7de";
  ctx.font = "500 20px Segoe UI";
  ctx.fillText(`Generated ${new Date().toLocaleString()}`, 70, height - 40);
}

function drawSection(ctx, label, value, y, width) {
  const safeValue = value && value.trim() ? value : "(not specified)";
  ctx.fillStyle = "#56d7c6";
  ctx.font = "700 27px Segoe UI";
  ctx.fillText(label, 70, y);

  ctx.fillStyle = "#f3fbff";
  ctx.font = "500 24px Segoe UI";
  const nextY = wrapText(ctx, safeValue, 70, y + 34, width - 140, 34);
  return nextY + 18;
}

function bulletText(items) {
  if (!items.length) return "(none provided)";
  return items.map((item) => `• ${item}`).join("\n");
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
