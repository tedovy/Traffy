# Security notes

## Data boundary

Traffy processes the active tab URL only inside its Manifest V3 service worker.
`normalizeTrackableUrl()` accepts only HTTP(S), extracts `URL.hostname`, removes
the leading `www.`, and discards the path, query, fragment, page content, forms,
and keystrokes. The resulting daily aggregates stay in `chrome.storage.local`.

## Hardening in this build

- No host permissions, content scripts, `externally_connectable`, network calls,
  remote fonts, analytics SDKs, `eval`, dynamic functions, or HTML injection.
- Extension CSP is `script-src 'self'; object-src 'none';`.
- `chrome.storage.local.setAccessLevel({ accessLevel: "TRUSTED_CONTEXTS" })`
  prevents future content-script contexts from reading the ledger by default.
- Runtime messages are reachable only by this extension because no external
  connection surface is declared.
- The popup creates untrusted domain labels with `textContent`, never HTML.
- JSON export is initiated by the user, assembled from the same local aggregate
  ledger, and downloaded directly by the popup without a network destination.
- The destructive clear action requires two presses within three seconds.
- A stale checkpoint is capped at two minutes, limiting incorrect time
  accumulation after sleep, suspension, or service-worker interruption.

## Verification performed

- JavaScript syntax checks and four analytics unit tests pass.
- `manifest.json` and `.impeccable/design.json` parse successfully.
- A repository search found no network, dynamic-code, continuous-timer, or
  HTML-injection primitives in extension source.
- The popup was exercised in the local browser preview for range changes,
  pause/resume, export feedback, two-step clearing without layout shift, and
  authored SVG rendering including the extreme 95/5 ring distribution.

## Strix status

The open-source Strix path was selected because it best matches the local-only
product boundary. A real autonomous Strix pentest was **not run**: neither the
Strix CLI nor Docker is installed in this environment, and no Strix/LLM API key
is configured. Therefore this document does not claim a passed pentest or that
the extension is vulnerability-free.

The managed Strix service was intentionally not used because it would introduce
an external service and token into a product whose defining requirement is local
processing. A Strix CI gate was also not added without an existing repository
and secret-management decision. When those prerequisites exist, run a diff-
scoped Strix review in CI and treat only validated findings as remediation work;
patch root causes and re-run the same exploit before closing a finding.
