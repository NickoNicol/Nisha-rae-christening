/**
 * =========================================================================
 *  BABY ANGELS CHRISTENING — GOOGLE SHEETS RSVP CONNECTOR (Apps Script)
 * =========================================================================
 *  HOW TO USE (Takes ~2 minutes):
 *  1. Create a new Google Sheet (e.g., "Baby Nisha Christening RSVPs").
 *  2. Click Extensions -> Apps Script.
 *  3. Delete any default code and paste this entire file, then click Save.
 *  4. Click Deploy -> New deployment -> Web app:
 *       - Execute as: Me
 *       - Who has access: Anyone
 *  5. Click Deploy, authorize permissions, and copy the Web App URL
 *     (ends with /exec).
 *  6. Paste that URL into `googleSheetWebAppUrl` in `js/config.js`
 *     (or inside the Host RSVP Manager on your website to test it!).
 * =========================================================================
 */

// OPTIONAL: If Apps Script opened "Starred Projects" and you clicked "+ New project",
// paste the URL from your "Nisha Rae..." Google Sheet tab inside the quotes below
// (or leave it "" and the script will automatically create the sheet in your Google Drive!).
const SPREADSHEET_URL_OR_ID = "";

const SHEET_RSVPS = "RSVPs";
const SHEET_SUMMARY = "Summary";
const SHEET_GODPARENTS = "Godparents List";

function getTargetSpreadsheet() {
  if (SPREADSHEET_URL_OR_ID && SPREADSHEET_URL_OR_ID.trim() !== "") {
    const val = SPREADSHEET_URL_OR_ID.trim();
    return val.indexOf("http") === 0
      ? SpreadsheetApp.openByUrl(val)
      : SpreadsheetApp.openById(val);
  }

  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;

  const props = PropertiesService.getScriptProperties();
  const savedId = props.getProperty("CHRISTENING_SHEET_ID");
  if (savedId) {
    try {
      return SpreadsheetApp.openById(savedId);
    } catch (e) {
      // Create a fresh sheet if the previous one was removed
    }
  }

  const created = SpreadsheetApp.create("Nisha Rae G. Nicol — Christening RSVPs");
  props.setProperty("CHRISTENING_SHEET_ID", created.getId());
  return created;
}

const RSVP_HEADERS = [
  "Submitted At",
  "Full Name",
  "Relationship",
  "Email",
  "Mobile Number",
  "Attendance",
  "Events Attending",
  "Total Guests",
  "Children",
  "Accompanying Guests",
  "Dietary Notes",
  "Blessing / Wish",
  "Post To Wishes Wall"
];

/**
 * Creates and formats the RSVPs, Summary, and Godparents List tabs if missing.
 * You can also run this manually once from the Apps Script editor.
 */
function setupSheets() {
  const ss = getTargetSpreadsheet();

  // 1. RSVPs Tab
  let rsvpSheet = ss.getSheetByName(SHEET_RSVPS);
  if (!rsvpSheet) {
    rsvpSheet = ss.insertSheet(SHEET_RSVPS);
  }
  if (rsvpSheet.getLastRow() === 0) {
    rsvpSheet.appendRow(RSVP_HEADERS);
    const headerRange = rsvpSheet.getRange(1, 1, 1, RSVP_HEADERS.length);
    headerRange
      .setBackground("#F5ECDC")
      .setFontColor("#5C4321")
      .setFontWeight("bold")
      .setHorizontalAlignment("center");
    rsvpSheet.setFrozenRows(1);
    rsvpSheet.setColumnWidths(1, RSVP_HEADERS.length, 165);
    rsvpSheet.setColumnWidth(12, 280);
  }

  // 2. Live Summary Dashboard Tab
  let summarySheet = ss.getSheetByName(SHEET_SUMMARY);
  if (!summarySheet) {
    summarySheet = ss.insertSheet(SHEET_SUMMARY);
    const summaryRows = [
      ["Nisha Rae G. Nicol Christening — Live RSVP Summary", ""],
      ["Metric", "Count"],
      ["Total RSVP Responses", '=COUNTA(RSVPs!B2:B)'],
      ["Joyfully Accepts (Responses)", '=COUNTIF(RSVPs!F2:F,"Joyfully Accepts")'],
      ["Regretfully Declines (Responses)", '=COUNTIF(RSVPs!F2:F,"Regretfully Declines")'],
      ["Total Confirmed Guests (Headcount)", '=SUMIF(RSVPs!F2:F,"Joyfully Accepts",RSVPs!H2:H)'],
      ["Total Children (Kiddie Meals)", '=SUMIF(RSVPs!F2:F,"Joyfully Accepts",RSVPs!I2:I)'],
      ["Ceremony Headcount", '=SUMIFS(RSVPs!H2:H,RSVPs!F2:F,"Joyfully Accepts",RSVPs!G2:G,"*Ceremony*")'],
      ["Reception Headcount", '=SUMIFS(RSVPs!H2:H,RSVPs!F2:F,"Joyfully Accepts",RSVPs!G2:G,"*Reception*")'],
      ["Godfathers (Ninongs) Confirmed", '=COUNTIFS(RSVPs!F2:F,"Joyfully Accepts",RSVPs!C2:C,"Godfather (Ninong)")'],
      ["Godmothers (Ninangs) Confirmed", '=COUNTIFS(RSVPs!F2:F,"Joyfully Accepts",RSVPs!C2:C,"Godmother (Ninang)")']
    ];
    summarySheet.getRange(1, 1, summaryRows.length, 2).setValues(summaryRows);
    summarySheet.getRange("A1:B1").merge().setBackground("#C59B5F").setFontColor("#FFFFFF").setFontWeight("bold").setFontSize(12);
    summarySheet.getRange("A2:B2").setBackground("#F5ECDC").setFontWeight("bold");
    summarySheet.setColumnWidth(1, 300);
    summarySheet.setColumnWidth(2, 120);
  }

  // 3. Godparents List Tracker Tab
  let gpSheet = ss.getSheetByName(SHEET_GODPARENTS);
  if (!gpSheet) {
    gpSheet = ss.insertSheet(SHEET_GODPARENTS);
    const ninongs = [
      "John Santiago Mesa",
      "Paul Gilbert Millete",
      "Zeus Dela Punta",
      "Mark Philip Winston Riofrio",
      "Rodulf John Gaufo",
      "Jem Martin Batalla",
      "Almarc Mirabueno",
      "Erwin Jay Anadilla",
      "Ian Eneri Roses",
      "Ian Carl Vergara",
      "Jomarc Millena",
      "Jhon Michael Bolima",
      "Eugene Espineli",
      "Raymart Mesias",
      "John Mark Tinoko",
      "Michael John Espinas",
      "Hugo Ezekiel Armenta",
      "Bryan Azores",
      "Alwin Morco",
      "Jommel Cano",
      "James Paul Manlangit",
      "Don Roa",
      "Gilbert Locañas",
      "Neltrades Gonzales"
    ];
    const ninangs = [
      "Kathleen Nate",
      "Joyce Lorbes",
      "Angelica Joyce Agarin",
      "Cecile Latap",
      "Khay Pesimo",
      "Odeth Anne Borillo",
      "Zerline Maxine Galicia",
      "Ysabylle Sydney Bolaños",
      "Pau Manrique",
      "Yesilda Periabras",
      "Judy Ann Maunes",
      "Ackyzha Tana Genato",
      "Earl Anthonette Reniva",
      "Joyce Lara",
      "Angelica Jean Pasano"
    ];
    const maxLen = Math.max(ninongs.length, ninangs.length);
    const gpRows = [["Godfathers (Ninongs)", "RSVP Status", "", "Godmothers (Ninangs)", "RSVP Status"]];
    for (let i = 0; i < maxLen; i++) {
      const rowNum = i + 2;
      const gf = ninongs[i] || "";
      const gm = ninangs[i] || "";
      gpRows.push([
        gf,
        gf ? `=IFERROR(INDEX(RSVPs!F:F,MATCH(A${rowNum},RSVPs!B:B,0)),"Pending")` : "",
        "",
        gm,
        gm ? `=IFERROR(INDEX(RSVPs!F:F,MATCH(D${rowNum},RSVPs!B:B,0)),"Pending")` : ""
      ]);
    }
    gpSheet.getRange(1, 1, gpRows.length, 5).setValues(gpRows);
    gpSheet.getRange("A1:B1").setBackground("#DCEAF7").setFontWeight("bold");
    gpSheet.getRange("D1:E1").setBackground("#F5E2DC").setFontWeight("bold");
    gpSheet.setColumnWidth(1, 240);
    gpSheet.setColumnWidth(2, 150);
    gpSheet.setColumnWidth(3, 30);
    gpSheet.setColumnWidth(4, 240);
    gpSheet.setColumnWidth(5, 150);
  }

  return rsvpSheet;
}

/**
 * Handles incoming RSVP submissions from the Christening website.
 */
function doPost(e) {
  try {
    const rsvpSheet = setupSheets();
    let data = {};

    if (e && e.postData && e.postData.contents) {
      try {
        data = JSON.parse(e.postData.contents);
      } catch (parseErr) {
        data = e.parameter || {};
      }
    } else if (e && e.parameter) {
      data = e.parameter;
    }

    const tz = Session.getScriptTimeZone() || "Asia/Manila";
    const formattedDate = Utilities.formatDate(new Date(), tz, "yyyy-MM-dd hh:mm a");
    const attendanceLabel =
      data.attendance === "accept" || data.attendance === "Joyfully Accepts"
        ? "Joyfully Accepts"
        : "Regretfully Declines";

    const extraGuests = Array.isArray(data.extraGuests)
      ? data.extraGuests.join(", ")
      : String(data.extraGuests || "");

    const row = [
      formattedDate,
      String(data.name || ""),
      String(data.relation || "Loved One"),
      String(data.email || ""),
      String(data.phone || ""),
      attendanceLabel,
      String(data.eventPart || ""),
      Number(data.guestCount || 0),
      Number(data.kidsCount || 0),
      extraGuests,
      String(data.dietaryNotes || ""),
      String(data.blessing || ""),
      data.postToWall === false ? "No" : "Yes"
    ];

    rsvpSheet.appendRow(row);

    return jsonOutput({
      ok: true,
      message: "RSVP saved to Google Sheet!",
      row: rsvpSheet.getLastRow()
    });
  } catch (err) {
    return jsonOutput({
      ok: false,
      error: String(err && err.message ? err.message : err)
    });
  }
}

/**
 * Handles connection test (?action=ping), live wishes (?action=wishes),
 * and Host Dashboard sync (?action=rsvps).
 */
function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) || "ping";
    const ss = getTargetSpreadsheet();
    const rsvpSheet = setupSheets();

    if (action === "ping") {
      return jsonOutput({
        ok: true,
        connected: true,
        spreadsheetName: ss.getName(),
        spreadsheetUrl: ss.getUrl(),
        totalRows: Math.max(0, rsvpSheet.getLastRow() - 1)
      });
    }

    const values = rsvpSheet.getDataRange().getValues();
    const rows = values.slice(1); // Skip header row

    if (action === "wishes") {
      const wishes = rows
        .filter((r) => r[11] && String(r[11]).trim() !== "" && String(r[12] || "Yes") !== "No")
        .reverse()
        .map((r) => ({
          name: String(r[1] || "Guest"),
          relation: String(r[2] || "Loved One"),
          message: String(r[11] || ""),
          date: String(r[0] || "").split(" ")[0]
        }));
      return jsonOutput({ ok: true, wishes: wishes });
    }

    if (action === "rsvps") {
      const rsvps = rows.reverse().map((r, idx) => ({
        id: "sheet_" + (rows.length - idx),
        timestamp: String(r[0] || ""),
        name: String(r[1] || ""),
        relation: String(r[2] || ""),
        email: String(r[3] || ""),
        phone: String(r[4] || ""),
        attendance: String(r[5] || "").toLowerCase().indexOf("accept") !== -1 ? "accept" : "decline",
        eventPart: String(r[6] || ""),
        guestCount: Number(r[7] || 0),
        kidsCount: Number(r[8] || 0),
        extraGuests: r[9] ? String(r[9]).split(",").map((s) => s.trim()).filter(Boolean) : [],
        dietaryNotes: String(r[10] || ""),
        blessing: String(r[11] || ""),
        source: "google-sheet"
      }));
      return jsonOutput({ ok: true, rsvps: rsvps });
    }

    return jsonOutput({ ok: true, message: "Baby Angels RSVP API active." });
  } catch (err) {
    return jsonOutput({
      ok: false,
      error: String(err && err.message ? err.message : err)
    });
  }
}

function jsonOutput(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}
