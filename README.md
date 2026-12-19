# Finance App

A private, bird's-eye view of my money, built as a phone app (installable web app). No bank connections and no transaction tracking. Every week I type in the balances my banking apps show, and the app answers two questions:

- **Can I afford this?** It checks a price against money that is actually free to spend (guilt-free + buffer) and says yes, yes but it uses the buffer, not yet (with how many months), or make it a goal.
- **Am I on track?** It shows each savings goal, how much goes into it a month and when it fills up.

It also has a payday checklist (tick off each transfer, change amounts for one month) and a button that blurs every balance.

## Where the data lives

Nowhere in this repo. This repo holds code only.

- Balances are saved **only on the phone**, in the browser's storage, encrypted with **AES-256-GCM**.
- The key comes from a passphrase via **PBKDF2-SHA256 with 600,000 rounds** and a random salt. The passphrase and key are never written to disk.
- The app has **no server and makes no network requests** with data. A Content Security Policy blocks it from loading outside scripts or sending data anywhere.
- It locks itself after a minute in the background.
- Backups are the same encrypted file, so they open only with the passphrase.

If the passphrase is lost, the data can't be recovered. That's on purpose.

## Files

| File | What it does |
|---|---|
| `core.js` | Money logic: pot totals, affordability verdict, goal dates, payday math |
| `vault.js` | Encryption and storage |
| `app.js` | Screens and interactions |
| `sw.js` | Offline caching of the app's own files |
| `test.mjs` | Tests for `core.js`: `node test.mjs` |

Plain HTML, CSS and JavaScript. No build step and no dependencies.
