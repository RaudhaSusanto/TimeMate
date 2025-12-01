import fetch from "node-fetch";
import dotenv from "dotenv";
dotenv.config();

export async function runNLP(text) {
  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: process.env.MODEL,
        messages: [
          {
            role: "system",
            content: `
Kamu adalah NLP parser untuk aplikasi TimeMate.

Tugasmu:
1. Pahami perintah user dalam bahasa Indonesia.
2. Keluarkan JSON dengan format:
{
  "intent": "...",     // add_schedule, list_schedule, delete_schedule, unknown
  "text": "...",       // hanya untuk add_schedule
  "datetime": "...",   // format YYYY-MM-DD HH:MM
  "delete_id": 0       // hanya untuk delete_schedule
}

Rules:
- "lihat jadwal", "jadwal saya" → intent=list_schedule
- "hapus jadwal 3", "hapus nomor 2" → intent=delete_schedule
- Kalimat seperti "aku besok kelas jam 7 pagi" → intent=add_schedule
- Jika tidak paham → intent=unknown
            `
          },
          { role: "user", content: text }
        ],
      }),
    });

    const data = await response.json();

    if (!data.choices) {
      console.log("Error:", data);
      return { intent: "unknown" };
    }

    const parsed = data.choices[0].message.content;

    return JSON.parse(parsed);
  } catch (err) {
    console.error("Agent NLP Error:", err);
    return { intent: "unknown" };
  }
}
