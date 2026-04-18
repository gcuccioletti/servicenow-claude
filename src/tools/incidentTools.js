export const incidentTools = [
  {
    name: "get_incident_by_number",
    description:
      "Fetch a specific incident from ServiceNow using its number, for example INC0012345.",
    input_schema: {
      type: "object",
      properties: {
        number: {
          type: "string",
          description: "Incident number, for example INC0012345",
        },
      },
      required: ["number"],
    },
  },
  {
    name: "get_user_by_name",
    description:
      "Search users in ServiceNow by name, email, or username.",
    input_schema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "User name, email, or username",
        },
        limit: {
          type: "number",
          description: "Maximum number of results",
        },
      },
      required: ["query"],
    },
  },
  {
    name: "get_incidents",
    description:
      "Fetch multiple incidents from ServiceNow using filters such as priority, state, assigned user, or text.",
    input_schema: {
      type: "object",
      properties: {
        priority: {
          type: "string",
          description: "Priority value such as 1, 2, 3, 4, or 5",
        },
        state: {
          type: "string",
          description: "State value such as 1, 2, 3, 6, or 7",
        },
        assigned_to: {
          type: "string",
          description: "Assigned user name",
        },
        short_description_contains: {
          type: "string",
          description: "Text to search in short description",
        },
        limit: {
          type: "number",
          description: "Maximum number of results",
        },
      },
      required: [],
    },
  },
  {
    name: "get_request_item_by_number",
    description:
      "Fetch a specific ServiceNow request item using its number, for example RITM0012345. Optionally include catalog variables and catalog tasks.",
    input_schema: {
      type: "object",
      properties: {
        number: {
          type: "string",
          description: "Request item number, for example RITM0012345",
        },
        include_variables: {
          type: "boolean",
          description: "Whether to include catalog variables. Defaults to true.",
        },
        include_tasks: {
          type: "boolean",
          description: "Whether to include catalog tasks under the request item. Defaults to true.",
        },
      },
      required: ["number"],
    },
  },
/*   {
    name: "get_request_item_by_number",
    description:
      "Fetch a specific ServiceNow request item using its number, for example RITM0012345. Optionally include catalog variables.",
    input_schema: {
      type: "object",
      properties: {
        number: {
          type: "string",
          description: "Request item number, for example RITM0012345",
        },
        include_variables: {
          type: "boolean",
          description: "Whether to include catalog variables. Defaults to true.",
        },
      },
      required: ["number"],
    },
  }, */
]