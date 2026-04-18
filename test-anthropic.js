import Anthropic from "@anthropic-ai/sdk";
import dotenv from "dotenv";

dotenv.config();

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

try {
  const res = await client.messages.create({
    model: process.env.CLAUDE_MODEL || "claude-sonnet-4-5",
    max_tokens: 20,
    messages: [
      { role: "user", content: "Say hello in one word." }
    ]
  });

  console.log("SUCCESS");
  console.log(JSON.stringify(res.content, null, 2));
} catch (err) {
  console.error("FAILED");
  console.error("status:", err.status);
  console.error("message:", err.error?.message || err.message);
}