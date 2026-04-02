// pages/step-chat.js — Step 6: Post-completion AI chat

import { navigateTo } from '../utils/router.js';
import { getState, setState } from '../utils/state.js';
import { renderProgressBar, renderMarkdownish, showToast } from '../utils/ui.js';
import { chatAboutProject } from '../utils/gemini.js';
import { getApiKey } from '../utils/state.js';

const SUGGESTED_PROMPTS = [
  'How do I add a contact form that actually sends emails?',
  'How do I add a dark/light mode toggle?',
  'How do I make my site mobile-friendly?',
  'How do I add a smooth loading animation?',
  'How do I add Google Analytics to track visitors?',
  'How do I add a photo gallery with lightbox?',
  'How do I change the font to something cooler?',
  'How do I add social media links?',
];

export function renderChatStep(container) {
  const state = getState();
  const history = state.chatHistory || [];

  const page = document.createElement('div');
  page.className = 'chat-page page';
  renderProgressBar(page, 'chat');

  const hero = document.createElement('div');
  hero.className = 'chat-hero';
  hero.innerHTML = `
    <span class="confetti-emoji">🎉</span>
    <h1 class="gradient-text">You did it!</h1>
    <p style="font-size:1.05rem;margin-top:12px;max-width:500px;margin-left:auto;margin-right:auto;">
      You've learned HTML, CSS, JavaScript <em>and</em> deployment. Your site is live! 🌐<br/>
      Now ask me anything — want to add features, fix something, or just explore?
    </p>
    <div style="margin-top:16px;display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
      <button class="btn btn-ghost btn-sm" id="go-back-lessons">← Review Lessons</button>
      <button class="btn btn-ghost btn-sm" id="start-over-btn">🔄 Build Another Site</button>
    </div>
  `;
  page.appendChild(hero);

  const chatContainer = document.createElement('div');
  chatContainer.className = 'chat-container';

  const messagesDiv = document.createElement('div');
  messagesDiv.className = 'chat-messages';
  messagesDiv.id = 'chat-messages';

  // Suggested prompts
  const suggestedDiv = document.createElement('div');
  suggestedDiv.className = 'suggested-prompts';
  suggestedDiv.id = 'suggested-prompts';

  // Show random selection of 4 prompts
  const shown = SUGGESTED_PROMPTS.sort(() => 0.5 - Math.random()).slice(0, 4);
  shown.forEach(prompt => {
    const chip = document.createElement('button');
    chip.className = 'prompt-chip';
    chip.textContent = prompt;
    chip.addEventListener('click', () => sendMessage(prompt));
    suggestedDiv.appendChild(chip);
  });

  chatContainer.appendChild(messagesDiv);

  // Load history
  if (history.length > 0) {
    history.forEach(msg => appendMessage(msg.role, msg.text, false));
  } else {
    // Initial AI message
    const welcomeMsg = `👋 Hey! I'm your personal web dev assistant. You've already built your **${state.idea}** website — that's genuinely impressive!\n\nNow I'm here to help you take it further. Ask me anything:\n- How to add new features\n- How to fix something that doesn't look right\n- How to make it faster or more beautiful\n- Any web dev question you have!\n\nWhat would you like to improve? 🚀`;
    appendMessage('ai', welcomeMsg, false);
  }

  chatContainer.appendChild(suggestedDiv);
  page.appendChild(chatContainer);

  // Input bar
  const inputBar = document.createElement('div');
  inputBar.className = 'chat-input-bar';
  inputBar.innerHTML = `
    <div class="chat-input-inner">
      <textarea
        id="chat-input"
        placeholder="Ask anything about your website... e.g. 'How do I add a gallery page?'"
        rows="1"
      ></textarea>
      <button class="chat-send-btn" id="send-btn" title="Send">➤</button>
    </div>
  `;
  page.appendChild(inputBar);
  container.appendChild(page);

  const chatInput = page.querySelector('#chat-input');
  const sendBtn = page.querySelector('#send-btn');

  // Auto-resize textarea
  chatInput.addEventListener('input', () => {
    chatInput.style.height = 'auto';
    chatInput.style.height = Math.min(chatInput.scrollHeight, 120) + 'px';
  });

  // Send on Enter (Shift+Enter for newline)
  chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      triggerSend();
    }
  });

  sendBtn.addEventListener('click', triggerSend);

  page.querySelector('#go-back-lessons').addEventListener('click', () => navigateTo('learn'));
  page.querySelector('#start-over-btn').addEventListener('click', () => {
    if (confirm('Start fresh with a new website idea? Your current chat will be saved.')) {
      navigateTo('landing');
    }
  });

  function triggerSend() {
    const msg = chatInput.value.trim();
    if (!msg) return;
    sendMessage(msg);
    chatInput.value = '';
    chatInput.style.height = 'auto';
  }

  async function sendMessage(text) {
    // Hide suggested prompts after first message
    page.querySelector('#suggested-prompts').style.display = 'none';

    appendMessage('user', text, true);

    if (!getApiKey()) {
      appendMessage('ai', '⚠️ No API key set! Please click the ⚙️ API Key button in the top right to add your Gemini API key.', true);
      return;
    }

    // Typing indicator
    const typingId = appendTyping();
    sendBtn.disabled = true;

    try {
      const updatedHistory = [...history, { role: 'user', text }];
      const response = await chatAboutProject({
        message: text,
        idea: state.idea,
        palette: state.palette,
        lessons: state.lessons,
        history: updatedHistory,
      });

      removeTyping(typingId);
      appendMessage('ai', response, true);

      // Save to history
      updatedHistory.push({ role: 'ai', text: response });
      setState({ chatHistory: updatedHistory.slice(-20) }); // keep last 20
      history.push({ role: 'user', text }, { role: 'ai', text: response });
    } catch (err) {
      removeTyping(typingId);
      appendMessage('ai', `😅 Something went wrong: ${err.message}. Try again!`, true);
    } finally {
      sendBtn.disabled = false;
    }

    scrollToBottom();
  }

  function appendMessage(role, text, animate = true) {
    const msg = document.createElement('div');
    msg.className = `chat-msg ${role}`;
    if (!animate) msg.style.animation = 'none';

    const processedText = renderMarkdownish(text);

    msg.innerHTML = `
      <div class="chat-avatar ${role}">${role === 'ai' ? '🤖' : '👤'}</div>
      <div class="chat-bubble">${processedText}</div>
    `;

    messagesDiv.appendChild(msg);
    if (animate) scrollToBottom();
    return msg;
  }

  function appendTyping() {
    const id = `typing-${Date.now()}`;
    const msg = document.createElement('div');
    msg.className = 'chat-msg ai chat-typing';
    msg.id = id;
    msg.innerHTML = `
      <div class="chat-avatar ai">🤖</div>
      <div class="chat-bubble" style="display:flex;align-items:center;gap:8px;">
        <div class="loading-dots" style="margin:4px 0;">
          <div class="loading-dot"></div>
          <div class="loading-dot"></div>
          <div class="loading-dot"></div>
        </div>
        <span style="font-size:0.85rem;color:var(--text-muted);">Thinking...</span>
      </div>
    `;
    messagesDiv.appendChild(msg);
    scrollToBottom();
    return id;
  }

  function removeTyping(id) {
    document.getElementById(id)?.remove();
  }

  function scrollToBottom() {
    const msgs = document.getElementById('chat-messages');
    if (msgs) {
      msgs.scrollIntoView({ block: 'end', behavior: 'smooth' });
    }
  }
}
