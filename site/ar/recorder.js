// Records what is on screen (camera video + 3D layer) and shares it as a video file.
// Usage: setupRecorder() after the page has a <video> and an <a-scene>.
window.setupRecorder = function () {
  const recBtn = document.getElementById('rec');
  const sheet = document.getElementById('share-sheet');
  const preview = document.getElementById('preview');
  const shareBtn = document.getElementById('share');
  const saveBtn = document.getElementById('save');
  const closeBtn = document.getElementById('close-sheet');
  const msg = document.getElementById('share-msg');

  if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) {
    recBtn.hidden = true;
    return;
  }

  const type = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm']
    .find(t => MediaRecorder.isTypeSupported(t)) || '';
  const ext = type.startsWith('video/mp4') ? 'mp4' : 'webm';

  const out = document.createElement('canvas');
  const ctx = out.getContext('2d');
  let rec = null, chunks = [], raf = 0, file = null, url = '', started = 0;

  // Draw an element where it sits on screen, cropped like object-fit: cover for videos.
  const drawLayer = (el, scale) => {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    if (el.tagName === 'VIDEO') {
      if (el.readyState < 2) return;
      const vw = el.videoWidth, vh = el.videoHeight;
      const fit = getComputedStyle(el).objectFit;
      if (fit === 'cover') {
        const s = Math.max(r.width / vw, r.height / vh);
        const sw = r.width / s, sh = r.height / s;
        ctx.drawImage(el, (vw - sw) / 2, (vh - sh) / 2, sw, sh, r.left * scale, r.top * scale, r.width * scale, r.height * scale);
        return;
      }
    }
    ctx.drawImage(el, r.left * scale, r.top * scale, r.width * scale, r.height * scale);
  };

  const frame = () => {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, out.width, out.height);
    const scale = out.width / innerWidth;
    document.querySelectorAll('video').forEach(v => drawLayer(v, scale));
    const gl = document.querySelector('a-scene canvas');
    if (gl) drawLayer(gl, scale);
    const secs = Math.floor((performance.now() - started) / 1000);
    recBtn.textContent = `Stop ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
    raf = requestAnimationFrame(frame);
  };

  const start = () => {
    // Even sizes, at most 1280 on the long side, keep encoders happy.
    const k = Math.min(1, 1280 / Math.max(innerWidth, innerHeight)) * Math.min(devicePixelRatio || 1, 2);
    out.width = Math.round(innerWidth * k / 2) * 2;
    out.height = Math.round(innerHeight * k / 2) * 2;
    chunks = [];
    rec = new MediaRecorder(out.captureStream(30), type ? { mimeType: type, videoBitsPerSecond: 4e6 } : undefined);
    rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    rec.onstop = finish;
    started = performance.now();
    frame();
    rec.start(500);
    recBtn.classList.add('recording');
  };

  const stop = () => {
    cancelAnimationFrame(raf);
    recBtn.classList.remove('recording');
    recBtn.textContent = 'Record';
    if (rec && rec.state !== 'inactive') rec.stop();
  };

  function finish() {
    const blob = new Blob(chunks, { type: (type || 'video/webm').split(';')[0] });
    const stamp = new Date();
    const name = `ar-video-${stamp.getFullYear()}${String(stamp.getMonth() + 1).padStart(2, '0')}${String(stamp.getDate()).padStart(2, '0')}-${String(stamp.getHours()).padStart(2, '0')}${String(stamp.getMinutes()).padStart(2, '0')}${String(stamp.getSeconds()).padStart(2, '0')}.${ext}`;
    file = new File([blob], name, { type: blob.type });
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(blob);
    preview.src = url;
    msg.textContent = '';
    const canShare = navigator.canShare && navigator.canShare({ files: [file] });
    shareBtn.hidden = !canShare;
    if (!canShare) msg.textContent = 'This browser cannot share files directly. Save the video, then attach it to an email or message.';
    sheet.hidden = false;
  }

  recBtn.addEventListener('click', () => (rec && rec.state === 'recording') ? stop() : start());

  shareBtn.addEventListener('click', async () => {
    try {
      await navigator.share({ files: [file], title: 'My AR video', text: 'Made with AR in the browser' });
    } catch (e) {
      if (e.name !== 'AbortError') msg.textContent = 'Sharing failed: ' + e.message + '. Try Save video instead.';
    }
  });

  saveBtn.addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    msg.textContent = 'Saved to your Downloads folder.';
  });

  closeBtn.addEventListener('click', () => { sheet.hidden = true; preview.pause(); });
};
