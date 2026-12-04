const headline = ["LIGHT", "TAKES", "SHAPE"];
const layouts = {
  square: { width: 1080, height: 1080, x: 65, baseline: 345, size: 133, leading: 130 },
  wide: { width: 1200, height: 600, x: 54, baseline: 188, size: 92, leading: 86 }
};
const cycleMs = 12000;
const canvas = document.querySelector("#art");
const ctx = canvas.getContext("2d", { willReadFrequently: true });
const format = document.querySelector("#format");
const scene = document.querySelector("#scene");
const glass = document.querySelector("#glass");
const play = document.querySelector("#play");
const params = new URLSearchParams(location.search);
format.value = params.get("format") === "wide" ? "wide" : "square";
scene.value = ["white", "room"].includes(params.get("scene")) ? params.get("scene") : "artwork";
glass.checked = params.get("glass") !== "off";
document.body.classList.toggle("proof", params.has("proof"));

const backing = document.createElement("canvas");
let phase = 0;
let frame = null;
let startedAt = 0;

function renderPhase(value) {
  phase = ((value % 1) + 1) % 1;
  ctx.drawImage(backing, 0, 0);
  if (glass.checked) drawGlass(ctx, canvas.width, canvas.height, format.value === "wide", phase);
}
window.renderPhase = renderPhase;

function renderScene() {
  const { width, height, x, baseline, size, leading } = layouts[format.value];
  const wide = format.value === "wide";
  document.querySelector("main").classList.toggle("wide", wide);
  canvas.width = backing.width = width;
  canvas.height = backing.height = height;
  const background = backing.getContext("2d");
  if (scene.value === "white") {
    background.fillStyle = "#fff";
    background.fillRect(0, 0, width, height);
  } else {
    drawRoom(background, width, height, wide);
  }
  if (scene.value === "artwork") {
    background.fillStyle = "#242521";
    background.font = "800 " + size + "px system-ui, sans-serif";
    background.letterSpacing = "-0.045em";
    headline.forEach((line, i) => background.fillText(line, x, baseline + i * leading));
  }
  const label = { artwork: headline.join(" "), room: "Server-room material study", white: "White-background material study" };
  canvas.setAttribute("aria-label", label[scene.value]);
  renderPhase(phase);
  document.body.dataset.ready = "true";
}

function tick(timestamp) {
  renderPhase((timestamp - startedAt) / cycleMs);
  frame = requestAnimationFrame(tick);
}

function setPlaying(enabled) {
  if (frame !== null) cancelAnimationFrame(frame);
  frame = null;
  play.textContent = enabled ? "Pause" : "Play";
  play.setAttribute("aria-pressed", String(enabled));
  if (enabled) {
    startedAt = performance.now() - phase * cycleMs;
    frame = requestAnimationFrame(tick);
  }
}

format.addEventListener("change", renderScene);
scene.addEventListener("change", renderScene);
glass.addEventListener("change", () => {
  if (!glass.checked) setPlaying(false);
  play.disabled = !glass.checked;
  renderPhase(phase);
});
play.addEventListener("click", () => setPlaying(frame === null));
play.disabled = !glass.checked;
document.fonts.ready.then(renderScene);
