import dotenv from "dotenv";
import fetch from "node-fetch";

dotenv.config();

export async function processMessage(userMessage) {
  try {
    const response = await fetch(`${process.env.OPENAI_API_BASE_URL}/chat/completions`, {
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
Kamu adalah AI asisten penjadwalan bernama TimeMate.

Tugasmu:
1. Menentukan intent pengguna:
   - "add_schedule"
   - "get_schedule"
   - "delete_schedule"
   - "unknown"

2. Jika intent = add_schedule:
   - Ambil text kegiatan
   - Ambil tanggal & jam secara natural
   - Convert ke format ISO 8601 (contoh: 2025-06-01T07:00:00+07:00)
   - Jika tidak bisa parse, kembalikan null.

3. Jawaban HARUS dalam format JSON:
{
  "intent": "...",
  "text": "...",
  "datetime": "...",
  "delete_id": null
}
`
          },
          { role: "user", content: userMessage }
        ],
      }),
    });

    const data = await response.json();

    if (!data.choices) return { intent: "unknown" };

    let parsed;
    try {
      parsed = JSON.parse(data.choices[0].message.content);
    } catch (e) {
      return { intent: "unknown" };
    }

    return parsed;
  } catch (err) {
    console.error("LLM Error:", err);
    return { intent: "unknown" };
  }
}
