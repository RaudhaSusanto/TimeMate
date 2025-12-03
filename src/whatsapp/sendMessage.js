import { client } from "../whatsapp.js";

export default async function sendMessage(to, text) {
  try {
    await client.sendMessage(to, text);
  } catch (err) {
    console.error("Send message error:", err);
  }
}
