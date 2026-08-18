# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Inferred from the brief: dependency-free Chrome Extension Manifest V3 using
plain HTML, CSS, JavaScript, and Chrome extension APIs. This choice minimizes
runtime cost and keeps the product locally inspectable.

## Users

Inferred from the brief: privacy-conscious people who want a quick, honest view
of where their browser time goes without creating an account or sending browsing
history to a remote service.

## Product Purpose

Traffy tracks time spent on top-level websites, aggregates it by local day and
domain, and makes the result immediately legible in the extension popup. Success
means the user can understand today's browsing pattern within a few seconds.

## Positioning

Traffy uses an event-driven, domain-level ledger stored entirely in Chrome local
storage. It does not inspect page contents or require a hosted analytics backend.

## Operating Context

The user checks Traffy from Chrome's extension toolbar during ordinary browsing.
The popup is an operational surface used repeatedly, so it must open quickly,
remain readable at compact dimensions, and avoid decorative motion that slows
interpretation.

## Capabilities and Constraints

- Track active top-level HTTP and HTTPS tabs while Chrome has focus and the user
  is not idle.
- Aggregate active duration and visit counts by domain and local calendar day.
- Show today, seven-day, and thirty-day summaries in a compact popup.
- Follow the operating system light or dark theme automatically.
- Store data locally, make no network requests, and capture no page content,
  search query, URL path, form data, or keystrokes.
- Use event-driven updates and a one-minute checkpoint alarm instead of a
  continuously running timer.
- Exclude browser-internal, extension, file, and unsupported URL schemes.
- Treat product naming and visual identity as inferred from the `Traffy` project
  folder; no pre-existing brand assets were supplied.

## Evidence on Hand

No production usage data or brand assets were supplied. Empty states must not
fabricate real activity, and test/demo fixtures must be labeled synthetic.

## Product Principles

1. Local by construction.
2. Measure attention without inspecting content.
3. Show the useful answer before controls or explanation.
4. Spend almost no resources while the popup is closed.
5. Use motion for feedback and continuity, never to animate functional data.

## Accessibility & Inclusion

Support keyboard navigation, visible focus, system color scheme, strong text
contrast, semantic labels, and `prefers-reduced-motion`.
