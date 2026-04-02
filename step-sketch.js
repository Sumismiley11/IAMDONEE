// pages/step-sketch.js — Step 3: Draw or upload your layout

import { navigateTo } from '../utils/router.js';
import { getState, setState } from '../utils/state.js';
import { renderProgressBar, showToast } from '../utils/ui.js';

export function renderSketchStep(container) {
  const state = getState();

  const page = document.createElement('div');
  page.className = 'step-page page';
  renderProgressBar(page, 'sketch');

  const content = document.createElement('div');
  content.className = 'step-content';

  content.innerHTML = `
    <div class="step-header">
      <div class="step-tag">Step 3 of 6</div>
      <h1>Sketch your layout ✏️</h1>
      <p>Draw a rough wireframe of how you want your website to look — boxes for images, lines for text, anything goes! Or just upload a photo of your hand-drawn sketch.</p>
    </div>

    <div style="background:var(--bg-card);border:1px solid var(--border);border-radius:var(--radius-lg);padding:24px;margin-bottom:24px;">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px;">
        <h3>🖊️ Draw It Here</h3>
        <div style="display:flex;gap:8px;margin-left:auto;">
          <button class="tool-btn active" id="tool-pen" title="Pen">✏️</button>
          <button class="tool-btn" id="tool-rect" title="Rectangle">⬜</button>
          <button class="tool-btn" id="tool-text" title="Text Label">T</button>
          <button class="tool-btn" id="tool-eraser" title="Eraser">🧹</button>
          <div style="width:1px;height:36px;background:var(--border);margin:0 4px;"></div>
          <button class="tool-btn" id="tool-undo" title="Undo">↩</button>
          <button class="tool-btn" id="tool-clear" title="Clear all" style="color:var(--danger);">🗑️</button>
        </div>
      </div>

      <div style="display:flex;gap:8px;margin-bottom:12px;align-items:center;flex-wrap:wrap;">
        <span style="font-size:0.8rem;color:var(--text-muted);">Color:</span>
        ${['#1a1a28','#8b5cf6','#ef4444','#10b981','#f59e0b','#06b6d4','#ffffff'].map(c => 
          `<button class="color-swatch-btn${c==='#1a1a28'?' active':''}" data-color="${c}" style="width:24px;height:24px;border-radius:50%;background:${c};border:2px solid ${c==='#ffffff'?'#666':'transparent'};cursor:pointer;transition:transform 0.15s;" title="${c}"></button>`
        ).join('')}
        <span style="font-size:0.8rem;color:var(--text-muted);margin-left:8px;">Size:</span>
        <input type="range" id="brush-size" min="1" max="20" value="3" style="width:80px;accent-color:var(--primary);" />
        <span id="brush-size-label" style="font-size:0.8rem;color:var(--text-muted);">3px</span>
      </div>

      <div class="canvas-wrapper" id="canvas-wrapper">
        <canvas id="sketch-canvas" width="760" height="440"></canvas>
        <div class="canvas-placeholder" id="canvas-placeholder">
          <span class="canvas-placeholder-icon">✏️</span>
          <span class="canvas-placeholder-text">Start drawing your website layout here</span>
          <span style="font-size:0.8rem;color:#bbb;margin-top:4px;">Tip: Draw boxes for sections, squiggles for text, rough shapes for images</span>
        </div>
      </div>

      <div style="margin-top:12px;font-size:0.8rem;color:var(--text-muted);display:flex;gap:16px;flex-wrap:wrap;">
        <span>💡 Navbar = top bar | Hero = big top section | Cards = boxes in a row | Footer = bottom bar</span>
      </div>
    </div>

    <div class="sketch-divider">OR</div>

    <div class="upload-zone" id="upload-zone">
      <div class="upload-zone-icon">📸</div>
      <h3>Upload a Photo of Your Sketch</h3>
      <p>Take a photo of your hand-drawn sketch, or upload any image</p>
      <p style="margin-top:8px;font-size:0.75rem;">PNG, JPG, WEBP — max 10MB</p>
      <input type="file" id="upload-input" accept="image/*" style="display:none;" />
    </div>
    <div class="upload-preview" id="upload-preview">
      <p style="margin-bottom:10px;font-size:0.85rem;color:var(--success);font-weight:600;">✅ Image uploaded!</p>
      <img id="uploaded-img" src="" alt="Your uploaded sketch" />
      <div style="margin-top:10px;">
        <button class="btn btn-ghost btn-sm" id="remove-upload-btn">✕ Remove</button>
      </div>
    </div>

    <div class="step-footer">
      <button class="btn btn-ghost" id="back-btn">← Back</button>
      <button class="btn btn-primary" id="next-btn">🤖 Analyze My Sketch →</button>
    </div>
  `;

  page.appendChild(content);
  container.appendChild(page);

  // ---- Canvas Setup ----
  const canvas = content.querySelector('#sketch-canvas');
  const ctx = canvas.getContext('2d');
  const placeholder = content.querySelector('#canvas-placeholder');

  // Set canvas size responsively
  function resizeCanvas() {
    const wrapper = content.querySelector('#canvas-wrapper');
    const w = wrapper.clientWidth - 4;
    canvas.style.width = w + 'px';
    canvas.style.height = '440px';
  }
  resizeCanvas();

  // Drawing state
  let drawing = false;
  let tool = 'pen';
  let color = '#333333';
  let brushSize = 3;
  let history = [];
  let startX, startY;
  let hasDrawn = false;

  function saveHistory() {
    history.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    if (history.length > 30) history.shift();
  }

  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  }

  // Fill canvas white to start
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  saveHistory();

  canvas.addEventListener('mousedown', startDraw);
  canvas.addEventListener('mousemove', draw);
  canvas.addEventListener('mouseup', stopDraw);
  canvas.addEventListener('mouseleave', stopDraw);
  canvas.addEventListener('touchstart', e => { e.preventDefault(); startDraw(e); }, { passive: false });
  canvas.addEventListener('touchmove', e => { e.preventDefault(); draw(e); }, { passive: false });
  canvas.addEventListener('touchend', stopDraw);

  function startDraw(e) {
    drawing = true;
    const pos = getPos(e);
    startX = pos.x;
    startY = pos.y;
    if (tool === 'pen' || tool === 'eraser') {
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y);
    }
    saveHistory();
  }

  function draw(e) {
    if (!drawing) return;
    const pos = getPos(e);

    if (tool === 'pen') {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = color;
      ctx.lineWidth = brushSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    } else if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = brushSize * 4;
      ctx.lineCap = 'round';
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
    } else if (tool === 'rect') {
      // Redraw from last save for live preview
      if (history.length) ctx.putImageData(history[history.length - 1], 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = color;
      ctx.lineWidth = brushSize;
      ctx.strokeRect(startX, startY, pos.x - startX, pos.y - startY);
    }

    if (!hasDrawn) {
      hasDrawn = true;
      placeholder.classList.add('hidden');
    }
  }

  function stopDraw() {
    if (!drawing) return;
    drawing = false;
    if (tool === 'pen' || tool === 'eraser') {
      ctx.beginPath();
    }
    saveHistory();
  }

  // Tool buttons
  content.querySelectorAll('.tool-btn[id^="tool-"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const t = btn.id.replace('tool-', '');
      if (t === 'undo') {
        if (history.length > 1) {
          history.pop();
          ctx.putImageData(history[history.length - 1], 0, 0);
        }
        return;
      }
      if (t === 'clear') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        history = [];
        saveHistory();
        hasDrawn = false;
        placeholder.classList.remove('hidden');
        return;
      }
      tool = t;
      content.querySelectorAll('.tool-btn[id^="tool-"]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // Color swatches
  content.querySelectorAll('.color-swatch-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      color = btn.dataset.color;
      content.querySelectorAll('.color-swatch-btn').forEach(b => b.style.transform = 'scale(1)');
      btn.style.transform = 'scale(1.25)';
      tool = 'pen';
      content.querySelectorAll('.tool-btn[id^="tool-"]').forEach(b => b.classList.remove('active'));
      content.querySelector('#tool-pen').classList.add('active');
    });
  });

  // Brush size
  const brushSlider = content.querySelector('#brush-size');
  brushSlider.addEventListener('input', () => {
    brushSize = parseInt(brushSlider.value);
    content.querySelector('#brush-size-label').textContent = brushSize + 'px';
  });

  // ---- Upload ----
  const uploadZone = content.querySelector('#upload-zone');
  const uploadInput = content.querySelector('#upload-input');
  const uploadPreview = content.querySelector('#upload-preview');
  const uploadedImg = content.querySelector('#uploaded-img');
  let uploadedDataUrl = state.sketchSource === 'upload' ? state.sketchDataUrl : null;

  if (uploadedDataUrl) {
    uploadedImg.src = uploadedDataUrl;
    uploadPreview.classList.add('visible');
  }

  uploadZone.addEventListener('click', () => uploadInput.click());
  uploadZone.addEventListener('dragover', e => { e.preventDefault(); uploadZone.classList.add('dragover'); });
  uploadZone.addEventListener('dragleave', () => uploadZone.classList.remove('dragover'));
  uploadZone.addEventListener('drop', e => {
    e.preventDefault();
    uploadZone.classList.remove('dragover');
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  });

  uploadInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) handleFile(file);
  });

  content.querySelector('#remove-upload-btn').addEventListener('click', () => {
    uploadedDataUrl = null;
    uploadedImg.src = '';
    uploadPreview.classList.remove('visible');
    uploadInput.value = '';
  });

  function handleFile(file) {
    if (!file.type.startsWith('image/')) {
      showToast('Please upload an image file', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      uploadedDataUrl = e.target.result;
      uploadedImg.src = uploadedDataUrl;
      uploadPreview.classList.add('visible');
    };
    reader.readAsDataURL(file);
  }

  // ---- Navigation ----
  content.querySelector('#back-btn').addEventListener('click', () => navigateTo('theme'));

  content.querySelector('#next-btn').addEventListener('click', () => {
    // Prioritize upload if available, else use canvas
    if (uploadedDataUrl) {
      const base64 = uploadedDataUrl.split(',')[1];
      const mimeType = uploadedDataUrl.split(';')[0].split(':')[1];
      setState({ sketchDataUrl: uploadedDataUrl, sketchSource: 'upload', sketchBase64: base64, sketchMimeType: mimeType });
      navigateTo('analyze');
      return;
    }

    if (!hasDrawn) {
      showToast('Please draw something or upload a sketch first! ✏️', 'error');
      return;
    }

    // Export canvas
    canvas.toBlob(blob => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target.result;
        const base64 = dataUrl.split(',')[1];
        setState({ sketchDataUrl: dataUrl, sketchSource: 'canvas', sketchBase64: base64, sketchMimeType: 'image/png' });
        navigateTo('analyze');
      };
      reader.readAsDataURL(blob);
    }, 'image/png');
  });
}
