<p align="center"><img src="icons/icon-192.png" width="88" alt="FinanceHub app icon"></p>

<h1 align="center">FinanceHub</h1>

<p align="center">A private overview of my money. It never connects to a bank and doesn't track transactions.</p>

<p align="center">
  <img src="screenshots/lock.png" width="150" alt="Lock screen: steel lift doors under a wood wall that says FinanceHub">
  <img src="screenshots/overview.png" width="150" alt="Overview: free-to-spend money over a city at night, with account cards on the desk">
  <img src="screenshots/payday.png" width="150" alt="Payday plan as a contract, signed line by line">
  <img src="screenshots/goals.png" width="150" alt="A savings goal shown as a skyscraper with its lower floors lit">
  <img src="screenshots/car.png" width="150" alt="A car in an office car park, with its real monthly cost and a stamped answer">
  <img src="screenshots/wants.png" width="150" alt="Things I want to buy, standing on walnut shelves">
</p>

<p align="center"><sub>Everything in these screenshots is made up.</sub></p>

## What it does

Once a week I type in the balances my banking apps show, and FinanceHub answers three questions.

- Can I afford this car? It adds up what the car costs a month with everything included, and compares that with a car budget worked out from my payday plan.
- Do I really want this? Things I'm tempted to buy wait on a shelf for a few days or weeks. Then two questions and my guilt-free money give a yes, a not yet or a no.
- Am I on track? It shows each savings goal, how much goes into it a month and when it fills up.

There's also a payday plan where I sign off each transfer and can change an amount for one month, and a button that hides every balance.

### The look

The app is a corner office at night, inspired by the world of legal dramas like Suits. You unlock a lift and walk out into the office, with the city in the window and a desk below it.

- **Goals** are towers in that city. Each has 60 floors, and they light up as the goal fills. The first three goals get a tower.
- **Payday** is a contract. Signing a line marks it as moved, and a seal appears when every line is signed.
- **Car** is a bay in the office car park, and the answer is stamped on a memo.
- **Wants** is a wall of walnut shelves. A lamp lights up what is ready to decide.
- Tap the basketballs or the turntable on the desk. They do nothing useful.

The city is 3D and drawn on the phone. It rests when nobody has touched the app for a while, and **Settings > Turn off motion** stops it completely. The app also follows the phone's own "remove animations" setting.

### Getting around

Swipe left or right to open the tab next to the one I'm on, or tap the tab. On Goals, dragging across the tower turns it, so swipe from anywhere below the window.

### Goal savings

To enter money I've already saved, I open the Goals tab, tap **Edit** next to the goal and fill in **Already saved**. The big goal at the top has its own edit link, and finished goals open when tapped. **Kept in** says which account holds the money. Changing it moves the balance to that account without changing its amount.

The amount is saved as a real balance in that account, so the goal, the account card and net worth all use the same number. If another balance already includes that money, lower that one in **Update** or it gets counted twice. When several balances feed one goal, each has its own field. A balance split between jobs can only be changed in **Update**.

### Car

The car budget is 60% of take-home pay, minus the bills in my payday plan. The other 40% stays for savings and guilt-free money. The idea comes from Ramit Sethi's rule for fixed costs.

The app guesses which payday lines are bills. Under **Change** I can tick or untick any line, or try a future salary without touching the real plan.

Five Malaysian cars come with running costs I looked up in January 2027. Any other car needs a name, a price and a size. All of these are estimates, and **Edit car** takes real quotes. Petrol uses the subsidised RON95 price, set as `PETROL` in `core.js`.

Each car can have a photo from my gallery. Until then it shows a plain 3D stand-in.

### Wants

A new item gets a drawing that matches its name. I can pick another of the 54 drawings or use my own photo. It can't be marked as bought until its wait is over.

### Planned spending

The "Where your cash sits" panel leaves out money marked as planned spending, and its total is only the pots it lists. That money still counts in the account cards, the Cash figure and net worth. In **Update** a balance can still be marked as planned spending.

## Where the data lives

This repo holds code only.

- Balances and photos are saved on the phone, encrypted with AES-256-GCM.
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
| `core.js` | Money logic: pot totals, goal dates, payday math, car costs, the answer for a want |
| `vault.js` | Encryption, storage and fingerprint unlock |
| `app.js`, `styles.css` | Screens |
| `city.js` | The 3D city, in plain WebGL. Drawing only, it never sees an amount |
| `car3d.js` | The stand-in 3D car |
| `pictures.js` | The drawings for the Wants shelf |
| `swipe.js` | Swiping between tabs |
| `vendor/` | three.js (MIT), used by the stand-in car |
| `art/` | The lift picture and two typefaces (SIL Open Font License) |
| `sw.js` | Offline caching of the app's own files (web version) |
| `test.mjs` | Tests for `core.js` and the swipe: `node test.mjs` |

The app is plain HTML, CSS and JavaScript. Capacitor wraps it into the APK.
