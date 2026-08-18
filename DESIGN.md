---
name: Traffy
description: Компактный минеральный прибор для чтения локального веб-времени.
colors:
  mineral-canvas: "#edf2f0"
  paper-surface: "#f9fbfa"
  muted-surface: "#f0f5f3"
  deep-ink: "#112a2e"
  secondary-ink: "#617477"
  quiet-ink: "#647779"
  fine-rule: "#d5e0dc"
  transit-hero: "#17383b"
  hero-ink: "#f2f8f5"
  signal-teal: "#126e69"
  signal-teal-soft: "#d9ece8"
  route-coral: "#d46d52"
  route-gold: "#c09a3d"
  route-blue: "#4c7891"
  night-canvas: "#0d1719"
  night-surface: "#132124"
  night-ink: "#eef6f3"
  night-rule: "#2a4143"
  night-signal: "#5bc9bc"
typography:
  display:
    fontFamily: "-apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "32px"
    fontWeight: 630
    lineHeight: 1.05
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "-apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "16px"
    fontWeight: 650
    lineHeight: 1.4
    letterSpacing: "-0.02em"
  title:
    fontFamily: "-apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "14px"
    fontWeight: 650
    lineHeight: 1.4
    letterSpacing: "-0.015em"
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.4
  label:
    fontFamily: "-apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "10px"
    fontWeight: 650
    lineHeight: 1.4
rounded:
  compact: "6px"
  badge: "7px"
  control: "10px"
  surface: "12px"
spacing:
  xxs: "3px"
  xs: "6px"
  sm: "8px"
  md: "10px"
  lg: "12px"
components:
  tracking-control:
    backgroundColor: "{colors.paper-surface}"
    textColor: "{colors.deep-ink}"
    rounded: "{rounded.control}"
    size: "34px"
  range-tab:
    backgroundColor: "transparent"
    textColor: "{colors.secondary-ink}"
    rounded: "{rounded.control}"
    height: "29px"
    padding: "0 10px"
  range-tab-active:
    backgroundColor: "{colors.paper-surface}"
    textColor: "{colors.deep-ink}"
    rounded: "{rounded.control}"
    height: "29px"
    padding: "0 10px"
  hero-panel:
    backgroundColor: "{colors.transit-hero}"
    textColor: "{colors.hero-ink}"
    rounded: "{rounded.surface}"
    padding: "12px 13px 10px"
  data-panel:
    backgroundColor: "{colors.paper-surface}"
    textColor: "{colors.deep-ink}"
    rounded: "{rounded.surface}"
    padding: "11px"
  stat-badge:
    backgroundColor: "{colors.signal-teal-soft}"
    textColor: "{colors.signal-teal}"
    rounded: "{rounded.badge}"
    padding: "4px 7px"
---

# Design System: Traffy

## Overview

**Creative North Star: "Минеральный маршрутный прибор"**

Traffy выглядит как компактный инструмент наблюдения за потоком, а не как универсальный набор dashboard-карточек. Минеральные поверхности, тонкие маршрутные линии, приглушённые сигнальные цвета и табличные цифры помогают прочитать итог, ритм и направления внимания за несколько секунд.

Система рассчитана на фиксированную панель Chrome и автоматически меняет световые значения через `prefers-color-scheme`. Плотность высокая, но группы разделены ясной иерархией; движение появляется только при входе поверхности, нажатии и смене состояния отслеживания.

**Key Characteristics:**

- фиксированный инструментальный холст шириной 420px;
- один тёмный фокусный блок и спокойные вторичные поверхности;
- маршрутные цвета кодируют данные, а не украшают фон;
- табличные цифры и авторские line-иконки;
- локальная приватность остаётся частью видимой композиции.

## Colors

Палитра строится на холодных минеральных нейтралях, глубоком зелёно-синем фокусном поле и редких маршрутных сигналах. Светлая и тёмная темы сохраняют одинаковые семантические роли.

### Primary

- **Сигнальный бирюзовый:** активные данные, столбцы графика, ведущий домен и компактные badges.
- **Транзитная глубина:** фокусный блок общего времени и распределения сайтов.

### Secondary

- **Маршрутный коралл:** текущий час, второе направление и состояние паузы.
- **Маршрутное золото:** третье направление в распределении времени.
- **Маршрутный синий:** четвёртое направление и поддерживающая категория.

### Neutral

- **Минеральный холст:** фон панели в светлой теме.
- **Бумажная поверхность:** аналитические секции и controls.
- **Глубокие чернила:** основной текст и цифры.
- **Тихие чернила:** метаданные и подписи графика с контрастом не ниже 4.5:1.
- **Тонкое правило:** границы, сетка и разделители.
- **Ночной холст / поверхность / чернила:** прямые семантические пары для системной тёмной темы.

### Named Rules

**The Route Color Rule.** Сигнальный цвет всегда кодирует состояние или категорию данных; он не становится декоративной заливкой больших областей.

**The Theme Parity Rule.** Тёмная тема меняет светлоту и контраст, но не перестраивает иерархию и не меняет смысл цветов.

## Typography

**Display Font:** системный UI-стек, только для измерений
**Body Font:** системный UI-стек

**Character:** Нейтральная платформенная гарнитура связывает расширение с Chrome и операционной системой. Характер создаётся не декоративным display-шрифтом, а плотностью, весами, отрицательным трекингом заголовков и табличными цифрами.

### Hierarchy

- **Display:** крупное общее время; всегда `font-variant-numeric: tabular-nums`.
- **Headline:** компактный бренд в header.
- **Title:** названия аналитических секций.
- **Body:** домены и рабочие подписи.
- **Label:** посещения, оси, badges и метаданные; регистр остаётся естественным.

### Named Rules

**The Measurement Voice Rule.** Крупный системный шрифт разрешён только для числового измерения; он не используется как декоративный display-голос.

## Layout

Popup фиксирован на 420px и использует 10px внешний inset. Основной порядок неизменен: header, rail периода, фокусный итог, временной ритм, домены, локальная приватность. Базовый вертикальный ритм — 8–12px между секциями; внутри связанных групп — 3–10px. Контент, не помещающийся в стандартную высоту окна Chrome, прокручивается без перестройки ширины.

## Elevation & Depth

Глубина в основном тональная: холст, аналитические поверхности и глубокий hero. Единственная заметная ambient-тень принадлежит фокусному блоку; малые controls используют границу и едва заметную тень активного состояния.

### Shadow Vocabulary

- **Hero ambient:** мягкая тень с вертикальным смещением для единственного фокусного уровня.
- **Selected tab:** короткая низкая тень, отделяющая активный период от rail.
- **Brand mark:** локальная мягкая тень, не создающая отдельный слой страницы.

### Named Rules

**The One Elevated Surface Rule.** Только фокусный итог получает выраженную высоту; остальные секции остаются тонально плоскими.

## Shapes

Основные поверхности имеют мягкие углы 12px, controls — 9–10px, badges — 7px. Круги применяются только там, где форма несёт смысл: точка маршрута и кольцевое распределение. Границы всегда тонкие; боковые цветные полосы и жёсткие offset-тени не входят в язык.

## Components

### Buttons

- **Shape:** компактные мягкие controls; icon-control имеет квадрат 34px.
- **Primary:** в интерфейсе нет тяжёлой CTA; управление отслеживанием остаётся нейтральным до состояния паузы.
- **Hover / Focus:** hover меняет только тон/границу на fine pointer, focus использует явный 2px контур, press даёт `scale(0.97)` за 120ms.
- **Destructive text:** очистка требует второго нажатия в течение трёх секунд.

### Chips

- **Style:** маленький signal badge с числовой сводкой.
- **State:** badge только сообщает значение и никогда не выглядит как нажимаемый control.

### Cards / Containers

- **Corner Style:** единая поверхность 12px.
- **Background:** спокойная бумажная поверхность; hero использует транзитную глубину.
- **Shadow Strategy:** заметная глубина только у hero.
- **Border:** тонкое минеральное правило.
- **Internal Padding:** 11–13px.

### Navigation

Rail периода — трёхколоночный tablist внутри приглушённого трека. Активный период получает светлую поверхность, более сильные чернила и короткую тень; смысл состояния также доступен через `aria-selected`.

### Attention Dial

Сегментированное кольцо показывает доли четырёх ведущих доменов, а центр сообщает число всех доменов. Оно не анимирует функциональные данные и не используется как декоративный progress ring.

### Motion Vocabulary

- **Surface Entry:** 180ms ease-out, opacity + 4px translate, один раз при открытии.
- **Press / Tap Feedback:** 120ms ease-out до `scale(0.97)`.
- **State Crossfade:** 140ms ease-out между pause и play; переход прерываемый.
- **Reduced Motion:** позиционное движение и scale удаляются, полезная opacity-обратная связь сохраняется на 100ms.

## Do's and Don'ts

### Do:

- **Do** показывать полезный итог раньше controls и объяснений.
- **Do** кодировать домены одинаковыми маршрутными цветами в кольце, списке и meter.
- **Do** использовать табличные цифры для времени, процентов и посещений.
- **Do** сохранять тёмную и светлую темы семантически эквивалентными.
- **Do** ограничивать motion состоянием и обратной связью, а не жизнью «в фоне».

### Don't:

- **Don't** добавлять удалённые шрифты, изображения, analytics или декоративные сетевые зависимости.
- **Don't** анимировать графики, live-dot или списки постоянно.
- **Don't** превращать каждую метрику в отдельную одинаковую карточку.
- **Don't** использовать цвет без связи с данными или состоянием.
- **Don't** заменять авторские line-иконки Unicode-глифами или emoji.
