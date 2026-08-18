const HOUR_MS = 60 * 60 * 1000;

function pad(value) {
  return String(value).padStart(2, "0");
}

export function localDayKey(timestamp) {
  const date = new Date(timestamp);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function normalizeTrackableUrl(rawUrl) {
  if (!rawUrl) return null;

  try {
    const url = new URL(rawUrl);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;

    const hostname = url.hostname.toLowerCase().replace(/^www\./, "");
    return hostname || null;
  } catch {
    return null;
  }
}

function createDayBucket() {
  return {
    totalMs: 0,
    visits: 0,
    hours: Array.from({ length: 24 }, () => 0),
    sites: {},
  };
}

function ensureDay(buckets, dayKey) {
  if (!buckets[dayKey]) buckets[dayKey] = createDayBucket();
  if (!Array.isArray(buckets[dayKey].hours)) {
    buckets[dayKey].hours = Array.from({ length: 24 }, () => 0);
  }
  if (!buckets[dayKey].sites) buckets[dayKey].sites = {};
  return buckets[dayKey];
}

function ensureSite(day, domain) {
  if (!day.sites[domain]) {
    day.sites[domain] = { durationMs: 0, visits: 0, lastVisitedAt: 0 };
  }
  return day.sites[domain];
}

function nextHourBoundary(timestamp) {
  const date = new Date(timestamp);
  date.setMinutes(60, 0, 0);
  return date.getTime();
}

export function addActivity(
  buckets,
  { domain, startAt, endAt, countVisit = false },
) {
  if (!domain || !Number.isFinite(startAt) || !Number.isFinite(endAt)) {
    return buckets;
  }

  if (countVisit) {
    const day = ensureDay(buckets, localDayKey(startAt));
    const site = ensureSite(day, domain);
    day.visits += 1;
    site.visits += 1;
    site.lastVisitedAt = Math.max(site.lastVisitedAt, startAt);
  }

  let cursor = startAt;
  const safeEnd = Math.max(startAt, endAt);

  while (cursor < safeEnd) {
    const boundary = Math.min(safeEnd, nextHourBoundary(cursor));
    const durationMs = boundary - cursor;
    const date = new Date(cursor);
    const day = ensureDay(buckets, localDayKey(cursor));
    const site = ensureSite(day, domain);

    day.totalMs += durationMs;
    day.hours[date.getHours()] += durationMs;
    site.durationMs += durationMs;
    site.lastVisitedAt = Math.max(site.lastVisitedAt, boundary);
    cursor = boundary;
  }

  return buckets;
}

export function pruneBuckets(buckets, retentionDays, now = Date.now()) {
  const oldest = new Date(now);
  oldest.setHours(0, 0, 0, 0);
  oldest.setDate(oldest.getDate() - Math.max(1, retentionDays) + 1);
  const oldestKey = localDayKey(oldest.getTime());

  for (const key of Object.keys(buckets)) {
    if (key < oldestKey) delete buckets[key];
  }

  return buckets;
}

export function rangeDayKeys(days, now = Date.now(), offsetDays = 0) {
  const keys = [];
  const cursor = new Date(now);
  cursor.setHours(12, 0, 0, 0);
  cursor.setDate(cursor.getDate() - offsetDays);

  for (let index = days - 1; index >= 0; index -= 1) {
    const day = new Date(cursor);
    day.setDate(cursor.getDate() - index);
    keys.push(localDayKey(day.getTime()));
  }

  return keys;
}

function mergeSites(buckets, keys) {
  const merged = new Map();

  for (const key of keys) {
    const day = buckets[key];
    if (!day?.sites) continue;

    for (const [domain, site] of Object.entries(day.sites)) {
      const current = merged.get(domain) ?? {
        domain,
        durationMs: 0,
        visits: 0,
        lastVisitedAt: 0,
      };
      current.durationMs += Number(site.durationMs) || 0;
      current.visits += Number(site.visits) || 0;
      current.lastVisitedAt = Math.max(
        current.lastVisitedAt,
        Number(site.lastVisitedAt) || 0,
      );
      merged.set(domain, current);
    }
  }

  return [...merged.values()].sort(
    (left, right) => right.durationMs - left.durationMs,
  );
}

function totalForKeys(buckets, keys) {
  return keys.reduce(
    (total, key) => total + (Number(buckets[key]?.totalMs) || 0),
    0,
  );
}

function labelForDay(dayKey) {
  const [year, month, day] = dayKey.split("-").map(Number);
  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "short",
  }).format(new Date(year, month - 1, day));
}

export function buildSummary(buckets = {}, days = 1, now = Date.now()) {
  const keys = rangeDayKeys(days, now);
  const previousKeys = rangeDayKeys(days, now, days);
  const sites = mergeSites(buckets, keys);
  const totalMs = totalForKeys(buckets, keys);
  const previousTotalMs = totalForKeys(buckets, previousKeys);

  const timeline =
    days === 1
      ? Array.from({ length: 24 }, (_, hour) => ({
          label: pad(hour),
          valueMs: Number(buckets[keys[0]]?.hours?.[hour]) || 0,
        }))
      : keys.map((key) => ({
          label: labelForDay(key),
          valueMs: Number(buckets[key]?.totalMs) || 0,
        }));

  const visits = sites.reduce((total, site) => total + site.visits, 0);
  const peakPoint = timeline.reduce(
    (peak, point) => (point.valueMs > peak.valueMs ? point : peak),
    { label: timeline[0]?.label || "—", valueMs: 0 },
  );
  const topThreeMs = sites
    .slice(0, 3)
    .reduce((total, site) => total + site.durationMs, 0);

  return {
    days,
    totalMs,
    previousTotalMs,
    visits,
    activeDays: keys.filter((key) => (buckets[key]?.totalMs || 0) > 0).length,
    activeSlots: timeline.filter((point) => point.valueMs > 0).length,
    averageDailyMs: totalMs / Math.max(1, days),
    averageVisitMs: visits > 0 ? totalMs / visits : 0,
    activeCoverage:
      days === 1
        ? timeline.filter((point) => point.valueMs > 0).length / 24
        : keys.filter((key) => (buckets[key]?.totalMs || 0) > 0).length /
          Math.max(1, days),
    changeMs: totalMs - previousTotalMs,
    peakPoint,
    visitsPerHour: totalMs > 0 ? visits / (totalMs / HOUR_MS) : 0,
    sites,
    timeline,
    topSiteShare: totalMs > 0 ? (sites[0]?.durationMs || 0) / totalMs : 0,
    topThreeShare: totalMs > 0 ? topThreeMs / totalMs : 0,
    trendPercent:
      previousTotalMs > 0
        ? ((totalMs - previousTotalMs) / previousTotalMs) * 100
        : null,
  };
}

export function capCheckpointStart(checkpointAt, now, maximumGapMs) {
  if (!Number.isFinite(checkpointAt) || !Number.isFinite(now)) return now;
  return Math.max(checkpointAt, now - maximumGapMs);
}

export { HOUR_MS };
