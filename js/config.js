/**
 * =========================================================================
 *  CHRISTENING INVITATION CONFIGURATION
 *  Edit the details below in code to personalize Nisha Rae's Christening site.
 *  To replace photos, swap the files inside the `images/` folder
 *  keeping the same filenames (or update the paths listed below).
 * =========================================================================
 */

window.CHRISTENING_CONFIG = {
  // 1. BABY & FAMILY DETAILS
  babyName: "Nisha Rae",
  babyFullName: "Nisha Rae G. Nicol",
  parentsNames: "Mommy Anne and Daddy Jerry",
  tagline: "A Little Angel Sent From Above",
  welcomeTitle: "Welcome Our Little Blessing",
  welcomeMessage:
    "With hearts full of gratitude and joy, we warmly invite you to witness and celebrate the sacred christening of our precious little angel, Nisha Rae G. Nicol. As she is welcomed into the family of faith, your prayers, love, and presence mean the world to us.",
  bibleVerse:
    "\"For He will command His angels concerning you to guard you in all your ways.\"",
  bibleReference: "— Psalm 91:11",

  // 2. DATE & COUNTDOWN (Format: YYYY-MM-DDTHH:MM:SS+08:00 for Philippine Time)
  eventDateISO: "2026-12-18T10:00:00+08:00",
  eventDateDisplay: "Friday, December 18, 2026",
  eventTimeRange: "Ceremony at 10:00 AM • Reception at 11:00 AM",
  rsvpDeadline: "December 15, 2026",

  // 3. IMAGES (Edit image filenames here in code or replace files inside `images/`)
  images: {
    heroPortrait: "images/main1.jpg",
    angelBlessing: "images/angelreplace.jpg",
    ceremonyVenue: "images/goodshepherd.jpg",
    receptionVenue: "images/recep.jpg",
    galleryInitialCount: 4, // Number of photos shown before clicking "See More"
    gallery: [
      {
        src: "images/1.jpg",
        position: "45% 45%",
        caption: "Two-Cute Little Bear",
        subtitle: "2 Months Milestone"
      },
      {
        src: "images/2.jpg",
        position: "50% 45%",
        caption: "Our Sleeping Little Angel",
        subtitle: "Wrapped in Feathered Wings"
      },
      {
        src: "images/3.jpg",
        position: "48% 40%",
        caption: "Playful Little Reach",
        subtitle: "Curious Bright Eyes"
      },
      {
        src: "images/4.jpg",
        position: "50% 35%",
        caption: "Ready to Roll & Explore",
        subtitle: "Sweetest Walker Smile"
      },
      {
        src: "images/5.jpg",
        position: "50% 40%",
        caption: "Little Miss Spa Day",
        subtitle: "All Glam & Giggles"
      },
      {
        src: "images/6.jpg",
        position: "55% 45%",
        caption: "Our Gr-Eight-est Blessing",
        subtitle: "8 Months of Pure Joy"
      },
      {
        src: "images/7.jpg",
        position: "50% 40%",
        caption: "Big Bright Eyes",
        subtitle: "Full of Wonder"
      },
      {
        src: "images/8.jpg",
        position: "50% 40%",
        caption: "Sweet Slumber",
        subtitle: "Peaceful Angel Nap"
      },
      {
        src: "images/9.jpg",
        position: "50% 42%",
        caption: "Little Fairytale Princess",
        subtitle: "Soft Wings & Sweet Smiles"
      },
      {
        src: "images/10.jpg",
        position: "50% 45%",
        caption: "Tiny Newborn Dreams",
        subtitle: "First Precious Weeks"
      },
      {
        src: "images/11.jpg",
        position: "86% 45%",
        caption: "Five-bulous Little Princess",
        subtitle: "5 Months Milestone"
      },
      {
        src: "images/12.jpg",
        position: "50% 45%",
        caption: "Cheeky Little Giggle",
        subtitle: "Playful Angel Moments"
      }
    ]
  },

  // 4. CEREMONY & RECEPTION VENUES
  ceremony: {
    title: "Sacred Baptismal Ceremony",
    venueName: "Good Shepherd Chapel",
    time: "10:00 AM",
    arrivalNote: "Kindly arrive 15 minutes before 10:00 AM for registration & candle lighting",
    address: "Albay Cathedral Compound, Rizal St., Old Albay District, Legazpi City, Albay",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Good+Shepherd+Chapel+Albay+Cathedral+Legazpi+City+Albay"
  },
  reception: {
    title: "Heavenly Reception & Feast",
    venueName: "Ben's Spring Resort",
    time: "11:00 AM",
    arrivalNote: "Celebration & lunch feast follow at 11:00 AM • Parking available at the resort",
    address: "Purok 4, Brgy. Tagas, Daraga, Albay",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Ben%27s+Spring+Resort+Tagas+Daraga+Albay"
  },

  // 5. GODPARENTS (NINONGS & NINANGS)
  godparents: {
    subtitle: "Guiding lights and lifelong guardians of faith for our little angel",
    godfathers: [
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
    ],
    godmothers: [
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
    ]
  },

  // 6. GOOGLE SHEETS LIVE RSVP CONNECTION
  googleSheetWebAppUrl: "https://script.google.com/macros/s/AKfycbySMe9jEHwAw0wVG_5pn4t-cEqOb3mEaLw03Uke58vZ0YZKjzisfmPmYkiY8siO9sYoLg/exec",
  rsvpWebhookUrl: "",

  // 7. INITIAL SAMPLE WISHES (empty so only real guest wishes appear)
  initialWishes: []
};
