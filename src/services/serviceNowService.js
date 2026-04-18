import axios from "axios";
import { env } from "../config/env.js";
import { requireString } from "../utils/validators.js";

const client = axios.create({
  baseURL: `${env.serviceNowInstance}/api/now/table`,
  auth: {
    username: env.serviceNowUsername,
    password: env.serviceNowPassword,
  },
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
  timeout: 20000,
});

export async function getIncidentByNumber({ number }) {
  requireString(number, "number");

  const res = await client.get("/incident", {
    params: {
      sysparm_query: `number=${number.trim()}`,
      sysparm_limit: 1,
      sysparm_display_value: true,
      sysparm_fields:
        "sys_id,number,short_description,description,priority,state,assigned_to,opened_at,sys_updated_on",
    },
  });

  const rows = res.data.result || [];

  if (!rows.length) {
    throw new Error(`Incident ${number} not found`);
  }

  return rows[0];
}

export async function getUserByName({ query, limit = 5 }) {
  requireString(query, "query");

  const res = await client.get("/sys_user", {
    params: {
      sysparm_query: `nameLIKE${query.trim()}^ORemailLIKE${query.trim()}^ORuser_nameLIKE${query.trim()}`,
      sysparm_limit: Math.min(Number(limit) || 5, 10),
      sysparm_display_value: true,
      sysparm_fields: "sys_id,name,email,user_name,title,active",
    },
  });

  return res.data.result || [];
}

export async function getIncidents({
  priority,
  state,
  assigned_to,
  short_description_contains,
  limit = 5,
} = {}) {
  const parts = [];

  if (priority) parts.push(`priority=${priority}`);
  if (state) parts.push(`state=${state}`);
  if (assigned_to) parts.push(`assigned_to.nameLIKE${assigned_to}`);
  if (short_description_contains) {
    parts.push(`short_descriptionLIKE${short_description_contains}`);
  }

  const sysparm_query = parts.join("^");

  const res = await client.get("/incident", {
    params: {
      sysparm_query,
      sysparm_limit: Math.min(Number(limit) || 5, 20),
      sysparm_display_value: true,
      sysparm_fields:
        "sys_id,number,short_description,priority,state,assigned_to,opened_at,sys_updated_on",
    },
  });

  return res.data.result || [];
}

/**
 * Get one Request Item (RITM) by number from sc_req_item.
 */

async function getRequestItemRecordByNumber(number) {
  requireString(number, "number");

  const res = await client.get("/sc_req_item", {
    params: {
      sysparm_query: `number=${number.trim()}`,
      sysparm_limit: 1,
      sysparm_display_value: true,
      sysparm_fields:
        "sys_id,number,short_description,cat_item,requested_for,request,approval,state,stage,assigned_to,opened_at,sys_updated_on",
    },
  });

  const rows = res.data.result || [];

  if (!rows.length) {
    throw new Error(`Request item ${number} not found`);
  }

  return rows[0];
}

/**
 * Get catalog variables for a Request Item using sc_item_option_mtom.
 *
 * Notes:
 * - request_item points back to the RITM sys_id
 * - sc_item_option.item_option_new holds metadata like label/name/order
 * - sc_item_option.value holds the stored value
 */
async function getRequestItemVariablesBySysId(requestItemSysId) {
  requireString(requestItemSysId, "requestItemSysId");

  const res = await client.get("/sc_item_option_mtom", {
    params: {
      sysparm_query: `request_item=${requestItemSysId}`,
      sysparm_limit: 200,
      sysparm_display_value: true,
      sysparm_fields:
        "sys_id,request_item,sc_item_option.value,sc_item_option.item_option_new.question_text,sc_item_option.item_option_new.name,sc_item_option.item_option_new.order,sc_item_option.item_option_new.type",
    },
  });

  const rows = res.data.result || [];

  return rows.map((row) => {
    const itemOption = row.sc_item_option || {};
    const itemOptionNew = itemOption.item_option_new || {};

    return {
      mtom_sys_id: row.sys_id || null,
      label: itemOptionNew.question_text || null,
      name: itemOptionNew.name || null,
      order: itemOptionNew.order || null,
      type: itemOptionNew.type || null,
      value: itemOption.value || null,
      display_value: itemOption.value || null,
    };
  });
}

async function getRequestItemTasksBySysId(requestItemSysId) {
  requireString(requestItemSysId, "requestItemSysId");

  const res = await client.get("/sc_task", {
    params: {
      sysparm_query: `request_item=${requestItemSysId}`,
      sysparm_limit: 100,
      sysparm_display_value: true,
      sysparm_fields:
        "sys_id,number,short_description,state,assignment_group,assigned_to,opened_at,sys_updated_on,due_date,priority",
    },
  });

  return res.data.result || [];
}
/**
 * Public function: get one RITM and its variables.
 */
/* export async function getRequestItemByNumber({ number, include_variables = true }) {
  const ritm = await getRequestItemRecordByNumber(number);

  let variables = [];

  if (include_variables) {
    variables = await getRequestItemVariablesBySysId(ritm.sys_id);
  }

  return {
    ...ritm,
    variables,
  };
} */
export async function getRequestItemByNumber({
  number,
  include_variables = true,
  include_tasks = true,
} = {}) {
  const ritm = await getRequestItemRecordByNumber(number);

  let variables = [];
  let variables_error = null;
  let tasks = [];
  let tasks_error = null;

  if (include_variables) {
    try {
      variables = await getRequestItemVariablesBySysId(ritm.sys_id);
    } catch (err) {
      variables_error =
        err.response?.status
          ? `Variable lookup failed with status ${err.response.status}`
          : err.message;
    }
  }

  if (include_tasks) {
    try {
      tasks = await getRequestItemTasksBySysId(ritm.sys_id);
    } catch (err) {
      tasks_error =
        err.response?.status
          ? `Task lookup failed with status ${err.response.status}`
          : err.message;
    }
  }

  return {
    ...ritm,
    variables,
    variables_error,
    tasks,
    tasks_error,
  };
}
