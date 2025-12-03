// src/agent/llmAgent.js
import dotenv from "dotenv";
import fetch from "node-fetch";
dotenv.config();

/**
 * Call OpenAI-style API to process message
 */
export async function processMessage(userMessage) {
  try {
    const response = await fetch(
      `${process.env.OPENAI_API_BASE_URL}/chat/completions`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: process.env.MODEL,
          temperature: 0, // BIAR NGGAK HALUSINASI
          messages: [
            {
              role: "system",
              content: `
Kamu adalah AI agent bernama "TimeMate LLM Agent".
Tugasmu hanya satu: membaca pesan pengguna dan mengubahnya menjadi JSON.

⚠️ ATURAN KERAS:
- Jawab HANYA dalam JSON.
- Jangan menambahkan penjelasan lain.
- Jangan menggunakan opini.
- Jangan output teks di luar JSON.
- Jika tidak paham, kembalikan intent = "unknown".

📌 INTENT YANG DIDUKUNG:
- add_schedule
- get_schedule
- delete_schedule
- find_free_time
- unknown

📌 PERILAKU:
1. Jika pengguna meminta membuat jadwal:
   → intent = "add_schedule"
   → ekstrak tanggal + jam pakai bahasa alami
   → datetime = format ISO (contoh: 2025-02-01T07:00:00+07:00)
   → text = deskripsi kegiatan tanpa informasi tanggal/jam

2. Jika pengguna bertanya jadwal:
   → intent = "get_schedule"

3. Jika pengguna ingin waktu kosong (slot kosong):
   → intent = "find_free_time"

4. Jika pengguna ingin menghapus jadwal:
   → intent = "delete_schedule"
   → delete_id = angka dari pesan

5. Jika tidak ada kecocokan:
   → intent = "unknown"

📌 FORMAT WAJIB:
{
  "intent": "...",
  "text": "...",
  "datetime": "...",
  "delete_id": null
}
`
            },
            { role: "user", content: userMessage },
          ],
        }),
      }
    );

    const data = await response.json();

    if (!data.choices) {
      return { intent: "unknown", datetime: null, text: null, delete_id: null };
    }

    let parsed;
    try {
      parsed = JSON.parse(data.choices[0].message.content);
    } catch (err) {
      return { intent: "unknown", datetime: null, text: null, delete_id: null };
    }

    return parsed;
  } catch (err) {
    console.error("LLM Error:", err);
    return { intent: "unknown", datetime: null, text: null, delete_id: null };
  }
}
