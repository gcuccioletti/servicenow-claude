import {
  getIncidentByNumber,
  getUserByName,
  getIncidents,
  getRequestItemByNumber,
} from "./serviceNowService.js";

export async function runTool(name, input) {
  switch (name) {
    case "get_incident_by_number":
      return getIncidentByNumber(input);

    case "get_user_by_name":
      return getUserByName(input);

    case "get_incidents":
      return getIncidents(input);

    case "get_request_item_by_number":
      return getRequestItemByNumber(input);

    default:
      throw new Error(`Tool not supported: ${name}`);
  }
}