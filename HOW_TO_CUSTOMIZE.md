# Baby Angels Christening Website — Customization Guide

Your christening invitation website for **Nisha Rae G. Nicol** is ready to customize in code and share!

## 1. How to Replace Placeholder Images (In Code Only)

Guests cannot change or swap images from the website UI. All images are strictly controlled through your project files inside the `images/` folder and [`js/config.js`](js/config.js):

| File Path | Where It Appears on the Website | Recommended Orientation |
| :--- | :--- | :--- |
| `images/main1.jpg` | Main hero angel-arch baby portrait | Vertical portrait or centered crop |
| `images/angel-blessing.jpg` | Welcome & Blessing section artwork / family photo | Landscape (`4:3`) |
| `images/goodshepherd.jpg` | Baptismal Ceremony card (**Good Shepherd Chapel**) | Full uncropped image (`4:3`) |
| `images/recep.jpg` | Reception card (**Ben's Spring Resort**) | Full uncropped image (`4:3`) |
| `images/1.jpg` – `images/4.jpg` | Little Angel Gallery — Photos 1–4 (shown initially) | Consistent `3:4` panels |
| `images/5.jpg` – `images/12.jpg` | Little Angel Gallery — Photos 5–12 (revealed on "See More") | Consistent `3:4` panels |

To replace any image, overwrite the matching file inside `images/` with your own photo (keeping the same filename), or add/edit entries inside `images.gallery` in [`js/config.js`](js/config.js) (`galleryInitialCount: 4` controls how many photos appear before clicking **See More**).

## 2. How to Edit Names, Times, Venues & Godparents

Open [`js/config.js`](js/config.js) in your code editor:
- **Baby & Parents' Names**, Welcome Note, and Bible Verse
- **Event Date & Times** (`Friday, December 18, 2026` — Ceremony at `10:00 AM`, Reception at `11:00 AM`)
- **Ceremony & Reception Venues** (`Good Shepherd Chapel` & `Ben's Spring Resort` addresses and Google Maps links)
- **Godfathers (Ninongs) & Godmothers (Ninangs)** lists

## 3. Google Sheets Live RSVP Tracking

- `googleSheetWebAppUrl` in [`js/config.js`](js/config.js) is connected directly to your **Nisha Rae Christening RSVPs** Google Sheet (`RSVPs`, `Summary`, and `Godparents List` tabs), where you can track all guest responses and headcount totals privately.
