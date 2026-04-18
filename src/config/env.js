import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: process.env.PORT || 3000,
  useClaude: String(process.env.USE_CLAUDE).toLowerCase() === "true",
  mockMode: process.env.MOCK_MODE || "smart",
  anthropicApiKey: process.env.ANTHROPIC_API_KEY,
  claudeModel: process.env.CLAUDE_MODEL,
  serviceNowInstance: process.env.SERVICENOW_INSTANCE,
  serviceNowUsername: process.env.SERVICENOW_USERNAME,
  serviceNowPassword: process.env.SERVICENOW_PASSWORD,
};