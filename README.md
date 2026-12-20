# Gold Project

Gold Project is a web app for tracking gold prices in Oman. It shows current gold prices, price history, and includes a calculator to help estimate gold value. It's built with **Angular 22** (standalone components + server-side rendering) and styled using **Tailwind CSS**. The interface is Arabic and right-to-left (RTL).

> The prices are **demo data** for learning purposes, not real market prices (a "بيانات تجريبية" badge is also shown in the header).

## Features

- Today's prices for 18K / 21K / 22K / 24K (reusable price-card component)
- Gold value calculator (karat + weight, with validation and an empty state)
- 30-day SVG polyline chart with karat switcher, highest / lowest / current price cards, and a previous-vs-current summary
- 30-day price history table (horizontal scroll on small screens)
- Sticky header with navigation links (also on mobile), "last update" info bar under the hero
- Light / dark mode toggle (saved in the browser; light is the default)
- Editorial "private banking" design: ivory / champagne-gold palette, Amiri headlines with IBM Plex Sans Arabic body text, hairline borders, a dark summary panel in the calculator, and a 24K sparkline built from the API history
- Fully responsive, Arabic RTL
- Accessibility for everyone (see [Accessibility](#accessibility) below)

## Accessibility

The app is built so people with different abilities can use it (visual, hearing, motor and cognitive). It follows the WCAG 2.2 AA guidelines.

| Need | What the app does |
| --- | --- |
| Keyboard only | A "skip to main content" link is the first thing reached with Tab. Every control works with the keyboard, and a thick, high-contrast focus ring is always visible. |
| Screen readers | Proper landmarks (`header`, `nav`, `main`, `footer`) and one `h1` with a logical heading order. Every section is labelled. Decorative icons are hidden from assistive technology. |
| Not relying on colour | Price changes are shown with an arrow, a sign **and** a spoken sentence ("ارتفاع عن اليوم السابق بمقدار ..."), not only green / red. |
| Charts | The SVG chart has a text description (start, end, highest and lowest value) and a link to the daily table with the same data. |
| Tables | The history table has a caption, column headers and a header for every row. The scrollable area can be reached with the keyboard. |
| Forms | Every field has a label, errors are linked to the field with `aria-describedby`, and the calculator result is announced politely (`aria-live`). Pressing Enter in the form calculates. |
| Low vision | Accessibility menu in the header: text size (100 / 115 / 130 / 150%), **high contrast** mode, and light / dark theme. Colours meet 4.5:1 contrast in all four modes (light, dark, and high contrast of each). Sizes use `rem`, so the layout adapts to the text size and the browser's own zoom. |
| Motion sensitivity | "Reduce motion" option (also follows the system `prefers-reduced-motion` setting). |
| Touch and motor | Buttons are at least 44 px tall. |
| Remembered settings | The accessibility choices are saved in the browser (`localStorage`) and start from the system's `prefers-contrast` / `prefers-reduced-motion` preferences on the first visit. |

Where the code lives: `src/app/services/accessibility.service.ts` (the settings), `src/app/components/accessibility-menu/` (the menu), and the global rules (focus ring, skip link, high-contrast colours, reduced motion) in `src/styles.css`.

## Prerequisites

Before you start, make sure you have the following installed:

- **[Node.js](https://nodejs.org/) `22.22.3` or newer** (or `24.15.0`+, or `26`+). This is a hard requirement of Angular 22: on an older Node the Angular CLI refuses to start. Check yours with `node -v`.
  - **Tested on `24.15.0` only.** Other supported versions should work but haven't been verified.
  - Angular 16 guides recommend Node 16/18; **those versions will not work with this project.**
- npm (comes with Node.js)
- Angular CLI — install it globally with:

  ```bash
  npm install -g @angular/cli
  ```

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Run the project

```bash
ng serve
```

### 3. Open the app

Once the server is running, open your browser and go to:

```
http://localhost:4200
```

The app will automatically reload whenever you edit a source file.

## Building the Project

To build the app for production:

```bash
ng build
```

The compiled output will be placed in the `dist/` folder (browser files + the server).

### Running the production build (SSR)

```bash
npm run serve:ssr:gold-project
```

It listens on `http://localhost:4000` (change it with the `PORT` environment variable).

For safety, Angular's server only answers requests whose `Host` header is on an allow-list. `angular.json` (`security.allowedHosts`) allows `localhost` and `127.0.0.1`. **When you deploy to a real domain, add that domain there** and rebuild, otherwise every request returns `400`.

## Running the Tests

```bash
ng test
```

## Backend (ASP.NET Core Web API)

The prices now come from a REST API built with **ASP.NET Core (.NET 10)** in [`backend/GoldPriceTracker.Api`](backend/GoldPriceTracker.Api). It uses Controllers, keeps the demo prices in an in-memory list (no database) and has Swagger for testing. Angular loads every price from it through `HttpClient` (`src/app/services/gold.service.ts`); no prices are hard-coded in the UI.

### Backend prerequisites

- [.NET SDK 10](https://dotnet.microsoft.com/download) - check it with `dotnet --version`
- VS Code extension **C# Dev Kit** (optional, for editing)

### Run the API

```bash
cd backend/GoldPriceTracker.Api
dotnet run --launch-profile http
```

- API: `http://localhost:5142`
- Swagger UI (test the endpoints here): `http://localhost:5142/swagger`

### Run Angular with the API

1. Start the API as shown above (keep it running).
2. In a second terminal, from the project root: `npm install` then `ng serve`.
3. Open `http://localhost:4200`.

If the API runs on another address, change `API_BASE_URL` in `src/app/config/api.config.ts`.

### Endpoints

| Method | URL | Description | Status codes |
| --- | --- | --- | --- |
| GET | `/api/prices` | Prices of all karats (24, 22, 21, 18) | 200 |
| GET | `/api/prices/{karat}` | Price of one karat, e.g. `/api/prices/22` | 200, 404 if the karat does not exist |
| GET | `/api/prices?karat=21` | Same as above using a query parameter | 200, 404 |
| GET | `/api/prices/history` | 30 days of prices, oldest first | 200 |

Example response of `GET /api/prices/22`:

```json
{ "karat": 22, "pricePerGram": 49.310, "currency": "OMR" }
```

Example `404` response (`GET /api/prices/99`):

```json
{ "title": "Karat not found", "status": 404, "detail": "No price is available for karat 99. Available karats: 24, 22, 21, 18." }
```

### Backend structure

| Folder | Purpose |
| --- | --- |
| `Controllers/` | `PricesController` with the HTTP endpoints |
| `Models/` | `GoldPrice`, `GoldHistoryEntry` |
| `Services/` | `IGoldPriceService` and `InMemoryGoldPriceService` (the demo data) |
| `Extensions/` | Extension methods: `AddGoldPriceServices()` (registers the service in the IoC container) and `AddAngularCors()` |
| `Middleware/` | `RequestLoggingMiddleware`: logs every request (method, path, status, time) using `HttpContext` |
| `Program.cs` | Registers the services, then builds the middleware pipeline: logging, Swagger, CORS, controllers |

> The GitHub Pages workflow (`.github/workflows/pages.yml`) runs only when started manually, because the API is not hosted online. Run both projects locally as described above.

> The Angular SSR server (`src/server.ts`) renders each request on demand (it does not prerender at build time) so the API does not need to run while building.

## Creating a New Component

To generate a new component, run:

```bash
ng generate component component-name
```

This creates a new folder with the component's files inside `src/app/components`.

## Project Structure

Here's a quick overview of the main folders inside `src/app`:

| Folder | Purpose |
| --- | --- |
| `components/` | UI components (header, accessibility menu, gold price card, calculator, chart, price history) |
| `services/` | Handles data fetching and business logic (`gold.service.ts`) and the accessibility settings (`accessibility.service.ts`) |
| `models/` | TypeScript interfaces/types describing data shapes (e.g. `gold.model.ts`) |
| `config/` | App settings such as the API address (`api.config.ts`) |

Other important files: `src/server.ts` (Express SSR server), `public/` (logo and favicon).

Each component folder typically contains an `.html` (template), `.css` (styles), `.ts` (logic), and `.spec.ts` (tests) file.

## Git Repository

https://github.com/meeraalmadilwi-glitch/OMAN-GOLD-TRACKER

## Troubleshooting

**`npm install` fails**

- Make sure you're using a supported Node.js version (see Prerequisites).
- Delete `node_modules` and `package-lock.json`, then run `npm install` again.

**`ng serve` says "The Angular CLI requires a minimum Node.js version"**

- Your Node.js is too old. Install Node `22.22.3` or newer and try again.

**`ng serve` doesn't start**

- Make sure Angular CLI is installed (`ng version` to check).
- Check that port `4200` isn't already in use by another process.
- Try restarting your terminal and running `ng serve` again.

**The production server answers `400 Bad Request`**

- The domain you are opening is not in `security.allowedHosts` inside `angular.json`. Add it and run `ng build` again.
