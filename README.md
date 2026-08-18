# Traffy

[Русский](#русский) · [English](#english)

## Русский

Traffy — лёгкое расширение Chrome Manifest V3 для локального анализа веб-времени. Оно считает только активное время на доменах, когда окно Chrome находится в фокусе и пользователь не бездействует.

### Возможности

- периоды «Сегодня», 7 и 30 дней;
- линейный график активности со средним значением и пиковым отрезком;
- разомкнутая диаграмма распределения времени без пересекающихся дуг;
- среднее время в день и между переходами, активные часы/дни, охват периода,
  изменение к прошлому периоду, переходы в час и концентрация топ-3;
- понятное наблюдение о концентрации, переключениях или изменении веб-времени;
- список доменов с длительностью, долей и числом переходов;
- пауза, безопасная двухшаговая очистка и экспорт локальной истории в JSON;
- автоматическая светлая/тёмная тема ОС и `prefers-reduced-motion`;
- никаких аккаунтов, серверов, аналитических SDK и сетевых запросов.

Traffy сохраняет домен, длительность, количество переходов и время последнего посещения. Пути URL, query string, содержимое страниц, формы и нажатия клавиш не сохраняются.

### Установка в Chrome

1. Откройте `chrome://extensions`.
2. Включите **Режим разработчика**.
3. Нажмите **Загрузить распакованное расширение**.
4. Выберите папку `Traffy`.
5. Закрепите Traffy на панели Chrome и пользуйтесь браузером как обычно.

После изменения исходников нажмите кнопку обновления на карточке Traffy в `chrome://extensions`.

### Зачем нужны разрешения

- `tabs` — прочитать URL активной вкладки и сразу отбросить всё, кроме hostname;
- `idle` — не считать время, когда пользователь неактивен;
- `alarms` — сохранять минутный checkpoint, позволяя service worker спать между событиями;
- `storage` — хранить агрегированную историю локально.

У расширения нет host permissions и content scripts.

### Производительность

Traffy реагирует на активацию и навигацию вкладки, фокус окна, состояние idle и минутный alarm. Постоянного `setInterval`, фоновой анимации и непрерывного опроса нет. История агрегируется по домену, дню и часу и хранится 365 дней. После сна или остановки компьютера один checkpoint ограничен двумя минутами.

### Разработка и проверки

Зависимости не требуются.

```sh
npm test
npm run check
```

Для визуального предпросмотра можно открыть `popup.html` через локальный статический сервер. В таком режиме показываются явно помеченные синтетические данные; они никогда не попадают в хранилище установленного расширения.

Подробности модели угроз находятся в [SECURITY.md](SECURITY.md), а визуальная система — в [DESIGN.md](DESIGN.md).

---

## English

Traffy is a lightweight Manifest V3 Chrome extension for local web-time analysis. It counts time only while an HTTP(S) tab is active, Chrome is focused, and the user is not idle.

### Features

- Today, 7-day, and 30-day ranges;
- an activity line chart with an average guide and peak period;
- a separated-arc distribution chart with no overlapping segments;
- daily and per-transition averages, active hours/days, period coverage,
  change versus the previous period, transitions per hour, and top-three concentration;
- a plain-language observation about concentration, switching, or period change;
- domain ranking with duration, share, and transition count;
- pause, safe two-step clearing, and local-history JSON export;
- automatic OS light/dark theme and `prefers-reduced-motion` support;
- no accounts, backend, analytics SDK, or network requests.

Traffy stores the domain, duration, transition count, and last-visited time. It never stores URL paths, query strings, page content, form data, or keystrokes.

### Install in Chrome

1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select the `Traffy` folder.
5. Pin Traffy to the Chrome toolbar and browse normally.

After changing source files, use the reload button on Traffy's card in `chrome://extensions`.

### Why each permission exists

- `tabs` — read the active tab URL and immediately discard everything except its hostname;
- `idle` — stop counting while the user is inactive;
- `alarms` — write a one-minute checkpoint while allowing the service worker to sleep;
- `storage` — keep the aggregated ledger locally.

The extension has no host permissions and no content scripts.

### Performance model

Traffy reacts to tab activation/navigation, Chrome window focus, idle state, and a one-minute alarm. It has no permanent `setInterval`, ambient animation, or continuous polling. History is aggregated by domain, day, and hour and retained for 365 days. After sleep or suspension, a single stale checkpoint is capped at two minutes.

### Development and verification

No dependencies are required.

```sh
npm test
npm run check
```

Opening `popup.html` through a local static server shows clearly labelled synthetic preview data. Preview records are never written to the installed extension's storage.

See [SECURITY.md](SECURITY.md) for the threat model and [DESIGN.md](DESIGN.md) for the visual system.
