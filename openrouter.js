// utils/openrouter.js — OpenRouter API integration

import { getApiKey } from './state.js';

const API_URL = "https://openrouter.ai/api/v1/chat/completions";

// You can change model anytime 👇
const MODEL = "openai/gpt-4o-mini";
// other good free ones:
// "mistralai/mistral-7b-instruct"
// "meta-llama/llama-3-8b-instruct"

async function callOpenRouter(messages) {
    const apiKey = getApiKey();
    if (!apiKey) throw new Error('NO_API_KEY');

    let response;

    try {
        response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${apiKey}`,
                "Content-Type": "application/json",
                "HTTP-Referer": window.location.origin, // required
                "X-Title": "WebCraft Academy"
            },
            body: JSON.stringify({
                model: MODEL,
                messages,
                temperature: 0.7
            })
        });
    } catch (err) {
        throw new Error('Network error — check your internet');
    }

    if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        const msg = err?.error?.message || `HTTP ${response.status}`;

        if (response.status === 401) throw new Error('BAD_API_KEY:' + msg);
        if (response.status === 429) throw new Error('Quota exceeded');

        throw new Error(msg);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || '';
}
export async function analyzeSketchAndGenerateLessons({ imageBase64, imageMimeType, idea, palette }) {

    const paletteDesc = palette
        ? `Color palette "${palette.name}" with colors: ${palette.colors.join(', ')}`
        : 'Default palette';

    const prompt = `
You are a friendly, encouraging web development teacher helping a beginner.

The student wants to build: "${idea}"
${paletteDesc}

Analyze their sketch and generate a complete lesson plan.

IMPORTANT:
- Return ONLY valid JSON
- No markdown
- No explanation outside JSON

Structure:
{
  "detectedElements": [],
  "projectSummary": "",
  "htmlLesson": {},
  "cssLesson": {},
  "jsLesson": {},
  "deployLesson": {}
}
`.trim();

    // ⚠️ NOTE: Most free models DON'T support images well
    // So we fallback to text-only if needed

    const messages = [
        {
            role: "user",
            content: imageBase64
                ? [
                    { type: "text", text: prompt },
                    {
                        type: "image_url",
                        image_url: {
                            url: `data:${imageMimeType || "image/png"};base64,${imageBase64}`
                        }
                    }
                ]
                : prompt
        }
    ];

    const raw = await callOpenRouter(messages);

    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Invalid AI response');

    return JSON.parse(jsonMatch[0]);
}
export async function chatAboutProject({ message, idea, palette, history }) {

    const paletteDesc = palette ? `using ${palette.name} colors` : '';

    const historyText = history
        .slice(-6)
        .map(m => `${m.role === 'user' ? 'User' : 'AI'}: ${m.text}`)
        .join('\n');

    const prompt = `
You are a friendly web dev teacher.

Project: "${idea}" ${paletteDesc}

${historyText ? `Previous:\n${historyText}` : ''}

User: "${message}"

Give:
1. Explanation
2. Code snippet
3. Where to place it

Keep it simple and encouraging.
`;

    return await callOpenRouter([
        { role: "user", content: prompt }
    ]);
}