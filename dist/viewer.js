// viewer.ts
var faceCountEl = document.getElementById("faceCount");
var fpsEl = document.getElementById("fps");
var imgEl = document.getElementById("frame");
var toggleBtn = document.getElementById("toggleBtn");
var webcamBtn = document.getElementById("webcamBtn");
var liveVideo = document.getElementById("liveVideo");
var liveCanvas = document.getElementById("liveCanvas");
var ctx = liveCanvas.getContext("2d");
var EMPTY_PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAOe3b1QAAAAASUVORK5CYII=";
var DUMMY_PROCESSED = (() => {
  const svg = encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='640' height='360'>
      <rect width='100%' height='100%' fill='#222' />
      <rect x='120' y='80' width='120' height='120' fill='none' stroke='#00ff80' stroke-width='4' />
      <rect x='360' y='120' width='90' height='90' fill='none' stroke='#00ff80' stroke-width='4' />
      <text x='50%' y='50%' fill='#fff' font-size='24' dominant-baseline='middle' text-anchor='middle'>Processed Frame</text>
    </svg>`
  );
  return `data:image/svg+xml;charset=utf-8,${svg}`;
})();
var showingDummy = true;
var lastFrameTime = performance.now();
var webcamActive = false;
var rafId = null;
function setStats({ faceCount, fps }) {
  faceCountEl.textContent = `Faces: ${faceCount}`;
  if (typeof fps === "number" && Number.isFinite(fps)) {
    fpsEl.textContent = `FPS: ${fps.toFixed(0)}`;
  }
}
function updateFrame(src) {
  imgEl.src = src;
  const now = performance.now();
  const dt = now - lastFrameTime;
  lastFrameTime = now;
  const fps = dt > 0 ? 1e3 / dt : void 0;
  setStats({ faceCount: showingDummy ? 2 : 0, fps });
}
function toggle() {
  showingDummy = !showingDummy;
  updateFrame(showingDummy ? DUMMY_PROCESSED : EMPTY_PNG);
  toggleBtn.setAttribute("aria-pressed", String(showingDummy));
}
updateFrame(DUMMY_PROCESSED);
toggleBtn.addEventListener("click", toggle);
async function startWebcam() {
  if (webcamActive) return;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
    liveVideo.srcObject = stream;
    await liveVideo.play();
    webcamActive = true;
    webcamBtn.textContent = "Stop Webcam";
    webcamBtn.setAttribute("aria-pressed", "true");
    runLoop();
  } catch (err) {
    console.error("getUserMedia error", err);
  }
}
function stopWebcam() {
  const stream = liveVideo.srcObject;
  if (stream) {
    stream.getTracks().forEach((t) => t.stop());
  }
  liveVideo.srcObject = null;
  webcamActive = false;
  webcamBtn.textContent = "Start Webcam";
  webcamBtn.setAttribute("aria-pressed", "false");
  if (rafId !== null) cancelAnimationFrame(rafId);
  if (ctx) ctx.clearRect(0, 0, liveCanvas.width, liveCanvas.height);
}
function runLoop() {
  if (!ctx) return;
  const draw = () => {
    if (!webcamActive || liveVideo.readyState < 2) {
      rafId = requestAnimationFrame(draw);
      return;
    }
    const vw = liveVideo.videoWidth || 640;
    const vh = liveVideo.videoHeight || 360;
    if (liveCanvas.width !== liveCanvas.clientWidth || liveCanvas.height !== liveCanvas.clientHeight) {
      liveCanvas.width = liveCanvas.clientWidth;
      liveCanvas.height = liveCanvas.clientHeight;
    }
    const canvasAR = liveCanvas.width / liveCanvas.height;
    const videoAR = vw / vh;
    let dw = liveCanvas.width;
    let dh = liveCanvas.height;
    if (videoAR > canvasAR) {
      dh = Math.floor(dw / videoAR);
    } else {
      dw = Math.floor(dh * videoAR);
    }
    const dx = Math.floor((liveCanvas.width - dw) / 2);
    const dy = Math.floor((liveCanvas.height - dh) / 2);
    ctx.clearRect(0, 0, liveCanvas.width, liveCanvas.height);
    ctx.drawImage(liveVideo, dx, dy, dw, dh);
    const now = performance.now();
    const dt = now - lastFrameTime;
    lastFrameTime = now;
    const fps = dt > 0 ? 1e3 / dt : void 0;
    setStats({ faceCount: 0, fps });
    rafId = requestAnimationFrame(draw);
  };
  rafId = requestAnimationFrame(draw);
}
webcamBtn.addEventListener("click", () => {
  if (webcamActive) stopWebcam();
  else startWebcam();
});
//# sourceMappingURL=viewer.js.map
