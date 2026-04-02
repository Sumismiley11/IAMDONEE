// pages/step-builder.js — Drag & Drop UI Builder
import { callAI } from '../utils/ai.js';
import { navigateTo } from '../utils/router.js';
import { getState, setState } from '../utils/state.js';

export function renderBuilderStep(container) {
    const page = document.createElement('div');
    page.className = 'step-page page';

    page.innerHTML = `
    <div style="display:flex;height:100vh;">

      <!-- LEFT TOOLBAR -->
      <div style="width:220px;background:#111;padding:16px;border-right:1px solid #222;">
        <h3 style="margin-bottom:12px;">🧩 Elements</h3>

        <div class="draggable" draggable="true" data-type="navbar">🧭 Navbar</div>
        <div class="draggable" draggable="true" data-type="hero">🦸 Hero</div>
        <div class="draggable" draggable="true" data-type="card">📦 Card</div>
        <div class="draggable" draggable="true" data-type="button">🔘 Button</div>
        <div class="draggable" draggable="true" data-type="footer">🦶 Footer</div>

        <button id="generate-btn" class="btn btn-primary" style="margin-top:20px;">
          ⚡ Generate Lessons
        </button>
      </div>

      <!-- CANVAS -->
      <div id="canvas"
        style="flex:1;background:#0a0a1a;padding:20px;overflow:auto;">
        <p style="opacity:0.6;">Drag elements here 👇</p>
      </div>

    </div>
  `;

    container.appendChild(page);

    const canvas = page.querySelector('#canvas');

    // DRAG START
    page.querySelectorAll('.draggable').forEach(el => {
        el.addEventListener('dragstart', e => {
            e.dataTransfer.setData('type', el.dataset.type);
        });
    });

    // ALLOW DROP
    canvas.addEventListener('dragover', e => e.preventDefault());

    // DROP
    canvas.addEventListener('drop', e => {
        e.preventDefault();
        const type = e.dataTransfer.getData('type');

        const element = createElement(type);
        canvas.appendChild(element);
    });

    // GENERATE LESSONS BUTTON


    page.querySelector('#generate-btn').onclick = async () => {
        const elements = [...canvas.children].map(el => el.dataset.type);

        try {
            const result = await callAI([
                {
                    role: "user",
                    content: `Generate full HTML, CSS and JS for a website with these elements: ${elements.join(", ")}. Return clean code.`
                }
            ]);

            console.log(result);

            alert("✅ Code generated! Check console");
        } catch (err) {
            alert("❌ AI error: " + err.message);
        }
    };
}
canvas.style.position = 'relative';
canvas.style.minHeight = '100%';

// CREATE UI ELEMENTS
function createElement(type) {
    const el = document.createElement('div');
    el.className = 'builder-element';
    el.dataset.type = type;

    el.style = `
    position: absolute;
    left: 100px;
    top: 100px;
    background:#1a1a2e;
    padding:20px;
    border-radius:12px;
    border:1px solid #333;
    cursor:move;
    min-width:120px;
  `;

    // Content
    switch (type) {
        case 'navbar':
            el.innerHTML = `<b contenteditable="true">Navbar</b>`;
            break;
        case 'hero':
            el.innerHTML = `<h2 contenteditable="true">Hero Title</h2>`;
            break;
        case 'card':
            el.innerHTML = `<p contenteditable="true">Card Content</p>`;
            break;
        case 'button':
            el.innerHTML = `<button contenteditable="true">Click</button>`;
            break;
        case 'footer':
            el.innerHTML = `<small contenteditable="true">Footer</small>`;
            break;
    }

    makeDraggable(el);
    return el;
}
function makeDraggable(el) {
    let offsetX = 0, offsetY = 0, isDragging = false;

    el.addEventListener('mousedown', (e) => {
        isDragging = true;
        offsetX = e.offsetX;
        offsetY = e.offsetY;
        el.style.zIndex = 1000;
    });

    document.addEventListener('mousemove', (e) => {
        if (!isDragging) return;

        el.style.left = (e.pageX - offsetX) + 'px';
        el.style.top = (e.pageY - offsetY) + 'px';
    });

    document.addEventListener('mouseup', () => {
        isDragging = false;
    });
}