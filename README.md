# HackingNight@School – Event-Webseite

3. Ausgabe · Freitag, 11. Dezember 2026, ab 18:00 Uhr · gibb Berufsfachschule Bern, Campus BMS – Aula.
Co-Branding **gibb × WKS Bern**.

## Starten

```bash
# Produktion: statischer Export hinter nginx (unprivilegiert, read-only)
docker compose up -d --build              # → http://localhost:8080

# Entwicklung: Next.js Dev-Server mit Hot Reload
docker compose --profile dev up dev       # → http://localhost:3000
```

Ports per `.env` überschreibbar: `WEB_PORT`, `DEV_PORT`.

Ohne Docker: `cd web && npm ci && npm run dev`.

## Stack

| | Version | Hinweis |
|---|---|---|
| Next.js (App Router, `output: "export"`) | 16.4 | statisches HTML, kein Node-Server in Produktion |
| React | 19.3 | |
| Tailwind CSS | 4.3 | CSS-first Config (`@theme`) |
| TypeScript | 6.0 | TS 7 wird von typescript-eslint noch nicht unterstützt |
| ESLint | 9.39 | ESLint 10 wird von den Plugins in eslint-config-next noch nicht unterstützt |
| Prettier | 3.10 | inkl. `prettier-plugin-tailwindcss` |
| Node (Build) / nginx (Runtime) | 24 LTS / 1.30 stable | |

## Qualität

```bash
cd web
npm run verify        # prettier --check, eslint, tsc, tokens:check
```

`verify` läuft auch im Docker-Build: Ein Image entsteht nur, wenn alle Checks grün sind.

- **`tokens:check`** prüft 33 Farbpaare auf WCAG-2.2-Kontrast und schlägt fehl, sobald ausserhalb von `tokens.css` ein Hex-Wert auftaucht.
- **ESLint** verbietet Hex-Literale in `src/**/*.tsx` zusätzlich direkt im Editor.

## Design-System

Alle visuellen Entscheide liegen in [`web/src/styles/tokens.css`](web/src/styles/tokens.css):

1. **Primitives** `--hn-*`: echte Markenwerte von gibb.ch (Blau `#0029FF`, Ink `#22242B`, Grün, Pink) und wksbern.ch (Gold `#F2B944`, Türkis `#10BDCD`)
2. **Semantische Tokens** (`@theme`): `primary`, `accent`, `fg-muted` usw. Die Tailwind-Standardpalette ist deaktiviert.
3. **Kontextflächen** `surface-inverse` (Nacht) und `surface-primary` (Blau) mappen die Tokens um, sodass dieselben Komponenten auf jeder Fläche funktionieren.

Spacing: `--spacing: 8px`, also `p-1` = 8px, `p-2` = 16px (striktes 8px-Grid).

### Themes

| Theme | Datei | Herkunft |
|---|---|---|
| `campus` (Standard) | `tokens.css` | fusioniert aus gibb.ch und wksbern.ch |
| `bern` | `theme-bern.css` | aus dem HackingNight-Logo gemessen (`web/design/logo-source.png`) |

- **Umschalten:** Switch in Navbar, Mobile-Menü und Footer. Die Wahl wird im Browser gespeichert.
- **Per Link:** `?theme=bern` bzw. `?theme=campus` erzwingt ein Theme.
- **Umsetzung:** Ein Theme ist ein Block `:root[data-theme="…"]`, der die semantischen Tokens, die Kontext-Tokens (`--inverse-*`, `--brand-*`), Schriften, Radien und Schattenfarben (`--elevation-*`) umbelegt. Komponenten bleiben unverändert.
- **Theme-spezifisches Markup:** über die Varianten `theme-bern:` / `theme-campus:`, z. B. Logo-Illustration statt Terminal im Hero.
- **Neues Theme:** Datei unter `src/styles/` anlegen, in `globals.css` importieren, in `lib/theme-config.ts` und `scripts/check-tokens.mjs` registrieren.

`web/design/` enthält Referenzmaterial (Original-Logo, ursprüngliches Token-Beispiel). Es ist nicht Teil des Builds.

## Inhalte pflegen

- Event-Fakten, Navigation, Ablauf, Features: [`web/src/content/event.ts`](web/src/content/event.ts)
- Pitch-Wall-Themen: [`web/src/content/topics.ts`](web/src/content/topics.ts). Die IET Use Cases sind als `example: true` markierte Platzhalter, bis das Programm feststeht.

## Anmeldung & Themen-Einreichung

Aktuell **Vorschau-Modus**: Anmeldungen, Pitches und Votes werden nur im `localStorage` des Browsers gespeichert. Die Formulare weisen darauf hin.
Für den Livebetrieb nur [`web/src/lib/api.ts`](web/src/lib/api.ts) auf `fetch()` gegen ein Backend umstellen und `PERSISTENCE_MODE` auf `"remote"` setzen. Die UI bleibt unverändert.
