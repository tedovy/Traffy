export const ACTIVITY_KEY = "activityBucketsV1";
export const SETTINGS_KEY = "settingsV1";
export const SESSION_KEY = "activeSessionV1";
export const CHECKPOINT_ALARM = "traffy-checkpoint";

export const DEFAULT_SETTINGS = Object.freeze({
  enabled: true,
  idleSeconds: 60,
  retentionDays: 365,
});

export const CHECKPOINT_PERIOD_MINUTES = 1;
export const MAX_UNCHECKPOINTED_MS = 2 * 60 * 1000;
export const VALID_RANGES = Object.freeze([1, 7, 30]);
