import axios from "axios";
import chrono from "chrono-node";

/*
    ======================================================
    TIME MATE — LLM AGENT
    ======================================================
    Agent ini bertugas:
    - Mengubah bahasa natural → intent
    - Jika intent = ADD_SCHEDULE → parse tanggal dan waktu
    - Jika intent = GET_SCHEDULES
    - Jika intent = DELETE_SCHEDULE
    - Jika intent = UNKNOWN
*/

// ------------------------------
// Lokasi LLM — bisa diganti
// ------------------------------
const LLM_ENDPOINT = process.env.LLM_ENDPOINT || "http://localhost:11434/api/generate";

export async function analyzeMessage(message) {
  try {
    // ------------------------------
    // 1. DETEKSI INTENT SEDERHANA
    // ------------------------------
    const text = message.toLowerCase();

    if (text.includes("hapus") || text.includes("delete jadwal")) {
      return {
        intent: "DELETE",
        raw: message,
      };
    }

    if (
      text.includes("lihat jadwal") ||
      text.includes("jadwal aku") ||
      text.includes("ada jadwal apa")
    ) {
      return {
        intent: "SHOW",
        raw: message,
      };
    }

    // -----------------------------------------------
    // 2. DIANGGAP JADWAL → parse tanggal & waktu
    // -----------------------------------------------
    const parsed = chrono.parseDate(message);

    if (parsed) {
      return {
        intent: "ADD",
        raw: message,
        datetime: parsed.toISOString(),
      };
    }

    // -----------------------------------------------
    // 3. Jika tidak jelas → gunakan LLM
    // -----------------------------------------------
    const llmResponse = await askLLM(message);

    return llmResponse;
  } catch (e) {
    console.error("Agent error:", e);
    return {
      intent: "UNKNOWN",
      raw: message,
    };
  }
}

// ------------------------------------------------------
// FUNGSI MEMANGGIL LLM (Ollama / LMStudio / OpenAI / etc.)
// ------------------------------------------------------
async function askLLM(message) {
  try {
    const prompt = `
Kamu adalah agen NLP yang hanya menjawab dalam JSON.
Tugasmu: baca pesan pengguna dan tentukan apakah itu perintah jadwal.

Format:
{
  "intent": "ADD | SHOW | DELETE | UNKNOWN",
  "datetime": "ISO8601 atau null",
  "description": "teks asli atau ringkasan"
}

Pesan pengguna: "${message}"
`;

    const res = await axios.post(LLM_ENDPOINT, {
      model: "llama3", // bisa diganti
      prompt,
      stream: false,
    });

    let text = res.data.response || res.data.text || "{}";
    try {
      return JSON.parse(text);
    } catch {
      return { intent: "UNKNOWN", raw: message };
    }
  } catch (err) {
    console.error("LLM offline, fallback:", err.message);
    return {
      intent: "UNKNOWN",
      raw: message,
    };
  }
}
