const BASE_URL = (process.env.LISTMONK_URL || 'https://mail.afterstub.com').replace(/\/+$/, '');
const API_USER = process.env.LISTMONK_API_USER;
const API_TOKEN = process.env.LISTMONK_API_TOKEN;
const LIST_ID = Number(process.env.LISTMONK_LIST_ID || '3');
const TEMPLATE_ID = Number(process.env.LISTMONK_TEMPLATE_ID || '6');
const UNSUB_CAMPAIGN_UUID =
  process.env.LISTMONK_UNSUB_CAMPAIGN_UUID || 'cf64e70a-8b0e-4175-8097-9c03741d5d8b';
const POLL_INTERVAL_MS = Math.max(15, Number(process.env.POLL_INTERVAL_SECONDS || '300')) * 1000;
const START_AFTER_MS = process.env.START_AFTER ? Date.parse(process.env.START_AFTER) : null;
const DRY_RUN = process.env.DRY_RUN === 'true';
const RUN_ONCE = process.env.RUN_ONCE === 'true';

if (!API_USER || !API_TOKEN) {
  console.error('[welcome-bot] Missing required LISTMONK_API_USER or LISTMONK_API_TOKEN');
  process.exit(1);
}

const AUTH_HEADER = `token ${API_USER}:${API_TOKEN}`;

async function apiRequest(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      Authorization: AUTH_HEADER,
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });

  const text = await res.text();
  let body = null;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = text;
    }
  }

  if (!res.ok) {
    throw new Error(`HTTP ${res.status} on ${path}: ${typeof body === 'string' ? body : JSON.stringify(body)}`);
  }

  return body;
}

async function fetchListSubscribers() {
  const results = [];
  const perPage = 100;
  let page = 1;

  while (true) {
    const res = await apiRequest(
      `/api/subscribers?list_id=${LIST_ID}&per_page=${perPage}&page=${page}&order_by=created_at&order=DESC`
    );
    const batch = res?.data?.results || [];
    results.push(...batch);

    const total = res?.data?.total ?? results.length;
    if (batch.length < perPage || results.length >= total) {
      break;
    }
    page += 1;
  }

  return results;
}

function isEligible(sub) {
  // Skip blocklisted or disabled subscribers
  if (sub.status !== 'enabled') {
    return false;
  }

  // Skip already welcomed subscribers (single-word key avoids camelCase mutation)
  if (sub.attribs && sub.attribs.welcomed) {
    return false;
  }

  // Optional fixed start cutoff so initial rollout can skip older subscribers
  if (START_AFTER_MS !== null && Number.isFinite(START_AFTER_MS)) {
    const createdMs = Date.parse(sub.created_at);
    if (Number.isFinite(createdMs) && createdMs < START_AFTER_MS) {
      return false;
    }
  }

  // For single opt-in lists, new signups are "unconfirmed"; only skip "unsubscribed"
  const listEntry = (sub.lists || []).find((l) => l.id === LIST_ID);
  if (!listEntry || listEntry.subscription_status === 'unsubscribed') {
    return false;
  }

  return true;
}

async function sendWelcome(sub) {
  const unsubUrl = `${BASE_URL}/subscription/${UNSUB_CAMPAIGN_UUID}/${sub.uuid}`;

  await apiRequest('/api/tx', {
    method: 'POST',
    body: JSON.stringify({
      subscriber_id: sub.id,
      template_id: TEMPLATE_ID,
      headers: [
        { 'List-Unsubscribe': `<${unsubUrl}>` },
        { 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' }
      ]
    })
  });

  // PATCH preserves existing list subscriptions and merges attributes
  const mergedAttribs = {
    ...(sub.attribs || {}),
    welcomed: new Date().toISOString()
  };

  await apiRequest(`/api/subscribers/${sub.id}`, {
    method: 'PATCH',
    body: JSON.stringify({ attribs: mergedAttribs })
  });
}

let inFlight = false;

async function runCycle() {
  if (inFlight) {
    return;
  }
  inFlight = true;

  try {
    const subscribers = await fetchListSubscribers();
    const eligible = subscribers.filter(isEligible);

    if (eligible.length === 0) {
      console.log(`[welcome-bot] Checked ${subscribers.length} subscriber(s); 0 new to welcome.`);
      return;
    }

    if (DRY_RUN) {
      console.log(
        `[welcome-bot] DRY_RUN: ${eligible.length} eligible subscriber(s): ${eligible.map((s) => s.id).join(', ')}`
      );
      return;
    }

    let sent = 0;
    for (const sub of eligible) {
      try {
        await sendWelcome(sub);
        sent += 1;
        console.log(`[welcome-bot] Welcomed subscriber #${sub.id}`);
      } catch (err) {
        console.error(`[welcome-bot] Failed subscriber #${sub.id}: ${err.message}`);
      }
    }

    console.log(`[welcome-bot] Cycle complete: welcomed ${sent}/${eligible.length} subscriber(s).`);
  } catch (err) {
    console.error(`[welcome-bot] Poll error: ${err.message}`);
  } finally {
    inFlight = false;
  }
}

await runCycle();

if (!RUN_ONCE) {
  const timer = setInterval(runCycle, POLL_INTERVAL_MS);
  const shutdown = () => {
    clearInterval(timer);
    process.exit(0);
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}
