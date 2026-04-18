import { detectIntent } from "./mockNlpService.js";
import {
  getIncidentByNumber,
  getUserByName,
  getIncidents,
  getRequestItemByNumber,
} from "./serviceNowService.js";

function formatIncident(incident) {
  return [
    `Incident: ${incident.number}`,
    `Short description: ${incident.short_description || "N/A"}`,
    `Priority: ${incident.priority || "N/A"}`,
    `State: ${incident.state || "N/A"}`,
    `Assigned to: ${incident.assigned_to || "N/A"}`,
    `Opened at: ${incident.opened_at || "N/A"}`,
    `Updated at: ${incident.sys_updated_on || "N/A"}`,
  ].join("\n");
}

function formatRequestItem(item) {
  const lines = [
    `Request item: ${item.number}`,
    `Short description: ${item.short_description || "N/A"}`,
    `Catalog item: ${item.cat_item || "N/A"}`,
    `Requested for: ${item.requested_for || "N/A"}`,
    `Request: ${item.request || "N/A"}`,
    `Approval: ${item.approval || "N/A"}`,
    `State: ${item.state || "N/A"}`,
    `Stage: ${item.stage || "N/A"}`,
    `Assigned to: ${item.assigned_to || "N/A"}`,
    `Opened at: ${item.opened_at || "N/A"}`,
    `Updated at: ${item.sys_updated_on || "N/A"}`,
  ];

  if (item.variables?.length) {
    lines.push("");
    lines.push("Variables:");

    item.variables
      .sort((a, b) => {
        const aOrder = Number(a.order ?? 999999);
        const bOrder = Number(b.order ?? 999999);
        return aOrder - bOrder;
      })
      .forEach((v, index) => {
        lines.push(
          `${index + 1}. ${v.label || v.name || "Unnamed variable"}: ${v.display_value || v.value || "N/A"}`
        );
      });
  } else {
    lines.push("");
    lines.push("Variables: none found");
  }

  if (item.variables_error) {
    lines.push(`Variables error: ${item.variables_error}`);
  }

  if (item.tasks?.length) {
    lines.push("");
    lines.push("Catalog tasks:");

    item.tasks.forEach((t, index) => {
      lines.push(
        `${index + 1}. ${t.number || "N/A"} | ${t.short_description || "No description"} | state=${t.state || "N/A"} | assigned_to=${t.assigned_to || "N/A"} | group=${t.assignment_group || "N/A"} | priority=${t.priority || "N/A"}`
      );
    });
  } else {
    lines.push("");
    lines.push("Catalog tasks: none found");
  }

  if (item.tasks_error) {
    lines.push(`Tasks error: ${item.tasks_error}`);
  }

  return lines.join("\n");
}

function formatUsers(users, query) {
  if (!users.length) {
    return `No users found for "${query}".`;
  }

  return [
    `Found ${users.length} user(s) for "${query}":`,
    ...users.map((u, index) =>
      `${index + 1}. ${u.name || "N/A"} | ${u.email || "no email"} | ${u.user_name || "no username"} | ${u.title || "no title"}`
    ),
  ].join("\n");
}

function formatIncidentList(incidents, filters) {
  if (!incidents.length) {
    return "No incidents found for the requested filters.";
  }

  const headerParts = ["Found incidents"];
  if (filters.priority) headerParts.push(`priority=${filters.priority}`);
  if (filters.state) headerParts.push(`state=${filters.state}`);
  if (filters.assigned_to) headerParts.push(`assigned_to=${filters.assigned_to}`);
  if (filters.short_description_contains) {
    headerParts.push(`text="${filters.short_description_contains}"`);
  }

  return [
    `${headerParts.join(" | ")}:`,
    ...incidents.map((i, index) =>
      `${index + 1}. ${i.number} | ${i.short_description || "No description"} | priority=${i.priority || "N/A"} | state=${i.state || "N/A"} | assigned_to=${i.assigned_to || "N/A"}`
    ),
  ].join("\n");
}

export async function processMockMessage(message) {
  const { intent, params } = detectIntent(message);
  
  console.log("Mock intent:", intent);
  console.log("Mock params:", params);

  switch (intent) {
    case "get_request_item_by_number": {
      const item = await getRequestItemByNumber(params);
      return formatRequestItem(item);
    }

    case "get_incident_by_number": {
      const incident = await getIncidentByNumber(params);
      return formatIncident(incident);
    }

    case "get_user_by_name": {
      const users = await getUserByName(params);
      return formatUsers(users, params.query);
    }

    case "get_incidents": {
      const incidents = await getIncidents(params);
      return formatIncidentList(incidents, params);
    }

    default:
      return [
        "Smart mock mode is active.",
        "Try one of these examples:",
        '- "Show incident INC0012345"',
        '- "Show request item RITM0012345"',
        '- "Search for user Gerry Cuccioletti"',
        '- "List 5 critical incidents"',
      ].join("\n");
    }
}