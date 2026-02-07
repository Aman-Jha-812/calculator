# Calculator App (Static Frontend)

This project is now a frontend-only calculator suite. All functionality runs in the browser — there is no backend required. The UI provides a basic calculator, a temperature converter, and a currency converter. Recent items are stored locally in your browser using Local Storage.

## Features
- Basic calculator (supports +, -, *, /, %, +/- and =)
- Temperature converter (C, F, K)
- Currency converter (demo exchange rates)
- Recent calculations/conversions stored in browser `localStorage`

## No backend anymore
This repository was converted to a static, client-side application. The Flask backend and related Python dependencies were removed. You can run the app directly in your browser — no Python or MongoDB required.

## Files you will use
- `index.html` — Basic calculator (root page)
- `temperature.html` — Temperature converter
- `currency.html` — Currency converter
- `static/style.css` — Styles used by the pages
- `static/app.js` — Client-side logic and localStorage handling
- `README.md` — (this file)

If you keep the original `templates/` folder it is no longer used by the static pages and can be removed if you don't need it.

## How to open and run
1) Easiest — open `index.html` directly in your browser (double-click the file or use your browser's File → Open).

2) Recommended — serve the folder with a tiny static server (avoids some browser restrictions and is a good development practice). From the project folder run:

```powershell
# from C:\Users\WIN11\Documents\calculator-app
python -m http.server 8000
# then open http://localhost:8000/index.html
```

Or on systems with `npx` available:

```bash
npx http-server -p 8000
```

## Local data (history)
- The app stores recent calculations and conversions in the browser's `localStorage` (keys: `calc_recent`, `temp_recent`, `curr_recent`).
- Clearing browser site data will remove the saved history.

## Notes and troubleshooting
- If styles or JS appear missing, make sure the `static` folder is next to the HTML files and contains `style.css` and `app.js`.
- If you open `index.html` directly and something behaves oddly, try serving the folder with the `python -m http.server` command above.
- The calculator uses a conservative client-side expression evaluator that only permits digits, operators and common punctuation to reduce risks from arbitrary code execution.

## Want me to do more?
- I can remove the unused `templates/` folder.
- I can add a small `dist/` ZIP containing the static site ready to publish.
- I can create a `docker-compose.yml` to serve the site using a lightweight static server container.

Tell me which of the above you'd like next and I'll do it.
