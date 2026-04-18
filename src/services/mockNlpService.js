function normalizeSpaces(text) {
  return text.replace(/\s+/g, " ").trim();
}

function extractIncidentNumber(message) {
  const match = message.match(/\bINC\d+\b/i);
  return match ? match[0].toUpperCase() : null;
}

function extractRequestItemNumber(message) {
  const match = message.match(/\bRITM\d+\b/i);
  return match ? match[0].toUpperCase() : null;
}

function extractLimit(message) {
  const match = message.match(/\b(\d{1,2})\b/);
  if (!match) return 5;
  const value = Number(match[1]);
  if (Number.isNaN(value)) return 5;
  return Math.max(1, Math.min(value, 20));
}

function extractPriority(message) {
  const text = message.toLowerCase();

  if (/\bcritical\b|\bp1\b|\bpriority 1\b/.test(text)) return "1";
  if (/\bhigh\b|\bp2\b|\bpriority 2\b/.test(text)) return "2";
  if (/\bmoderate\b|\bmedium\b|\bp3\b|\bpriority 3\b/.test(text)) return "3";
  if (/\blow\b|\bp4\b|\bpriority 4\b/.test(text)) return "4";
  if (/\bplanning\b|\bp5\b|\bpriority 5\b/.test(text)) return "5";

  return undefined;
}

function extractState(message) {
  const text = message.toLowerCase();

  if (/\bopen\b|\bnew\b/.test(text)) return "1";
  if (/\bin progress\b/.test(text)) return "2";
  if (/\bon hold\b/.test(text)) return "3";
  if (/\bresolved\b/.test(text)) return "6";
  if (/\bclosed\b/.test(text)) return "7";

  return undefined;
}

function extractAssignedTo(message) {
  const patterns = [
    /assigned to ([a-z0-9 .,'_-]+)/i,
    /for ([a-z0-9 .,'_-]+) assigned incidents/i,
  ];

  for (const pattern of patterns) {
    const match = message.match(pattern);
    if (match?.[1]) return normalizeSpaces(match[1]);
  }

  return undefined;
}

function extractUserQuery(message) {
  const patterns = [
    /search for user (.+)$/i,
    /find user (.+)$/i,
    /look up user (.+)$/i,
    /lookup user (.+)$/i,
    /search user (.+)$/i,
  ];

  for (const pattern of patterns) {
    const match = message.match(pattern);
    if (match?.[1]) return normalizeSpaces(match[1]);
  }

  return undefined;
}

function extractDescriptionSearch(message) {
  const patterns = [
    /with (.+?) in (?:description|short description)/i,
    /containing (.+)$/i,
    /with (.+)$/i,
    /about (.+)$/i,
  ];

  for (const pattern of patterns) {
    const match = message.match(pattern);
    if (match?.[1]) return normalizeSpaces(match[1]);
  }

  return undefined;
}

export function detectIntent(message) {
  const text = normalizeSpaces(message);
  const lower = text.toLowerCase();
  const incidentNumber = extractIncidentNumber(text);
  const requestItemNumber = extractRequestItemNumber(text);
  const userQuery = extractUserQuery(text);

  if (requestItemNumber) {
    return {
      intent: "get_request_item_by_number",
      params: {
        number: requestItemNumber,
        include_variables: false,
        include_tasks: true,
      },
    };
  }  

  if (incidentNumber) {
    return {
      intent: "get_incident_by_number",
      params: {
        number: incidentNumber,
      },
    };
  }

  if (userQuery) {
    return {
      intent: "get_user_by_name",
      params: {
        query: userQuery,
        limit: 5,
      },
    };
  }

  if (
    /\bincidents?\b|\btickets?\b/.test(lower) &&
    /\bshow\b|\blist\b|\bfind\b|\bget\b/.test(lower)
  ) {
    return {
      intent: "get_incidents",
      params: {
        priority: extractPriority(text),
        state: extractState(text),
        assigned_to: extractAssignedTo(text),
        short_description_contains: extractDescriptionSearch(text),
        limit: extractLimit(text),
      },
    };
  }

  return {
    intent: "fallback",
    params: {},
  };
}