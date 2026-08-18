import {
  addActivity,
  buildSummary,
  capCheckpointStart,
  normalizeTrackableUrl,
  pruneBuckets,
} from "./lib/analytics.js";
import {
  ACTIVITY_KEY,
  CHECKPOINT_ALARM,
  CHECKPOINT_PERIOD_MINUTES,
  DEFAULT_SETTINGS,
  MAX_UNCHECKPOINTED_MS,
  SESSION_KEY,
  SETTINGS_KEY,
  VALID_RANGES,
} from "./lib/constants.js";

let operationChain = Promise.resolve();

function enqueue(task) {
  const result = operationChain.then(task);
  operationChain = result.catch((error) => {
    console.error("Traffy background task failed", error);
  });
  return result;
}

async function loadSettings() {
  const stored = (await chrome.storage.local.get(SETTINGS_KEY))[SETTINGS_KEY];
  return { ...DEFAULT_SETTINGS, ...(stored || {}) };
}

async function saveSettings(settings) {
  await chrome.storage.local.set({ [SETTINGS_KEY]: settings });
}

async function readSession() {
  return (await chrome.storage.session.get(SESSION_KEY))[SESSION_KEY] || null;
}

async function writeSession(session) {
  if (session) {
    await chrome.storage.session.set({ [SESSION_KEY]: session });
  } else {
    await chrome.storage.session.remove(SESSION_KEY);
  }
}

async function recordActivity(domain, startAt, endAt, countVisit = false) {
  const settings = await loadSettings();
  const stored = await chrome.storage.local.get(ACTIVITY_KEY);
  const buckets = stored[ACTIVITY_KEY] || {};

  addActivity(buckets, { domain, startAt, endAt, countVisit });
  pruneBuckets(buckets, settings.retentionDays, endAt);
  await chrome.storage.local.set({ [ACTIVITY_KEY]: buckets });
}

async function flushSession(now, endSession = false) {
  const session = await readSession();
  if (!session) return;

  const safeStart = capCheckpointStart(
    session.checkpointAt,
    now,
    MAX_UNCHECKPOINTED_MS,
  );

  if (now > safeStart) {
    await recordActivity(session.domain, safeStart, now, false);
  }

  if (endSession) {
    await writeSession(null);
  } else {
    await writeSession({ ...session, checkpointAt: now });
  }
}

async function startSession(tab, domain, now) {
  await recordActivity(domain, now, now, true);
  await writeSession({
    tabId: tab.id,
    windowId: tab.windowId,
    domain,
    startedAt: now,
    checkpointAt: now,
  });
}

async function focusedActiveTab() {
  const focusedWindow = await chrome.windows.getLastFocused();
  if (!focusedWindow || focusedWindow.id === chrome.windows.WINDOW_ID_NONE) {
    return null;
  }

  const tabs = await chrome.tabs.query({
    active: true,
    windowId: focusedWindow.id,
  });
  return tabs[0] || null;
}

async function syncActiveContext(now = Date.now()) {
  const settings = await loadSettings();
  if (!settings.enabled) {
    await flushSession(now, true);
    return;
  }

  const idleState = await chrome.idle.queryState(settings.idleSeconds);
  if (idleState !== "active") {
    await flushSession(now, true);
    return;
  }

  const tab = await focusedActiveTab();
  const domain = normalizeTrackableUrl(tab?.url);
  const session = await readSession();

  if (!tab || !domain) {
    await flushSession(now, true);
    return;
  }

  if (
    session?.tabId === tab.id &&
    session?.windowId === tab.windowId &&
    session?.domain === domain
  ) {
    await flushSession(now, false);
    return;
  }

  await flushSession(now, true);
  await startSession(tab, domain, now);
}

async function initialize() {
  const settings = await loadSettings();
  await saveSettings(settings);
  chrome.idle.setDetectionInterval(settings.idleSeconds);

  if (chrome.storage.local.setAccessLevel) {
    await chrome.storage.local.setAccessLevel({
      accessLevel: "TRUSTED_CONTEXTS",
    });
  }

  await chrome.alarms.create(CHECKPOINT_ALARM, {
    delayInMinutes: CHECKPOINT_PERIOD_MINUTES,
    periodInMinutes: CHECKPOINT_PERIOD_MINUTES,
  });

  await syncActiveContext();
}

async function dashboardPayload(days) {
  await syncActiveContext();
  const [{ [ACTIVITY_KEY]: buckets = {} }, settings, session, bytesInUse] =
    await Promise.all([
      chrome.storage.local.get(ACTIVITY_KEY),
      loadSettings(),
      readSession(),
      chrome.storage.local.getBytesInUse([ACTIVITY_KEY, SETTINGS_KEY]),
    ]);

  return {
    summary: buildSummary(buckets, days),
    settings,
    activeDomain: session?.domain || null,
    storageBytes: bytesInUse,
    generatedAt: Date.now(),
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || "local",
  };
}

chrome.runtime.onInstalled.addListener(() => enqueue(initialize));
chrome.runtime.onStartup.addListener(() => enqueue(initialize));

chrome.tabs.onActivated.addListener(() => {
  enqueue(() => syncActiveContext());
});

chrome.tabs.onUpdated.addListener((_tabId, changeInfo, tab) => {
  if (tab.active && (changeInfo.url || changeInfo.status === "complete")) {
    enqueue(() => syncActiveContext());
  }
});

chrome.tabs.onRemoved.addListener((tabId) => {
  enqueue(async () => {
    const session = await readSession();
    if (session?.tabId === tabId) await flushSession(Date.now(), true);
  });
});

chrome.windows.onFocusChanged.addListener((windowId) => {
  enqueue(async () => {
    if (windowId === chrome.windows.WINDOW_ID_NONE) {
      await flushSession(Date.now(), true);
    } else {
      await syncActiveContext();
    }
  });
});

chrome.idle.onStateChanged.addListener((state) => {
  enqueue(async () => {
    if (state === "active") {
      await syncActiveContext();
    } else {
      await flushSession(Date.now(), true);
    }
  });
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === CHECKPOINT_ALARM) {
    enqueue(() => syncActiveContext());
  }
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  const request = enqueue(async () => {
    if (message?.type === "get-dashboard") {
      const requestedDays = Number(message.days);
      const days = VALID_RANGES.includes(requestedDays) ? requestedDays : 1;
      return dashboardPayload(days);
    }

    if (message?.type === "set-tracking") {
      const settings = await loadSettings();
      settings.enabled = Boolean(message.enabled);
      await saveSettings(settings);

      if (settings.enabled) {
        await syncActiveContext();
      } else {
        await flushSession(Date.now(), true);
      }
      return dashboardPayload(1);
    }

    if (message?.type === "clear-data") {
      await chrome.storage.local.remove(ACTIVITY_KEY);
      const session = await readSession();
      if (session) {
        await writeSession({ ...session, checkpointAt: Date.now() });
      }
      return dashboardPayload(1);
    }

    if (message?.type === "export-data") {
      await syncActiveContext();
      const { [ACTIVITY_KEY]: buckets = {} } =
        await chrome.storage.local.get(ACTIVITY_KEY);
      return {
        schemaVersion: 1,
        exportedAt: new Date().toISOString(),
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || "local",
        activityBuckets: buckets,
      };
    }

    throw new Error("Unknown Traffy message");
  });

  request.then(
    (payload) => sendResponse({ ok: true, payload }),
    (error) => sendResponse({ ok: false, error: error.message }),
  );
  return true;
});

enqueue(initialize);
