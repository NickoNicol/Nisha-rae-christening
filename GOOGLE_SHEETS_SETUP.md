# Connect Your Christening RSVP to Google Sheets (2-Minute Setup)

Every RSVP submitted on your website (from phones, tablets, or laptops) can save automatically into your own **Google Sheet** — complete with an auto-updating **Summary Headcount** tab and a **Godparents (Ninongs & Ninangs) Tracker** tab!

## Step-by-Step Setup

1. **Create a new Google Sheet**
   - Go to [sheets.new](https://sheets.new) and name it something like `Baby Nisha Christening RSVPs`.

2. **Open Apps Script**
   - In the Google Sheet top menu, click **Extensions → Apps Script**.

3. **Paste the Connector Script**
   - Delete any placeholder code in `Code.gs`.
   - Open [`google-sheets/Code.gs`](google-sheets/Code.gs) from this project, copy everything, paste it into the Apps Script editor, and press **Ctrl + S** to save.

4. **Deploy as a Web App**
   - Click **Deploy → New deployment** (top right).
   - Click the gear icon next to *Select type* and choose **Web app**.
   - Fill in:
     - **Description**: `Christening RSVP Connector`
     - **Execute as**: `Me`
     - **Who has access**: `Anyone` *(so invited guests can submit RSVPs without signing in)*
   - Click **Deploy**, click **Authorize access**, choose your Google account, and allow permissions.
   - Copy the **Web App URL** (it looks like `https://script.google.com/macros/s/AKfycb.../exec`).

5. **Paste the URL into Your Website**
   - Open [`js/config.js`](js/config.js) and paste your URL into:
     ```js
     googleSheetWebAppUrl: "https://script.google.com/macros/s/YOUR_URL_HERE/exec",
     ```

## What Your Google Sheet Automatically Creates
As soon as the first test or RSVP arrives (or if you run `setupSheets` in Apps Script), your spreadsheet automatically gets 3 organized tabs:
- **`RSVPs`** — Every guest response (timestamp, name, role/godparent, contact, attendance, ceremony/reception choice, guest count, kids count, accompanying names, dietary notes, and blessing).
- **`Summary`** — Automatic live totals for Confirmed Guests, Ceremony Headcount, Reception Headcount, Children, Declined, Godfathers Confirmed, and Godmothers Confirmed.
- **`Godparents List`** — Your Ninongs & Ninangs side-by-side with automatic RSVP status lookup.
