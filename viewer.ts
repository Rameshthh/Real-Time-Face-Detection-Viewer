type Stats = {
  faceCount: number;
  fps?: number;
};

const faceCountEl = document.getElementById('faceCount') as HTMLSpanElement;
const fpsEl = document.getElementById('fps') as HTMLSpanElement;
const imgEl = document.getElementById('frame') as HTMLImageElement;
const toggleBtn = document.getElementById('toggleBtn') as HTMLButtonElement;
const webcamBtn = document.getElementById('webcamBtn') as HTMLButtonElement;
const liveVideo = document.getElementById('liveVideo') as HTMLVideoElement;
const liveCanvas = document.getElementById('liveCanvas') as HTMLCanvasElement;
const ctx = liveCanvas.getContext('2d');

// A small 1x1 PNG (transparent) and a dummy processed frame (base64)
const EMPTY_PNG =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAOe3b1QAAAAASUVORK5CYII=';

// Simple generated placeholder (gray background with text) via SVG -> base64
const DUMMY_PROCESSED = (() => {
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

let showingDummy = true;
let lastFrameTime = performance.now();
let webcamActive = false;
let rafId: number | null = null;

function setStats({ faceCount, fps }: Stats) {
  faceCountEl.textContent = `Faces: ${faceCount}`;
  if (typeof fps === 'number' && Number.isFinite(fps)) {
    fpsEl.textContent = `FPS: ${fps.toFixed(0)}`;
  }
}

function updateFrame(src: string) {
  imgEl.src = src;
  const now = performance.now();
  const dt = now - lastFrameTime;
  lastFrameTime = now;
  const fps = dt > 0 ? 1000 / dt : undefined;
  setStats({ faceCount: showingDummy ? 2 : 0, fps });
}

function toggle() {
  showingDummy = !showingDummy;
  updateFrame(showingDummy ? DUMMY_PROCESSED : EMPTY_PNG);
  toggleBtn.setAttribute('aria-pressed', String(showingDummy));
}

// Initialize
updateFrame(DUMMY_PROCESSED);
toggleBtn.addEventListener('click', toggle);

async function startWebcam() {
  if (webcamActive) return;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
    liveVideo.srcObject = stream;
    await liveVideo.play();
    webcamActive = true;
    webcamBtn.textContent = 'Stop Webcam';
    webcamBtn.setAttribute('aria-pressed', 'true');
    runLoop();
  } catch (err) {
    console.error('getUserMedia error', err);
  }
}

function stopWebcam() {
  const stream = liveVideo.srcObject as MediaStream | null;
  if (stream) {
    stream.getTracks().forEach(t => t.stop());
  }
  liveVideo.srcObject = null;
  webcamActive = false;
  webcamBtn.textContent = 'Start Webcam';
  webcamBtn.setAttribute('aria-pressed', 'false');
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
    // Letterbox draw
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

    // Update FPS stat
    const now = performance.now();
    const dt = now - lastFrameTime;
    lastFrameTime = now;
    const fps = dt > 0 ? 1000 / dt : undefined;
    setStats({ faceCount: 0, fps });

    rafId = requestAnimationFrame(draw);
  };
  rafId = requestAnimationFrame(draw);
}

webcamBtn.addEventListener('click', () => {
  if (webcamActive) stopWebcam(); else startWebcam();
});


