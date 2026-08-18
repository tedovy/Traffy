const SVG_NS = "http://www.w3.org/2000/svg";
const HOUR_MS = 60 * 60 * 1000;
const SYSTEM_TIME_ZONE =
  Intl.DateTimeFormat().resolvedOptions().timeZone || "local";
const SYSTEM_TIME_FORMATTER = new Intl.DateTimeFormat(undefined, {
  hour: "numeric",
  minute: "2-digit",
});
const SYSTEM_HOUR_FORMATTER = new Intl.DateTimeFormat(undefined, {
  hour: "numeric",
});
const SYSTEM_DAY_FORMATTER = new Intl.DateTimeFormat(undefined, {
  day: "numeric",
  month: "short",
});
const SYSTEM_DATE_TIME_FORMATTER = new Intl.DateTimeFormat(undefined, {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
});
const SYSTEM_ZONE_FORMATTER = new Intl.DateTimeFormat(undefined, {
  timeZoneName: "short",
});
const RANGE_LABELS = {
  1: {
    period: "Сегодня",
    chart: "Активность по времени",
    caption: "Одна точка соответствует одному часу",
    previous: "вчера",
  },
  7: {
    period: "Последние 7 дней",
    chart: "Динамика недели",
    caption: "Одна точка соответствует одному дню",
    previous: "прошлой неделей",
  },
  30: {
    period: "Последние 30 дней",
    chart: "Динамика месяца",
    caption: "Одна точка соответствует одному дню",
    previous: "предыдущими 30 днями",
  },
};

const state = {
  days: 1,
  payload: null,
  confirmingClear: false,
  clearTimer: null,
  statusTimer: null,
  previewTracking: true,
  requestId: 0,
  siteQuery: "",
  siteSort: "time",
  siteSortTimer: null,
};

const elements = {
  activeDaysValue: document.querySelector("#activeDaysValue"),
  activeRoute: document.querySelector("#activeRoute"),
  activeRouteText: document.querySelector("#activeRouteText"),
  attentionDial: document.querySelector("#attentionDial"),
  averageVisitValue: document.querySelector("#averageVisitValue"),
  averageLabel: document.querySelector("#averageLabel"),
  averageValue: document.querySelector("#averageValue"),
  changeCaption: document.querySelector("#changeCaption"),
  changeValue: document.querySelector("#changeValue"),
  clearData: document.querySelector("#clearData"),
  coverageCaption: document.querySelector("#coverageCaption"),
  coverageValue: document.querySelector("#coverageValue"),
  dashboardContent: document.querySelector("#dashboardContent"),
  distributionLegend: document.querySelector("#distributionLegend"),
  domainCount: document.querySelector("#domainCount"),
  emptyState: document.querySelector("#emptyState"),
  exportData: document.querySelector("#exportData"),
  insightText: document.querySelector("#insightText"),
  localClock: document.querySelector("#localClock"),
  localTime: document.querySelector("#localTime"),
  localZone: document.querySelector("#localZone"),
  peakValue: document.querySelector("#peakValue"),
  periodComparison: document.querySelector("#periodComparison"),
  periodLabel: document.querySelector("#periodLabel"),
  rangeButtons: [...document.querySelectorAll(".range-button")],
  rangeRail: document.querySelector("#rangeRail"),
  ringSegments: document.querySelector("#ringSegments"),
  searchEmpty: document.querySelector("#searchEmpty"),
  siteSearch: document.querySelector("#siteSearch"),
  siteSort: document.querySelector("#siteSort"),
  siteSortButtons: [...document.querySelectorAll(".site-sort-button")],
  sitesList: document.querySelector("#sitesList"),
  sitesResultCount: document.querySelector("#sitesResultCount"),
  sitesUpdatedAt: document.querySelector("#sitesUpdatedAt"),
  statusLine: document.querySelector("#statusLine"),
  storageNote: document.querySelector("#storageNote"),
  switchRate: document.querySelector("#switchRate"),
  timelineCaption: document.querySelector("#timelineCaption"),
  timelineChart: document.querySelector("#timelineChart"),
  timelineTitle: document.querySelector("#timelineTitle"),
  topSiteShare: document.querySelector("#topSiteShare"),
  topThreeShare: document.querySelector("#topThreeShare"),
  totalTime: document.querySelector("#totalTime"),
  trackingToggle: document.querySelector("#trackingToggle"),
  visitCount: document.querySelector("#visitCount"),
};

const hasExtensionRuntime = Boolean(globalThis.chrome?.runtime?.sendMessage);

function formatDuration(milliseconds, compact = false) {
  const totalMinutes = Math.floor(Math.max(0, milliseconds) / 60_000);
  if (totalMinutes < 1) return "<1 мин";

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes} мин`;
  if (compact || minutes === 0) return minutes ? `${hours}ч ${minutes}м` : `${hours}ч`;
  return `${hours} ч ${minutes} мин`;
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} Б`;
  return `${Math.max(1, Math.round(bytes / 1024))} КБ`;
}

function sameLocalDay(left, right) {
  return (
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate()
  );
}

function formatSystemTime(timestamp) {
  return SYSTEM_TIME_FORMATTER.format(new Date(timestamp));
}

function formatSystemHour(hourLabel) {
  const date = new Date();
  date.setHours(Number(hourLabel) || 0, 0, 0, 0);
  return SYSTEM_HOUR_FORMATTER.format(date);
}

function formatTimeZone(timestamp) {
  const part = SYSTEM_ZONE_FORMATTER.formatToParts(new Date(timestamp)).find(
    (item) => item.type === "timeZoneName",
  );
  return part?.value || SYSTEM_TIME_ZONE;
}

function formatLastVisited(timestamp, now = Date.now()) {
  if (!Number.isFinite(timestamp) || timestamp <= 0) return "Время не записано";

  const date = new Date(timestamp);
  const current = new Date(now);
  if (sameLocalDay(date, current)) {
    return `Сегодня, ${formatSystemTime(timestamp)}`;
  }

  const yesterday = new Date(current);
  yesterday.setDate(current.getDate() - 1);
  if (sameLocalDay(date, yesterday)) {
    return `Вчера, ${formatSystemTime(timestamp)}`;
  }

  return SYSTEM_DATE_TIME_FORMATTER.format(date);
}

function localDateStamp(timestamp = Date.now()) {
  const date = new Date(timestamp);
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function visitsLabel(visits) {
  const mod10 = visits % 10;
  const mod100 = visits % 100;
  if (mod10 === 1 && mod100 !== 11) return `${visits} переход`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${visits} перехода`;
  }
  return `${visits} переходов`;
}

function sitesLabel(count) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return `${count} сайт`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${count} сайта`;
  }
  return `${count} сайтов`;
}

function setStatus(message, duration = 2400) {
  window.clearTimeout(state.statusTimer);
  elements.statusLine.textContent = message;
  if (duration > 0) {
    state.statusTimer = window.setTimeout(() => {
      if (elements.statusLine.textContent === message) {
        elements.statusLine.textContent = "";
      }
    }, duration);
  }
}

function previewTimeline(days) {
  const length = days === 1 ? 24 : days;
  return Array.from({ length }, (_, index) => {
    const wave = Math.max(
      0.05,
      Math.sin((index / length) * Math.PI * 2 - 1.45) * 0.58 +
        Math.sin((index / length) * Math.PI * 5 + 0.7) * 0.2 +
        0.6,
    );
    const date = new Date();
    date.setDate(date.getDate() - (length - index - 1));
    const isQuietHour = days === 1 && (index < 6 || index > 22);
    return {
      label:
        days === 1
          ? String(index).padStart(2, "0")
          : SYSTEM_DAY_FORMATTER.format(date),
      valueMs: isQuietHour ? 0 : wave * (days === 1 ? 23 : 104) * 60_000,
    };
  });
}

function createPreviewPayload(days) {
  const siteSeed = [
    ["developer.chrome.com", 64, 7, 2],
    ["github.com", 38, 5, 9],
    ["figma.com", 24, 3, 24],
    ["mail.google.com", 17, 6, 41],
    ["youtube.com", 11, 2, 65],
    ["notion.so", 9, 4, 83],
    ["docs.google.com", 8, 3, 115],
    ["stackoverflow.com", 7, 2, 162],
    ["calendar.google.com", 6, 3, 198],
    ["npmjs.com", 5, 2, 246],
    ["news.ycombinator.com", 4, 2, 331],
    ["wikipedia.org", 3, 1, 428],
  ];
  const multiplier = days === 1 ? 1 : days === 7 ? 4.8 : 17.4;
  const sites = siteSeed.map(([domain, minutes, visits, minutesAgo]) => ({
    domain,
    durationMs: minutes * 60_000 * multiplier,
    visits: Math.round(visits * multiplier),
    lastVisitedAt: Date.now() - minutesAgo * 60_000,
  }));
  const totalMs = sites.reduce((sum, site) => sum + site.durationMs, 0);
  const timeline = previewTimeline(days);
  const visits = sites.reduce((sum, site) => sum + site.visits, 0);
  const peakPoint = timeline.reduce(
    (peak, point) => (point.valueMs > peak.valueMs ? point : peak),
    timeline[0],
  );

  return {
    summary: {
      days,
      totalMs,
      previousTotalMs: totalMs * 0.87,
      visits,
      activeDays: days,
      activeSlots: timeline.filter((point) => point.valueMs > 0).length,
      averageDailyMs: totalMs / days,
      averageVisitMs: visits > 0 ? totalMs / visits : 0,
      activeCoverage:
        days === 1
          ? timeline.filter((point) => point.valueMs > 0).length / 24
          : 1,
      changeMs: totalMs - totalMs * 0.87,
      peakPoint,
      visitsPerHour: visits / (totalMs / HOUR_MS),
      sites,
      timeline,
      topSiteShare: sites[0].durationMs / totalMs,
      topThreeShare:
        sites.slice(0, 3).reduce((sum, site) => sum + site.durationMs, 0) / totalMs,
      trendPercent: 15,
    },
    settings: { enabled: state.previewTracking },
    activeDomain: state.previewTracking ? "developer.chrome.com" : null,
    storageBytes: 8128,
    generatedAt: Date.now(),
    timeZone: SYSTEM_TIME_ZONE,
    isPreview: true,
  };
}

async function sendMessage(message) {
  if (!hasExtensionRuntime) {
    if (message.type === "set-tracking") {
      state.previewTracking = Boolean(message.enabled);
    }
    if (message.type === "export-data") {
      return {
        schemaVersion: 1,
        exportedAt: new Date().toISOString(),
        timeZone: SYSTEM_TIME_ZONE,
        preview: true,
      };
    }
    return createPreviewPayload(message.days || state.days);
  }

  const response = await chrome.runtime.sendMessage(message);
  if (!response?.ok) throw new Error(response?.error || "Traffy не ответил");
  return response.payload;
}

function appendSvgElement(name, attributes, parent = elements.timelineChart) {
  const node = document.createElementNS(SVG_NS, name);
  for (const [key, value] of Object.entries(attributes)) {
    node.setAttribute(key, String(value));
  }
  parent.append(node);
  return node;
}

function polarPoint(centerX, centerY, radius, angleDegrees) {
  const angle = ((angleDegrees - 90) * Math.PI) / 180;
  return {
    x: centerX + radius * Math.cos(angle),
    y: centerY + radius * Math.sin(angle),
  };
}

function describeArc(centerX, centerY, radius, startAngle, endAngle) {
  const start = polarPoint(centerX, centerY, radius, endAngle);
  const end = polarPoint(centerX, centerY, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? 0 : 1;
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
}

function distributionGroups(summary) {
  if (summary.sites.length <= 4) return summary.sites;

  const leading = summary.sites.slice(0, 3);
  const rest = summary.sites.slice(3).reduce(
    (group, site) => ({
      domain: "Остальные",
      durationMs: group.durationMs + site.durationMs,
      visits: group.visits + site.visits,
    }),
    { domain: "Остальные", durationMs: 0, visits: 0 },
  );
  return [...leading, rest];
}

function renderDistribution(summary) {
  elements.ringSegments.replaceChildren();
  elements.distributionLegend.replaceChildren();
  const groups = distributionGroups(summary);
  const gapDegrees = groups.length > 1 ? 18 : 0;
  const availableDegrees = 360 - gapDegrees * groups.length;
  let cursor = 5;

  groups.forEach((site, index) => {
    const share = summary.totalMs > 0 ? site.durationMs / summary.totalMs : 0;
    const sweep = share * availableDegrees;
    if (sweep > 0.2) {
      const path = groups.length === 1
        ? appendSvgElement(
            "circle",
            { class: `ring-segment tone-${index}`, cx: 72, cy: 72, r: 53 },
            elements.ringSegments,
          )
        : appendSvgElement(
            "path",
            {
              class: `ring-segment tone-${index}`,
              d: describeArc(72, 72, 53, cursor, cursor + sweep),
            },
            elements.ringSegments,
          );
      const title = document.createElementNS(SVG_NS, "title");
      title.textContent = `${site.domain}: ${formatDuration(site.durationMs)} · ${Math.round(share * 100)}%`;
      path.append(title);
    }
    cursor += sweep + gapDegrees;

    const item = document.createElement("li");
    item.className = `legend-row tone-${index}`;
    const dot = document.createElement("span");
    dot.className = "legend-dot";
    dot.setAttribute("aria-hidden", "true");
    const domain = document.createElement("span");
    domain.className = "legend-domain";
    domain.textContent = site.domain;
    const value = document.createElement("span");
    value.className = "legend-share";
    value.textContent = `${Math.round(share * 100)}%`;
    item.append(dot, domain, value);
    elements.distributionLegend.append(item);
  });

  const sharePercent = Math.round(summary.topSiteShare * 100);
  elements.topSiteShare.textContent = `${sharePercent}%`;
  elements.topThreeShare.textContent = summary.totalMs > 0
    ? `${Math.round(summary.topThreeShare * 100)}% в топ-3`
    : "—";
  elements.domainCount.textContent = String(summary.sites.length);
  elements.attentionDial.setAttribute(
    "aria-label",
    summary.sites.length
      ? `Распределение времени между ${summary.sites.length} сайтами. Топ-сайт занимает ${sharePercent} процентов.`
      : "Данных по сайтам пока нет",
  );
}

function renderTimeline(summary) {
  elements.timelineChart.replaceChildren();
  const values = summary.timeline.map((point) => Number(point.valueMs) || 0);
  const maximum = Math.max(...values, 1);
  const average = values.reduce((sum, value) => sum + value, 0) / Math.max(values.length, 1);
  const chartLeft = 6;
  const chartTop = 10;
  const chartWidth = 364;
  const chartHeight = 78;
  const baseline = chartTop + chartHeight;
  const step = values.length > 1 ? chartWidth / (values.length - 1) : chartWidth;

  [0, 0.5, 1].forEach((ratio) => {
    const y = chartTop + chartHeight * ratio;
    appendSvgElement("line", {
      class: "chart-grid",
      x1: chartLeft,
      x2: chartLeft + chartWidth,
      y1: y,
      y2: y,
    });
  });

  const points = values.map((value, index) => ({
    x: chartLeft + index * step,
    y: baseline - (value / maximum) * chartHeight,
    value,
  }));
  const linePath = points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");
  const areaPath = `${linePath} L ${points.at(-1)?.x || chartLeft} ${baseline} L ${chartLeft} ${baseline} Z`;
  appendSvgElement("path", { class: "chart-area", d: areaPath });

  if (average > 0) {
    const averageY = baseline - (average / maximum) * chartHeight;
    appendSvgElement("line", {
      class: "chart-average",
      x1: chartLeft,
      x2: chartLeft + chartWidth,
      y1: averageY,
      y2: averageY,
    });
    const averageLabel = appendSvgElement("text", {
      class: "chart-average-label",
      x: chartLeft + chartWidth,
      y: Math.max(9, averageY - 4),
    });
    averageLabel.textContent = "сред.";
  }

  appendSvgElement("path", { class: "chart-line", d: linePath });

  points.forEach((point, index) => {
    const hit = appendSvgElement("circle", {
      cx: point.x,
      cy: point.y,
      r: 6,
      fill: "transparent",
    });
    const title = document.createElementNS(SVG_NS, "title");
    const pointLabel = summary.days === 1
      ? formatSystemHour(summary.timeline[index].label)
      : summary.timeline[index].label;
    title.textContent = `${pointLabel}: ${formatDuration(point.value)}`;
    hit.append(title);
  });

  const peakIndex = values.indexOf(maximum);
  if (maximum > 1 && points[peakIndex]) {
    appendSvgElement("circle", {
      class: "chart-point is-peak",
      cx: points[peakIndex].x,
      cy: points[peakIndex].y,
      r: 4.5,
    });
  }

  const labelIndexes = summary.days === 1
    ? [0, 6, 12, 18, 23]
    : [0, Math.round((values.length - 1) * 0.25), Math.round((values.length - 1) * 0.5), Math.round((values.length - 1) * 0.75), values.length - 1];

  [...new Set(labelIndexes)].forEach((index) => {
    const label = appendSvgElement("text", {
      class: "chart-label",
      x: points[index]?.x ?? chartLeft,
      y: 117,
      "text-anchor": index === 0 ? "start" : index === values.length - 1 ? "end" : "middle",
    });
    const rawLabel = summary.timeline[index]?.label || "";
    label.textContent = summary.days === 1
      ? formatSystemHour(rawLabel)
      : rawLabel;
  });

  elements.timelineChart.setAttribute(
    "aria-label",
    `${RANGE_LABELS[summary.days].caption}. Пик ${formatDuration(maximum)}. Среднее ${formatDuration(average)}.`,
  );
}

function filteredAndSortedSites(summary) {
  const query = state.siteQuery.trim().toLocaleLowerCase();
  const sites = summary.sites.filter((site) =>
    site.domain.toLocaleLowerCase().includes(query),
  );

  return sites.sort((left, right) => {
    if (state.siteSort === "visits") {
      return right.visits - left.visits || right.durationMs - left.durationMs;
    }
    if (state.siteSort === "recent") {
      return right.lastVisitedAt - left.lastVisitedAt || right.durationMs - left.durationMs;
    }
    return right.durationMs - left.durationMs;
  });
}

function renderSites(summary) {
  const sites = filteredAndSortedSites(summary);
  const hasData = summary.sites.length > 0;
  const hasResults = sites.length > 0;
  const fragment = document.createDocumentFragment();

  elements.sitesList.replaceChildren();
  elements.emptyState.hidden = hasData;
  elements.searchEmpty.hidden = !hasData || hasResults;
  elements.sitesList.hidden = !hasData || !hasResults;
  elements.sitesResultCount.textContent = state.siteQuery
    ? `${sitesLabel(sites.length)} из ${summary.sites.length}`
    : sitesLabel(summary.sites.length);

  sites.forEach((site, index) => {
    const share = summary.totalMs > 0 ? (site.durationMs / summary.totalMs) * 100 : 0;
    const averageVisitMs = site.visits > 0 ? site.durationMs / site.visits : 0;
    const item = document.createElement("li");
    item.className = `site-row tone-${Math.min(index, 3)}`;

    const head = document.createElement("div");
    head.className = "site-row-head";

    const rank = document.createElement("span");
    rank.className = "site-rank";
    rank.textContent = String(index + 1);
    rank.setAttribute("aria-label", `Место ${index + 1}`);

    const titleGroup = document.createElement("div");
    titleGroup.className = "site-title-group";
    const domain = document.createElement("span");
    domain.className = "site-domain";
    domain.textContent = site.domain;
    const lastSeen = document.createElement("span");
    lastSeen.className = "site-last-seen";
    lastSeen.textContent = `Последняя активность: ${formatLastVisited(site.lastVisitedAt)}`;
    titleGroup.append(domain, lastSeen);

    const time = document.createElement("span");
    time.className = "site-time";
    time.textContent = formatDuration(site.durationMs, true);

    head.append(rank, titleGroup, time);

    const meta = document.createElement("div");
    meta.className = "site-meta";
    const shareChip = document.createElement("span");
    shareChip.className = "site-chip is-share";
    shareChip.textContent = `${Math.round(share)}% времени`;
    const visitsChip = document.createElement("span");
    visitsChip.className = "site-chip";
    visitsChip.textContent = visitsLabel(site.visits);
    const averageChip = document.createElement("span");
    averageChip.className = "site-chip";
    averageChip.textContent = averageVisitMs > 0
      ? `ср. ${formatDuration(averageVisitMs, true)}`
      : "среднее —";
    meta.append(shareChip, visitsChip, averageChip);

    const meter = document.createElement("meter");
    meter.className = "site-meter";
    meter.min = 0;
    meter.max = 100;
    meter.value = share;
    meter.setAttribute("aria-label", `${site.domain}: ${Math.round(share)}% времени`);

    item.append(head, meta, meter);
    fragment.append(item);
  });

  elements.sitesList.append(fragment);
}

function renderComparison(summary) {
  elements.periodComparison.removeAttribute("data-direction");
  if (summary.trendPercent === null) {
    elements.periodComparison.textContent = summary.totalMs > 0
      ? "Сравнение появится после полного предыдущего периода"
      : "Статистика появится после первой активной минуты";
    return;
  }

  const rounded = Math.round(summary.trendPercent);
  elements.periodComparison.dataset.direction = rounded > 0 ? "up" : rounded < 0 ? "down" : "flat";
  elements.periodComparison.textContent = `${rounded > 0 ? "+" : ""}${rounded}% к ${RANGE_LABELS[summary.days].previous}`;
}

function peakLabel(summary) {
  const timeLabel = summary.days === 1
    ? formatSystemHour(summary.peakPoint.label)
    : summary.peakPoint.label;
  return `${timeLabel} · ${formatDuration(summary.peakPoint.valueMs, true)}`;
}

function insightFor(summary) {
  if (summary.totalMs <= 0) {
    return "Откройте обычный сайт — здесь появится первое наблюдение о ритме и концентрации времени.";
  }

  if (summary.topSiteShare >= 0.55) {
    return `${summary.sites[0].domain} забирает ${Math.round(summary.topSiteShare * 100)}% времени — это главный центр внимания за период.`;
  }

  if (summary.visitsPerHour >= 8) {
    return `${summary.visitsPerHour.toFixed(1)} перехода в час: период состоит из частых переключений между сайтами.`;
  }

  if (summary.trendPercent !== null && Math.abs(summary.trendPercent) >= 12) {
    const direction = summary.trendPercent > 0 ? "выросло" : "снизилось";
    return `Веб-время ${direction} на ${Math.abs(Math.round(summary.trendPercent))}% относительно прошлого периода.`;
  }

  return `Самый насыщенный отрезок — ${peakLabel(summary)}; топ-3 сайта занимают ${Math.round(summary.topThreeShare * 100)}% времени.`;
}

function renderKpis(summary) {
  elements.totalTime.textContent = formatDuration(summary.totalMs, true);
  elements.visitCount.textContent = String(summary.visits);
  elements.switchRate.textContent = summary.totalMs > 0
    ? `${summary.visitsPerHour.toFixed(1)} в час`
    : "— в час";

  if (summary.days === 1) {
    elements.averageLabel.textContent = "Активных часов";
    elements.averageValue.textContent = String(summary.activeSlots);
    elements.activeDaysValue.textContent = "из 24 часов";
  } else {
    elements.averageLabel.textContent = "Среднее в день";
    elements.averageValue.textContent = formatDuration(summary.averageDailyMs, true);
    elements.activeDaysValue.textContent = `${summary.activeDays} активн. дней`;
  }

  elements.peakValue.textContent = peakLabel(summary);
}

function renderSignals(summary) {
  elements.averageVisitValue.textContent = summary.averageVisitMs > 0
    ? formatDuration(summary.averageVisitMs, true)
    : "—";
  elements.coverageValue.textContent = summary.totalMs > 0
    ? `${Math.round(summary.activeCoverage * 100)}%`
    : "—";
  elements.coverageCaption.textContent = summary.days === 1
    ? "часов с активностью"
    : "дней с активностью";

  elements.changeValue.removeAttribute("data-direction");
  if (summary.previousTotalMs <= 0) {
    elements.changeValue.textContent = "—";
  } else {
    elements.changeValue.dataset.direction = summary.changeMs > 0
      ? "up"
      : summary.changeMs < 0
        ? "down"
        : "flat";
    const sign = summary.changeMs > 0 ? "+" : summary.changeMs < 0 ? "−" : "";
    elements.changeValue.textContent = `${sign}${formatDuration(Math.abs(summary.changeMs), true)}`;
  }
  elements.changeCaption.textContent = `к ${RANGE_LABELS[summary.days].previous}`;
}

function renderLocalContext(payload) {
  const timestamp = Number(payload.generatedAt) || Date.now();
  const zone = formatTimeZone(timestamp);
  const time = formatSystemTime(timestamp);
  const timeZone = payload.timeZone || SYSTEM_TIME_ZONE;

  elements.localTime.textContent = time;
  elements.localZone.textContent = zone;
  elements.localClock.title = `Обновлено ${time} · ${timeZone}`;
  elements.sitesUpdatedAt.textContent = `Обновлено ${time} · ${zone}`;
}

function render(payload) {
  state.payload = payload;
  const { summary, settings, activeDomain, storageBytes, isPreview } = payload;
  const labels = RANGE_LABELS[summary.days];

  elements.periodLabel.textContent = labels.period;
  elements.timelineTitle.textContent = labels.chart;
  elements.timelineCaption.textContent = labels.caption;
  elements.insightText.textContent = insightFor(summary);
  elements.storageNote.textContent = isPreview
    ? `Демо · локально ${formatBytes(storageBytes)}`
    : `Локально ${formatBytes(storageBytes)} · без отправки`;

  elements.trackingToggle.setAttribute("aria-pressed", String(settings.enabled));
  elements.trackingToggle.setAttribute(
    "aria-label",
    settings.enabled ? "Приостановить отслеживание" : "Возобновить отслеживание",
  );

  if (!settings.enabled) {
    elements.activeRoute.classList.add("is-paused");
    elements.activeRouteText.textContent = "Пауза";
  } else if (activeDomain) {
    elements.activeRoute.classList.remove("is-paused");
    elements.activeRouteText.textContent = activeDomain;
  } else {
    elements.activeRoute.classList.remove("is-paused");
    elements.activeRouteText.textContent = "Нет веб-вкладки";
  }

  renderComparison(summary);
  renderKpis(summary);
  renderSignals(summary);
  renderTimeline(summary);
  renderDistribution(summary);
  renderSites(summary);
  renderLocalContext(payload);
}

function setRangeState(days, animate) {
  if (!animate) {
    elements.rangeRail.classList.add("no-motion");
  }
  elements.rangeRail.dataset.active = String(days);
  elements.rangeButtons.forEach((button) => {
    const selected = Number(button.dataset.days) === days;
    button.classList.toggle("is-active", selected);
    button.setAttribute("aria-selected", String(selected));
  });
  if (!animate) {
    void elements.rangeRail.offsetWidth;
    elements.rangeRail.classList.remove("no-motion");
  }
}

function setSiteSortState(sort, animate) {
  if (!animate) elements.siteSort.classList.add("no-motion");
  state.siteSort = sort;
  elements.siteSort.dataset.sort = sort;
  elements.siteSortButtons.forEach((button) => {
    const selected = button.dataset.sort === sort;
    button.classList.toggle("is-active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  if (!animate) {
    void elements.siteSort.offsetWidth;
    elements.siteSort.classList.remove("no-motion");
  }
}

function refreshSites({ animate = false } = {}) {
  if (!state.payload?.summary) return;
  window.clearTimeout(state.siteSortTimer);

  if (!animate) {
    elements.sitesList.classList.add("no-motion");
    renderSites(state.payload.summary);
    void elements.sitesList.offsetWidth;
    elements.sitesList.classList.remove("no-motion", "is-switching");
    return;
  }

  elements.sitesList.classList.add("is-switching");
  state.siteSortTimer = window.setTimeout(() => {
    renderSites(state.payload.summary);
    void elements.sitesList.offsetWidth;
    elements.sitesList.classList.remove("is-switching");
  }, 70);
}

async function loadDashboard(days = state.days, { animate = false } = {}) {
  const requestId = ++state.requestId;
  state.days = days;
  setRangeState(days, animate);

  if (!animate) elements.dashboardContent.classList.add("no-motion");
  if (animate && state.payload) elements.dashboardContent.classList.add("is-switching");

  try {
    const loading = sendMessage({ type: "get-dashboard", days });
    const payload = animate && state.payload
      ? (await Promise.all([loading, new Promise((resolve) => window.setTimeout(resolve, 90))]))[0]
      : await loading;
    if (requestId !== state.requestId) return;
    render(payload);
    void elements.dashboardContent.offsetWidth;
    elements.dashboardContent.classList.remove("is-switching", "no-motion");
  } catch (error) {
    elements.dashboardContent.classList.remove("is-switching", "no-motion");
    setStatus(`Не удалось загрузить данные: ${error.message}`, 0);
  }
}

function setClearConfirmation(confirming) {
  state.confirmingClear = confirming;
  elements.clearData.classList.toggle("is-confirming", confirming);
  elements.clearData.setAttribute(
    "aria-label",
    confirming ? "Подтвердить очистку локальной истории" : "Очистить локальную историю",
  );
}

async function exportLedger() {
  if (!hasExtensionRuntime) {
    setStatus("Экспорт доступен после установки расширения");
    return;
  }

  try {
    const data = await sendMessage({ type: "export-data" });
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `traffy-${localDateStamp()}.json`;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    setStatus("Локальная история экспортирована");
  } catch (error) {
    setStatus(`Не удалось экспортировать данные: ${error.message}`, 0);
  }
}

elements.rangeButtons.forEach((button) => {
  button.addEventListener("click", (event) => {
    loadDashboard(Number(button.dataset.days), { animate: event.detail > 0 });
  });
});

elements.siteSearch.addEventListener("input", () => {
  state.siteQuery = elements.siteSearch.value;
  refreshSites({ animate: false });
});

elements.siteSortButtons.forEach((button) => {
  button.addEventListener("click", (event) => {
    const sort = button.dataset.sort;
    const animate = event.detail > 0;
    setSiteSortState(sort, animate);
    refreshSites({ animate });
  });
});

elements.trackingToggle.addEventListener("click", async () => {
  const enabled = !state.payload?.settings?.enabled;
  try {
    await sendMessage({ type: "set-tracking", enabled, days: state.days });
    await loadDashboard(state.days, { animate: true });
    setStatus(enabled ? "Отслеживание возобновлено" : "Отслеживание приостановлено");
  } catch (error) {
    setStatus(`Не удалось изменить режим: ${error.message}`, 0);
  }
});

elements.exportData.addEventListener("click", exportLedger);

elements.clearData.addEventListener("click", async () => {
  if (!state.confirmingClear) {
    setClearConfirmation(true);
    window.clearTimeout(state.clearTimer);
    state.clearTimer = window.setTimeout(() => setClearConfirmation(false), 3000);
    return;
  }

  try {
    if (hasExtensionRuntime) await sendMessage({ type: "clear-data" });
    window.clearTimeout(state.clearTimer);
    setClearConfirmation(false);
    await loadDashboard(state.days, { animate: true });
    setStatus(hasExtensionRuntime ? "Локальная история очищена" : "В предпросмотре данные не удаляются");
  } catch (error) {
    setStatus(`Не удалось очистить данные: ${error.message}`, 0);
  }
});

loadDashboard();
