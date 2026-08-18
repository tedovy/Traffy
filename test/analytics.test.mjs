import test from "node:test";
import assert from "node:assert/strict";

import {
  addActivity,
  buildSummary,
  capCheckpointStart,
  localDayKey,
  normalizeTrackableUrl,
  pruneBuckets,
} from "../lib/analytics.js";

test("normalizes only trackable web URLs", () => {
  assert.equal(normalizeTrackableUrl("https://www.Example.com/path?q=secret"), "example.com");
  assert.equal(normalizeTrackableUrl("http://mail.example.com/inbox"), "mail.example.com");
  assert.equal(normalizeTrackableUrl("chrome://settings"), null);
  assert.equal(normalizeTrackableUrl("file:///tmp/private.txt"), null);
  assert.equal(normalizeTrackableUrl("not a url"), null);
});

test("splits duration at an hour boundary without losing time", () => {
  const start = new Date(2026, 7, 18, 10, 59, 30).getTime();
  const end = start + 90_000;
  const buckets = {};

  addActivity(buckets, {
    domain: "example.com",
    startAt: start,
    endAt: end,
    countVisit: true,
  });

  const day = buckets[localDayKey(start)];
  assert.equal(day.totalMs, 90_000);
  assert.equal(day.hours[10], 30_000);
  assert.equal(day.hours[11], 60_000);
  assert.equal(day.sites["example.com"].durationMs, 90_000);
  assert.equal(day.sites["example.com"].visits, 1);
});

test("builds a sorted range summary", () => {
  const now = new Date(2026, 7, 18, 14, 0, 0).getTime();
  const buckets = {};

  addActivity(buckets, {
    domain: "docs.example",
    startAt: now - 20_000,
    endAt: now,
    countVisit: true,
  });
  addActivity(buckets, {
    domain: "mail.example",
    startAt: now - 70_000,
    endAt: now - 20_000,
    countVisit: true,
  });

  const summary = buildSummary(buckets, 1, now);
  assert.equal(summary.totalMs, 70_000);
  assert.equal(summary.visits, 2);
  assert.equal(summary.sites[0].domain, "mail.example");
  assert.equal(summary.timeline.length, 24);
  assert.equal(summary.averageDailyMs, 70_000);
  assert.equal(summary.peakPoint.label, "13");
  assert.equal(summary.peakPoint.valueMs, 70_000);
  assert.equal(summary.activeSlots, 1);
  assert.equal(summary.averageVisitMs, 35_000);
  assert.equal(summary.activeCoverage, 1 / 24);
  assert.equal(summary.changeMs, 70_000);
  assert.ok(summary.visitsPerHour > 100);
  assert.equal(summary.topThreeShare, 1);
  assert.equal(summary.trendPercent, null);
});

test("prunes buckets outside retention and caps stale checkpoints", () => {
  const now = new Date(2026, 7, 18, 12, 0, 0).getTime();
  const buckets = {
    "2026-08-01": { totalMs: 1, sites: {}, hours: [] },
    "2026-08-18": { totalMs: 2, sites: {}, hours: [] },
  };

  pruneBuckets(buckets, 7, now);
  assert.deepEqual(Object.keys(buckets), ["2026-08-18"]);
  assert.equal(capCheckpointStart(now - 600_000, now, 120_000), now - 120_000);
});
