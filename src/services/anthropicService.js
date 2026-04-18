import Anthropic from "@anthropic-ai/sdk";
import { env } from "../config/env.js";
import { incidentTools } from "../tools/incidentTools.js";
import { runTool } from "./toolRunner.js";
import { processMockMessage } from "./mockService.js";

const anthropic = new Anthropic({
  apiKey: env.anthropicApiKey,
});

function extractText(blocks) {
  return (blocks || [])
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("\n")
    .trim();
}

export async function processChatMessage(userMessage) {
  if (!env.useClaude) {
    return processMockMessage(userMessage);
  }

  const system = `
You are a ServiceNow assistant.

Rules:
- Use get_request_item_by_number when the user asks about one specific request item number, for example RITM0012345.
- When returning a request item, include variables and tasks if the tool returned them.
- Use get_incident_by_number when the user asks about one specific incident number.
- Use get_user_by_name when the user wants to find a user by name, email, or username.
- Use get_incidents when the user wants multiple incidents filtered or listed.
- Never invent data.
- If a tool is needed, use it.
- Be concise and clear.
`;

  let messages = [
    { role: "user", content: userMessage }
  ];

  for (let i = 0; i < 5; i++) {
    const response = await anthropic.messages.create({
      model: env.claudeModel,
      max_tokens: 1000,
      system,
      tools: incidentTools,
      messages,
    });

    const text = extractText(response.content);
    const toolUses = (response.content || []).filter(
      (block) => block.type === "tool_use"
    );

    // If Claude produced a final text answer and no more tools, return it
    if (text && toolUses.length === 0) {
      return text;
    }

    // If no tools and no text, return raw content for debugging
/*     if (!text && toolUses.length === 0) {
      return `No text response returned by Claude.\nRaw content:\n${JSON.stringify(response.content, null, 2)}`;
    }
 */    
    if (!text && toolUses.length === 0) {
      return "The tool ran successfully, but Claude did not generate a final text response.";
    }

    // Add assistant response to conversation
    messages.push({
      role: "assistant",
      content: response.content,
    });

    // Execute all requested tools
    const toolResults = [];
    for (const toolUse of toolUses) {
      const result = await runTool(toolUse.name, toolUse.input);

      toolResults.push({
        type: "tool_result",
        tool_use_id: toolUse.id,
        content: JSON.stringify(result, null, 2),
      });
    }

    // Send tool results back to Claude
    messages.push({
      role: "user",
      content: toolResults,
    });
  }

  return "The assistant did not produce a final answer after several tool rounds.";
}