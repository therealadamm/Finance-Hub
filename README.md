<p align="center"><img src="icons/icon-192.png" width="88" alt="FinanceHub app icon"></p>

<h1 align="center">FinanceHub</h1>

<p align="center">A private overview of my money. It never connects to a bank and doesn't track transactions.</p>

<p align="center">
  <img src="screenshots/overview.png" width="170" alt="Overview with free-to-spend money and account cards">
  <img src="screenshots/payday.png" width="170" alt="Payday checklist">
  <img src="screenshots/goals.png" width="170" alt="Savings goal progress ring">
  <img src="screenshots/afford.png" width="170" alt="Can I afford this? answer for a price">
</p>

<p align="center"><sub>Everything in these screenshots is made up.</sub></p>

## What it does

Once a week I type in the balances my banking apps show, and FinanceHub answers two questions.

- Can I afford this? It checks a price against money that is free to spend (guilt-free plus buffer). The answer is yes, yes but it uses the buffer, not yet (with how many months), or make it a goal.
- Am I on track? It shows each savings goal, how much goes into it a month and when it fills up.

There's also a payday checklist where I tick off each transfer and can change an amount for one month, and a button that hides every balance.

### Goal savings

To enter money I've already saved, I open the Goals tab, tap **Edit** next to the goal and fill in **Already saved**. The big goal at the top has its own edit link, and finished goals open when tapped. New goals have the same field, plus a choice of which account holds the money.

The amount is saved as a real balance in that account, so the goal, the account card and net worth all use the same number. If another balance already includes that money, lower that one in **Update** or it gets counted twice. When several balances feed one goal, each has its own field. A balance split between jobs can only be changed in **Update**.

### Planned spending

The "Where your cash sits" panel leaves out money marked as planned spending, and its total is only the pots it lists. That money still counts in the account cards, the Cash figure and net worth. In **Update** a balance can still be marked as planned spending.

## Where the data lives

This repo holds code only.

- Balances are saved on the phone, encrypted with AES-256-GCM.
- The key comes from a passphrase through PBKDF2-SHA256 with 600,000 rounds and a random salt. The passphrase is never saved.
- Fingerprint unlock is optional. If you turn it on, the Android app keeps a copy of the key in the Android Keystore.
- There is no server, and a Content Security Policy blocks outside scripts and connections.
- It locks itself after a minute in the background.
- Backups are the same encrypted file, so they open only with the passphrase.

If you lose the passphrase, the data can't be recovered.

## Make your own copy

You need a free GitHub account. Don't install the APK from my Releases page if you plan to build your own: the two are signed with different keys, so yours won't install over mine.

### 1. Fork it

Tap **Fork** at the top of this page. Then open the **Actions** tab in your fork and turn workflows on.

On an iPhone, skip the APK steps. Go to **Settings > Pages**, deploy from the `main` branch and the `/ (root)` folder, then open `https://<your-username>.github.io/Finance-Hub/` in Safari and add it to your home screen. Your data stays in that browser, so save an encrypted backup from Settings now and then.

### 2. Make a signing key (Android)

Android only updates an app when the new version is signed with the same key, so you make one key and keep it. On a computer with Java, or in a GitHub Codespace, run:

```bash
keytool -genkeypair -keystore release.jks -alias app -keyalg RSA -keysize 2048 -validity 10000 -storetype PKCS12
base64 < release.jks
```

It asks you to pick a password. Don't use spaces in it. The second command prints a long block of text.

### 3. Add two secrets

In your fork, go to **Settings > Secrets and variables > Actions > New repository secret** and add:

| Name | Value |
|---|---|
| `ANDROID_KEYSTORE_B64` | The long block of text |
| `ANDROID_KEYSTORE_PASSWORD` | The password you picked |

Keep `release.jks` and the password somewhere safe and out of the repo. If you lose them, you can't update the app without uninstalling it, and that deletes its data.

### 4. Build and install

Go to **Actions > Android APK > Run workflow**. When it finishes, `FinanceApp.apk` is under **Releases** in your fork. Open that page on your phone and install it. After this, every push to `main` builds a new version.

### 5. Make it yours

Your accounts, goals and payday plan are all set up inside the app, so you don't have to touch the code. Pick a passphrase, tap **Update** to add your accounts and balances, then **Edit plan** on the Payday tab.

To add a bank with its own card colours and logo, put the logo in `logos/` and add an entry to `BRANDS` in `app.js`.


## Files

| File | What it does |
|---|---|
| `core.js` | Money logic: pot totals, the afford answer, goal dates, payday math |
| `vault.js` | Encryption, storage and fingerprint unlock |
| `app.js`, `styles.css` | Screens |
| `sw.js` | Offline caching of the app's own files (web version) |
| `test.mjs` | Tests for `core.js`: `node test.mjs` |

The app is plain HTML, CSS and JavaScript. Capacitor wraps it into the APK.
