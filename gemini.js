// utils/gemini.js — Gemini API integration

import { getApiKey } from './state.js';

const MODELS = [
  'gemini-1.5-flash',
  'gemini-1.5-flash-latest',
  'gemini-2.0-flash',
];
const BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

async function callGemini(parts, modelIndex = 0) {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error('NO_API_KEY');

  const model = MODELS[modelIndex];
  const url = `${BASE}/${model}:generateContent?key=${apiKey}`;

  let response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 8192 },
      }),
    });
  } catch (networkErr) {
    throw new Error('Network error — check your internet connection');
  }

  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}));
    const msg = errBody?.error?.message || `HTTP ${response.status}`;
    console.error(`Gemini [${model}] error:`, msg, errBody);

    // Try next model if this one isn't available
    if ((response.status === 404 || response.status === 400) && modelIndex < MODELS.length - 1) {
      console.warn(`Retrying with ${MODELS[modelIndex + 1]}...`);
      return callGemini(parts, modelIndex + 1);
    }

    if (response.status === 400 && msg.toLowerCase().includes('api key')) {
      throw new Error('BAD_API_KEY:' + msg);
    }
    throw new Error(msg);
  }

  const data = await response.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

/**
 * Analyze a website sketch image + idea + palette
 * Returns structured lesson plan JSON
 */
export async function analyzeSketchAndGenerateLessons({ imageBase64, imageMimeType, idea, palette }) {
  const paletteDesc = palette
    ? `Color palette "${palette.name}" with colors: ${palette.colors.join(', ')}`
    : 'Default palette';

  const prompt = `
You are a friendly, encouraging web development teacher helping a complete beginner build their first website.

The student wants to build: "${idea}"
${paletteDesc}
They have provided a rough sketch/wireframe of their website layout (see image).

Analyze the sketch and generate a complete, personalized lesson plan. Return ONLY valid JSON (no markdown, no explanation outside JSON).

Return this exact structure:
{
  "detectedElements": [
    {
      "icon": "emoji",
      "type": "HTML Element / CSS Component / JS Feature",
      "name": "element name",
      "description": "short plain-English description"
    }
  ],
  "projectSummary": "2-3 sentence encouraging summary of what you detect in the sketch",
  "htmlLesson": {
    "title": "Building Your Website's Skeleton",
    "intro": "2-3 sentences plain english explanation of what HTML is and why we need it for THIS specific site",
    "concepts": ["concept 1", "concept 2", "concept 3"],
    "code": "complete HTML code for their specific site (full page, properly structured, realistic placeholder content relevant to their idea)",
    "codeExplanation": "explain each major section of the HTML code in simple terms",
    "task": {
      "title": "Your HTML Task",
      "steps": ["step 1", "step 2", "step 3", "step 4"]
    },
    "tip": "a helpful beginner tip related to HTML"
  },
  "cssLesson": {
    "title": "Making It Look Amazing",
    "intro": "2-3 sentences plain english explanation of what CSS is and why we need it for THIS specific site",
    "concepts": ["concept 1", "concept 2", "concept 3"],
    "code": "complete CSS code that styles the HTML above using the chosen color palette (${paletteDesc}), modern design, responsive",
    "codeExplanation": "explain each major CSS section in simple terms",
    "task": {
      "title": "Your CSS Task",
      "steps": ["step 1", "step 2", "step 3", "step 4"]
    },
    "tip": "a helpful beginner tip related to CSS"
  },
  "jsLesson": {
    "title": "Adding Life & Interactivity",
    "intro": "2-3 sentences plain english explanation of what JavaScript is and why we need it for THIS specific site",
    "concepts": ["concept 1", "concept 2", "concept 3"],
    "code": "complete JavaScript code that adds relevant interactivity (e.g. mobile menu toggle, smooth scroll, contact form handling, image gallery, etc.) specific to their site idea",
    "codeExplanation": "explain each function and what it does in simple terms",
    "task": {
      "title": "Your JavaScript Task",
      "steps": ["step 1", "step 2", "step 3", "step 4"]
    },
    "tip": "a helpful beginner tip related to JavaScript"
  },
  "deployLesson": {
    "title": "Going Live! Deploy to the World",
    "intro": "Encouraging intro about what deployment means and why it's exciting",
    "steps": [
      {
        "num": 1,
        "title": "Install VS Code",
        "detail": "Download and install VS Code from code.visualstudio.com — it's free and the most popular code editor in the world"
      },
      {
        "num": 2,
        "title": "Create your project folder",
        "detail": "Create a folder on your desktop called '${idea.substring(0,20).replace(/[^a-z0-9]/gi,'-').toLowerCase()}-website', then open it in VS Code"
      },
      {
        "num": 3,
        "title": "Create your files",
        "detail": "Inside VS Code, create 3 files: index.html, style.css, and script.js. Copy your code into each file."
      },
      {
        "num": 4,
        "title": "Create a GitHub account",
        "detail": "Go to github.com and create a free account. GitHub is where millions of developers store and share code."
      },
      {
        "num": 5,
        "title": "Create a new repository",
        "detail": "Click the + button on GitHub → New Repository. Name it 'my-website', set it to Public, click Create."
      },
      {
        "num": 6,
        "title": "Upload your files",
        "detail": "On your new repository page, click 'uploading an existing file', drag your 3 files, write a message like 'my first website', and click Commit."
      },
      {
        "num": 7,
        "title": "Enable GitHub Pages",
        "detail": "Go to Settings → Pages → Source → select 'main' branch → click Save. Wait 2 minutes, then your site is LIVE!"
      }
    ],
    "congratsMessage": "A warm, personal congratulations message telling them their site is now live and they are officially a web developer!"
  }
}
`.trim();

  const parts = [
    { text: prompt },
  ];

  if (imageBase64) {
    parts.push({
      inlineData: {
        mimeType: imageMimeType || 'image/png',
        data: imageBase64,
      }
    });
  }

  const raw = await callGemini(parts);

  // Extract JSON from response (sometimes wrapped in markdown)
  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('Invalid AI response format');

  return JSON.parse(jsonMatch[0]);
}

/**
 * Chat with AI about the user's project
 */
export async function chatAboutProject({ message, idea, palette, lessons, history }) {
  const paletteDesc = palette ? `using the "${palette.name}" color palette` : '';
  const historyText = history
    .slice(-6) // last 6 messages for context
    .map(m => `${m.role === 'user' ? 'Student' : 'Teacher'}: ${m.text}`)
    .join('\n');

  const prompt = `
You are a friendly, patient web development teacher. Your student has just built their first website: "${idea}" ${paletteDesc}.

They have already completed their HTML, CSS, and JavaScript code as part of a lesson. Now they want to ask you questions about how to improve or extend their site.

${historyText ? `\nPrevious conversation:\n${historyText}\n` : ''}

Student's question: "${message}"

Respond in a helpful, encouraging way. If they ask about adding a feature or editing code, provide:
1. A brief plain-English explanation of what needs to change
2. The exact code snippet to add or modify (use a code block)
3. Where exactly to put it in their file

Keep it simple, friendly and specific to their project. Use emojis to be encouraging!
`.trim();

  return await callGemini([{ text: prompt }]);
}
