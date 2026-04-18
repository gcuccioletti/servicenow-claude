import { processChatMessage } from "../services/anthropicService.js";

export async function chatController(req, res) {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    const result = await processChatMessage(message);

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}