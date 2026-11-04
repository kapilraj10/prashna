<<<<<<< HEAD
# PDF Quiz Extractor

Upload a PDF of photographed pages from a Nepali CEE past-question book. The app uses Google Gemini to read every MCQ, shows them in a table for review, and gives you an Excel file in your quiz import template.

- `client/` – React + Vite + TypeScript + Tailwind
- `server/` – Node.js + Express + TypeScript

## Setup

1. Get a free Gemini API key at **https://aistudio.google.com/apikey**.
2. Create your `.env` file from the example and paste the key in:
   ```bash
   cp .env.example .env
   # then edit .env and set GEMINI_API_KEY=...
   ```
3. Install and start:
   ```bash
   npm install
   npm run dev
   ```
4. Open **http://localhost:5173**.

`npm run dev` starts the API on port 3001 and the web app on port 5173 (it forwards `/api` to the server).

### Environment variables (`.env`)

| Name | Default | What it does |
| --- | --- | --- |
| `GEMINI_API_KEY` | – | Your Gemini key. Only the server reads it. |
| `GEMINI_MODEL` | `gemini-3.8-flash` | Main Gemini model. |
| `GEMINI_FALLBACK_MODELS` | `gemini-3.5-flash,gemini-3.5-flash-lite` | Backup models. If the main model is busy (503), rate-limited (429) or retired (404), the next try uses the next model. At most 3 tries per page. |
| `AI_PROVIDER` | `gemini` | AI provider (only `gemini` for now). |
| `PORT` | `3001` | Server port. |
| `CORS_ORIGIN` | `http://localhost:5173` | Web addresses allowed to call the API (comma separated). |

### Backend address for the client (`client/.env`)

```bash
cp client/.env.example client/.env
```

| Name | Example | What it does |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:3001` | Where the client sends API calls. Leave empty to use the same address the app is served from. |

If you change `VITE_API_URL` or `CORS_ORIGIN`, restart `npm run dev`. If you host the client on a different domain, add that domain to `CORS_ORIGIN`.

## How to use

1. Drop a PDF on the page. Each page is turned into 3 JPEGs in your browser (the whole page plus a top and bottom zoom) and sent to the server, 2 pages at a time.
2. Watch the page chips (waiting / running / done / error). Use **Stop** to pause, **Continue** to go on, and **Retry failed pages** to re-run only the pages that failed.
3. Check the table. Rows marked in red need fixing (answer, category or options). Questions that need a figure are left out by default; tick them to include them. Click **Edit** on a row to fix its text.
4. Change settings on the right (saved in your browser). The quiz title is `<prefix> - <category>`. If the PDF name has a year (for example `CEE 2019.pdf`), the year in the prefix is replaced.
5. Click **Download Excel** to get `<pdfname>_quiz.xlsx`.

## Privacy

- The PDF is never uploaded. Pages are rendered in the browser.
- Page images are only sent to the AI in the request and are never saved on the server.

## Excel template

The template is `server/templates/quiz_import_template.xlsx`. The server opens it with JSZip, keeps the header row, replaces all other rows in `xl/worksheets/sheet1.xml`, and updates the `<dimension>`. Everything else in the file (including the dropdown validations and the Instructions sheet) is left as is.

Note: the template's dropdowns cover rows 2–1002, so rows past 1002 will not have dropdowns.

## Scripts

```bash
npm run dev        # start server + client
npm test           # run the Excel template test
npm run typecheck  # typecheck server + client
npm run build      # production build
npm start          # run the production server (serves the built client too)
```

## Deploy with Docker

```bash
cp .env.example .env   # add your GEMINI_API_KEY
docker compose up -d --build
```

Then open **http://localhost:3001**.

## Adding another AI provider

The AI call sits behind the `AIProvider` interface in `server/src/ai/provider.ts`. To add Anthropic, create `server/src/ai/anthropic.ts` that implements `extractQuestions(images, options)` and add a case for it in `server/src/ai/index.ts`.
=======
# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
>>>>>>> 90c11d4ee1f6e8da4758783196ee225b570ee177
