import { getApiKey } from './state.js';

const API_URL = "https://openrouter.ai/api/v1/chat/completions";

export async function callAI(messages) {
    const key = getApiKey();
    if (!key) throw new Error("NO_API_KEY");

    const res = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${key}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            model: "meta-llama/llama-3.2-11b-vision-instruct",
            messages
        })
    });

    if (!res.ok) {
        const err = await res.text();
        throw new Error(err);
    }

    const data = await res.json();
    return data.choices[0].message.content;
}