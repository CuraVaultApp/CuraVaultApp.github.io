/* ==========================================================================
   CuraVault – Website Logic (Vanilla JS, no dependencies, no cookies)
   - i18n (DE / FR / IT / EN) with browser detection + localStorage
   - Mobile navigation
   - Responsive 7-screen Screenshot Gallery + Lightbox (DE + EN/FR/IT)
   - GitHub-native feature voting (#voting)
   ========================================================================== */
(function () {
  "use strict";

  var LANGS = ["de", "fr", "it", "en"];
  var DEFAULT_LANG = "de";
  var STORAGE_KEY = "curavault.lang";

  var REPO = "CuraVaultApp/CuraVaultApp.github.io";
  var API_URL = "https://api.github.com/repos/" + REPO + "/issues?labels=feature-request&state=all&per_page=50";
  var ISSUES_URL = "https://github.com/" + REPO + "/issues?q=is%3Aissue+label%3Afeature-request";
  var CACHE_KEY = "curavault.issues.v3";
  var CACHE_TTL = 10 * 60 * 1000; // 10 minutes (sessionStorage only)

  var SHOTS = [
    { file: "01-cockpit.jpg", titleKey: "shot1.title", descKey: "shot1.desc", altKey: "shot1.alt" },
    { file: "02-swiss-qr-scan.jpg", titleKey: "shot2.title", descKey: "shot2.desc", altKey: "shot2.alt" },
    { file: "03-archiv-suche.jpg", titleKey: "shot3.title", descKey: "shot3.desc", altKey: "shot3.alt" },
    { file: "04-finanzen-uebersicht.jpg", titleKey: "shot4.title", descKey: "shot4.desc", altKey: "shot4.alt" },
    { file: "05-budgets-fixkosten.jpg", titleKey: "shot5.title", descKey: "shot5.desc", altKey: "shot5.alt" },
    { file: "06-privatsphaere-backups.jpg", titleKey: "shot6.title", descKey: "shot6.desc", altKey: "shot6.alt" },
    { file: "07-klaerung-smart-review.jpg", titleKey: "shot7.title", descKey: "shot7.desc", altKey: "shot7.alt" }
  ];

  /* ------------------------------------------------------------------------
     Translations
     ------------------------------------------------------------------------ */
  var I18N = {
    de: {
      "meta.title": "CuraVault – Dein privater Dokumenten- & Finanztresor, 100 % offline",
      "meta.description": "CuraVault (v1.0.8) auf Google Play: Dein privater Dokumenten-, Vertrags- & Finanztresor – 100 % offline. Swiss-QR, EPC-QR/GiroCode, E-Rechnungen (ZUGFeRD, Factur-X, UBL 2.1/Peppol, FatturaPA), RKSV & pagoPA, On-Device-OCR (262+ Anbieter), PDF/CSV/CAMT.053/OFX/QFX & AES-256-Backups.",
      "a11y.skip": "Zum Inhalt springen",
      "a11y.menu": "Menü öffnen",
      "a11y.lang": "Sprache wählen",
      "nav.screenshots": "Einblicke",
      "nav.features": "Funktionen",
      "nav.storage": "Speicher & Sync",
      "nav.voting": "Roadmap & Voting",
      "nav.privacy": "Datenschutz",
      "nav.contact": "Kontakt",
      "hero.eyebrow": "v1.0.8 · Jetzt auf Google Play · Offline-First",
      "hero.title": "Dein privater Dokumenten- & Finanztresor – <span class=\"accent\">100 % offline.</span>",
      "hero.lead": "Scanne Belege mit Swiss-QR, EPC-QR/GiroCode, E-Rechnungen (ZUGFeRD, Factur-X, UBL/Peppol, FatturaPA), RKSV/pagoPA & On-Device-OCR (262+ Anbieter), importiere Kontoauszüge (PDF, CSV, CAMT.053, OFX/QFX) und verwalte Budgets sowie wiederkehrende Fixkosten, Einnahmen & Überträge – oder nutze den Nur-Dokumente-Modus. 100 % lokal, mit AES-256-Backups und null Tracking.",
      "badge.ocr": "Swiss-QR, EPC-QR, E-Rechnungen & OCR",
      "badge.aes": "AES-256-Backups & App-Sperre",
      "badge.currency": "10 Währungen · DE/FR/IT/EN",
      "badge.privacy": "100 % Lokal · Null Tracking",
      "cta.play": "Bei Google Play laden",
      "cta.screenshots": "Screenshots ansehen",
      "shots.kicker": "Einblicke · v1.0.8",
      "shots.title": "So sieht CuraVault in der Praxis aus",
      "shots.lead": "Alle 7 Kernansichten der aktuellen Version v1.0.8 – vom Cockpit über QR- & E-Rechnungs-Scan, Archiv & Finanzen bis zur smarten Klärungs-Ansicht. Tippe auf einen Screen zum Vergrössern.",
      "shots.hint": "Wischen oder Pfeile nutzen · Tippen für Vollbild",
      "shots.prev": "Vorheriger Screenshot",
      "shots.next": "Nächster Screenshot",
      "shots.close": "Schliessen",
      "shots.region": "App-Screenshots",
      "shots.dots": "Screenshot direkt wählen",
      "shot1.title": "Cockpit & Übersicht",
      "shot1.desc": "Ausgaben, offene Rechnungen, Klärungen und letzte Belege auf einen Blick – 100 % lokal.",
      "shot1.alt": "CuraVault Cockpit: Ausgaben, offene Rechnungen, Klärungen und letzte Belege 100 % lokal",
      "shot2.title": "Scan, Viewer & QR-Standards",
      "shot2.desc": "Swiss-QR, EPC-QR/GiroCode, E-Rechnungen (ZUGFeRD, Factur-X, UBL/Peppol, FatturaPA), RKSV/pagoPA & OCR.",
      "shot2.alt": "CuraVault Scan & Viewer: Swiss-QR, EPC-QR/GiroCode, E-Rechnungen, RKSV/pagoPA und lokale OCR erkennen Betrag, Datum und Absender automatisch",
      "shot3.title": "Archiv & Volltextsuche",
      "shot3.desc": "Offline-Volltextsuche (FTS5), smarte Filter, Garantie-Tracker & Beispieldaten per 1 Tipp entfernbar.",
      "shot3.alt": "CuraVault Archiv: Offline-Volltextsuche (FTS5), smarte Filter, Garantie-Tracker und Beispieldaten",
      "shot4.title": "Finanzen & Kontoauszüge",
      "shot4.desc": "Bank- & Kreditkartenauszüge (PDF, CSV, CAMT.053, OFX/QFX), Monatsbilanz, Multi-Währung & Kategorien.",
      "shot4.alt": "CuraVault Finanzen Übersicht: Kontoauszüge (PDF, CSV, CAMT.053, OFX/QFX), Monatsbilanz und Ausgaben nach Kategorien",
      "shot5.title": "Budgets & Fixkosten",
      "shot5.desc": "Monatsbudgets, wiederkehrende Fixkosten, Einnahmen & Überträge (z. B. Lohn, Daueraufträge) sowie Sparziele.",
      "shot5.alt": "CuraVault Budgets & Fixkosten: Monatsbudgets, wiederkehrende Fixkosten, Einnahmen und Überträge, Sparziele und Cashflow",
      "shot6.title": "Privatsphäre & Backups",
      "shot6.desc": "AES-256-Backups (NAS/WebDAV/SFTP/Cloud), offener Notfall-Export (ZIP), App-Sperre & null Tracking.",
      "shot6.alt": "CuraVault Einstellungen: AES-256-verschlüsselte Backups, NAS/Cloud-Sync und offener Notfall-Export",
      "shot7.title": "Klärung & Smart Review",
      "shot7.desc": "On-Device-OCR mit Konfidenz-Wert und lokalem Absender-Gedächtnis – antippen, korrigieren, freigeben.",
      "shot7.alt": "CuraVault Klärungs-Ansicht: On-Device-OCR mit Konfidenz-Wert zum Antippen, Korrigieren und Freigeben",
      "features.kicker": "Funktionen · v1.0.8",
      "features.title": "Alles, was du brauchst. Nichts, was dich ausspioniert.",
      "features.lead": "Nutze CuraVault im Nur-Dokumente-Modus rein als privaten Dokumenten-, Vertrags- und Beleg-Tresor – oder aktiviere zusätzlich die volle Finanz- & Budgetübersicht. 100 % lokal.",
      "f1.title": "QR-, E-Rechnungs-Standards & OCR",
      "f1.text": "Swiss-QR, EPC-QR / GiroCode (DE/AT/EU), eingebettete & standalone E-Rechnungen (ZUGFeRD, Factur-X, UBL 2.1 / Peppol, FatturaPA-XML), österreichische RKSV- & italienische pagoPA-QRs plus On-Device-OCR (262+ Anbieter) – 100 % lokal.",
      "f2.title": "Lokales Absender-Gedächtnis & Klärung",
      "f2.text": "Die Klärungs-Ansicht zeigt dir unsichere Scans transparent mit Konfidenz-Wert zum Antippen, Korrigieren und Freigeben. Dein lokales Absender-Gedächtnis lernt Korrekturen inkl. IBAN direkt auf dem Gerät.",
      "f3.title": "Archiv, FTS5-Suche & Duplikat-Schutz",
      "f3.text": "Offline-Volltextsuche (FTS5), smarte Filter, Garantie-Tracker und zweistufiger Duplikat-Schutz (Datei-Hash & Metadaten-Prüfung vor dem Speichern) – plus klar markierte Beispieldaten, per 1 Tipp entfernbar.",
      "f4.title": "Kontoauszüge, Budgets & Wiederkehrendes",
      "f4.text": "Importiere Bank- & Kreditkartenauszüge (PDF, CSV, ISO-20022 CAMT.053 sowie OFX & QFX v1/v2) mit Doppelzählungs-Schutz. Monatsbilanz, Budgets, wiederkehrende Fixkosten, Einnahmen & Überträge (z. B. Lohn, Daueraufträge), Analyse & Tag-Auswertung.",
      "f5.title": "Multi-Währung & 4 Sprachen",
      "f5.text": "Frei wählbare Hauptwährung aus 10 Währungen (CHF, EUR, USD, GBP, CAD, AUD, SEK, NOK, DKK, PLN) mit anpassbaren Offline-Richtkursen – vollständig lokalisiert in DE, FR, IT und EN.",
      "f6.title": "Nur-Dokumente-Modus & alle Formate",
      "f6.text": "Blende den Finanz- und Budgetbereich beim Erststart oder jederzeit per Schalter komplett aus. Verarbeitet PDF (inkl. Passwort-Dialog im Viewer), XML (E-Rechnungen), JPG, PNG, HEIC/HEIF, CSV, CAMT.053 & OFX/QFX – flüssig per Background-Isolate-Streaming.",
      "f7.title": "App-Sperre & Hardware-Keystore",
      "f7.text": "Zugangsdaten, OAuth-Tokens und PIN-Hash liegen ausschliesslich verschlüsselt im Geräte-Hardware-Keystore – niemals in SQLite oder Backups. Dazu schützen Fail-Closed App-Sperre, Privacy-Curtain und stummgeschaltete Release-Logs.",
      "f8.title": "AES-256-Backups & Sync (NAS / Cloud)",
      "f8.text": "Voll-Backups optional passwortgeschützt mit AES-256-GCM (.cvbackup, PBKDF2-HMAC-SHA256) oder als Standard-ZIP (.zip) – lokal, auf eigenem NAS (SMB, WebDAV-TLS, SFTP/FTPES) oder Google Drive & OneDrive.",
      "f9.title": "Offener Notfall-Export & 100 % kostenlos",
      "f9.text": "Offener Notfall-Export und Steuer-ZIP als unverschlüsselte Standard-ZIP ohne App-Zwang. Alle Funktionen bleiben zu 100 % kostenlos, werbefrei und ohne Tracking (optionales freiwilliges Tip Jar).",
      "mock.alt": "CuraVault App-Vorschau",
      "mock.offline": "100 % Offline",
      "mock.search": "FTS5-Volltextsuche: Belege & PDFs …",
      "mock.overview": "Monatsbilanz · 10 Währungen",
      "mock.checked": "100 % lokal ✓",
      "mock.sub": "Einnahmen, Ausgaben & Budgets · Offline-Kurse",
      "mock.recent": "Offene Rechnungen & Klärung",
      "mock.item1": "Krankenkasse · Swiss-QR",
      "mock.meta1": "Offen · Mit 1 Tipp als bezahlt",
      "mock.item2": "Klärung · Stromabrechnung",
      "mock.meta2": "Konfidenz 76 % · Lernt lokal",
      "mock.item3": "Garantie · Laptop Pro",
      "mock.meta3": "24M Garantie · Duplikat-Schutz",
      "mock.tabs.label": "App-Ansicht wählen",
      "mock.tab.overview": "Cockpit",
      "mock.tab.statement": "Finanzen",
      "mock.tab.vault": "Tresor",
      "mock.st.title": "Finanzen & Kontoauszüge",
      "mock.st.verified": "Doppelschutz ✓",
      "mock.st.sub": "PDF, CSV, CAMT.053 & OFX/QFX",
      "mock.st.tx": "Budgets & Fixkosten",
      "mock.st.m1": "Wohnen & Energie",
      "mock.st.c1": "Fixkosten · 92 % vom Budget",
      "mock.st.m2": "Lebensmittel & Alltag",
      "mock.st.c2": "262+ Anbieter · Auto-Kategorie",
      "mock.st.m3": "Mobilität & ÖV",
      "mock.st.c3": "Multi-Währung · Offline-Kurse",
      "mock.v.title": "Privatsphäre & Tresor",
      "mock.v.bio": "App-Sperre ✓",
      "mock.v.count": "AES-256-GCM",
      "mock.v.backup": "Hardware-Keystore · Null Tracking",
      "mock.v.folders": "Backups & Archiv",
      "mock.v.f1": "Voll-Backup (.cvbackup)",
      "mock.v.f1m": "AES-256-GCM · NAS/WebDAV/SFTP",
      "mock.v.f2": "Offener Notfall-Export",
      "mock.v.f2m": "PDFs + CSV/JSON · Ohne App",
      "mock.v.f3": "Beispieldaten testen",
      "mock.v.f3m": "Klar markiert · 1 Tipp zum Löschen",
      "why.kicker": "Warum CuraVault?",
      "storage.kicker": "Speicher & Sync",
      "storage.title": "Du entscheidest, wo deine Daten liegen",
      "storage.lead": "Vom komplett isolierten Smartphone-Tresor über AES-256-GCM-verschlüsselte .cvbackup-Voll-Backups bis zum direkten NAS-Sync per SMB, WebDAV-TLS & SFTP/FTPES – immer ohne CuraVault-Server.",
      "st1.badge": "Standard",
      "st1.title": "100 % Lokal & Hardware-Keystore",
      "st1.text": "Alle Dokumente, OCR-Texte, dein Absender-Gedächtnis und die SQLite-Datenbank bleiben lokal im geschützten App-Speicher. Zugangsdaten, OAuth-Tokens und PIN-Hash liegen ausschliesslich verschlüsselt im Geräte-Hardware-Keystore.",
      "st2.badge": ".cvbackup & .zip",
      "st2.title": "AES-256-GCM Voll-Backup & offener Notfall-Export",
      "st2.text": "Voll-Backups optional passwortgeschützt mit AES-256-GCM (.cvbackup, PBKDF2-HMAC-SHA256) oder als Standard-ZIP (.zip) per Background-Isolate-Streaming – plus bewusst unverschlüsselter Notfall- & Steuer-ZIP-Export ohne App-Zwang.",
      "st3.badge": "SMB · WebDAV-TLS · SFTP/FTPES",
      "st3.title": "Eigenes NAS / Private Cloud (Synology, QNAP, Nextcloud)",
      "st3.text": "Direkter Sync zu deiner frei wählbaren täglichen Uhrzeit und Voll-Backups auf dein NAS über SMB, WebDAV-TLS (strenge Zertifikatsprüfung; selbstsigniert nur lokal oder per Opt-in) oder SFTP/FTPES (kein Klartext-FTP).",
      "st4.badge": "Optional",
      "st4.title": "Eigene Cloud (Google Drive & OneDrive)",
      "st4.text": "Speichere optional AES-256-GCM-verschlüsselte Voll-Backups direkt in Google Drive oder teile bzw. synchronisiere mit deinem eigenen OneDrive-Konto – OAuth-Tokens bleiben im Hardware-Keystore, ohne CuraVault-Zwischenserver.",
      "why.lead": "Entwickelt für alle im DACH-Raum und international, die Ordnung in Dokumenten und optional in ihren Finanzen wollen – ohne IT-Bastelei und ohne fremde Cloud.",
      "why1.tag": "Lokale Intelligenz · 262+ Anbieter",
      "why1.title": "Smarte Erkennung & Klärung – statt Rätselraten",
      "why1.text": "Swiss-QR, EPC-QR / GiroCode, E-Rechnungen (ZUGFeRD, Factur-X, UBL 2.1 / Peppol, FatturaPA-XML), RKSV- & pagoPA-QRs und On-Device-OCR mit visueller Zeilenrekonstruktion erkennen über 262 Anbieter (CH/DE/AT/FR/IT/GB/US inkl. Fusionen wie Credit Suisse → UBS). Unsichere Scans prüfst du in der Klärungs-Ansicht – dein lokales Absender-Gedächtnis lernt mit.",
      "why1.b1": "Klärungs-Ansicht mit transparentem Konfidenz-Wert",
      "why1.b2": "Lokales Absender-Gedächtnis lernt Korrekturen inkl. IBAN",
      "why1.b3": "100 % on-device – kein Beleg verlässt dein Smartphone",
      "why2.tag": "Archiv & Schutz · Nur-Dokumente",
      "why2.title": "Die Paperless-Alternative für Android – mit Duplikat-Schutz",
      "why2.text": "Finde jeden Vertrag und Beleg per FTS5-Volltextsuche, smarten Filtern und Garantie-Tracker – auf Wunsch im Nur-Dokumente-Modus. Der Duplikat-Schutz prüft Datei-Hash & Metadaten vor dem Speichern; zum Testen liegen per 1 Tipp entfernbare Beispieldaten bereit.",
      "why2.b1": "PDF (inkl. Passwort-Dialog), XML (E-Rechnungen), JPG, PNG, HEIC/HEIF, CSV, CAMT.053 & OFX/QFX",
      "why2.b2": "Duplikat-Schutz (Datei-Hash & Metadaten) & Garantie-Tracker",
      "why2.b3": "Klar markierte Beispieldaten – jederzeit per 1 Tipp entfernbar",
      "why3.tag": "Finanzen & Privatsphäre",
      "why3.title": "Kontoauszüge, Budgets & maximale Datensouveränität",
      "why3.text": "Importiere Bank- & Kreditkartenauszüge (PDF, CSV, ISO-20022 CAMT.053 sowie OFX & QFX v1/v2) für klare Monatsbilanzen, Budgets und wiederkehrende Fixkosten, Einnahmen & Überträge in 10 Währungen. Geschützt durch Hardware-Keystore, Fail-Closed App-Sperre, AES-256-Backups und offenen Notfall-Export.",
      "why3.b1": "Monatsbilanz, Budgets & wiederkehrende Fixkosten, Einnahmen & Überträge",
      "why3.b2": "10 Hauptwährungen (Offline-Richtkurse) & 4 Sprachen (DE/FR/IT/EN)",
      "why3.b3": "100 % kostenlos & werbefrei (optionales Tip Jar), null Tracking",
      "voting.kicker": "Roadmap & Community",
      "voting.title": "Roadmap & Live-Feature-Voting",
      "voting.lead": "Sieh dir an, was in v1.0.8 bereits umgesetzt ist, was für v1.1 geplant ist – und stimme mit 👍 auf GitHub über kommende Features ab.",
      "voting.submit": "Idee auf GitHub einreichen",
      "voting.email": "Per E-Mail vorschlagen",
      "voting.hint": "Für die Abstimmung auf GitHub ist ein kostenloses GitHub-Konto nötig. Ohne Konto kannst du uns deine Idee jederzeit per E-Mail senden.",
      "voting.filters": "Status filtern",
      "filter.all": "Alle",
      "filter.open": "Offen",
      "filter.planned": "Geplant",
      "filter.in-progress": "In Arbeit",
      "filter.released": "Umgesetzt",
      "status.open": "Offen",
      "status.planned": "Geplant",
      "status.in-progress": "In Arbeit",
      "status.released": "Umgesetzt",
      "status.closed": "Geschlossen",
      "status.planned.v11": "Geplant (v1.1)",
      "status.released.v108": "Umgesetzt (v1.0.8)",
      "status.released.v107": "Umgesetzt (v1.0.7)",
      "roadmap.label.v11": "Roadmap · v1.1",
      "roadmap.label.v108": "Release · v1.0.8",
      "roadmap.label.v107": "Release · v1.0.7",
      "rm.subcat.title": "Unterkategorien (2 Ebenen)",
      "rm.subcat.body": "Eigene Hauptkategorien mit feineren Unterkategorien (2 Ebenen) für noch präzisere Dokumenten-, Vertrags- und Finanzablage – geplant für v1.1.",
      "rm.v108.title": "EU-/IT-Rechnungs- & QR-Standards, OFX/QFX & wiederkehrende Einnahmen",
      "rm.v108.body": "EPC-QR / GiroCode (DE/AT/EU), eingebettete & standalone E-Rechnungen (ZUGFeRD, Factur-X, UBL 2.1 / Peppol, FatturaPA-XML), RKSV- & pagoPA-QRs, US/UK-Kontoauszüge (OFX & QFX v1/v2) sowie wiederkehrende Buchungen inkl. Einnahmen & Überträge (z. B. Lohn, Daueraufträge).",
      "rm.ocr.title": "Klärungs-Ansicht, lokales Absender-Gedächtnis & 262+ Anbieter",
      "rm.ocr.body": "On-Device-OCR mit visueller Zeilenrekonstruktion, Klärungs-Ansicht mit Konfidenz-Wert, lernendes Absender-Gedächtnis inkl. IBAN und 262+ Anbieter (CH/DE/AT/FR/IT/GB/US inkl. Fusionen wie Credit Suisse → UBS).",
      "rm.archive.title": "Duplikat-Schutz, Garantie-Tracker & 1-Tipp-Beispieldaten",
      "rm.archive.body": "Zweistufiger Duplikat-Schutz (Datei-Hash & Metadaten-Prüfung vor dem Speichern), FTS5-Volltextsuche, smarte Filter, Garantie-Tracker und klar markierte Beispieldaten zum Ausprobieren (per 1 Tipp entfernbar).",
      "rm.finance.title": "Kontoauszüge (PDF, CSV, CAMT.053), Monatsbilanz & Budgets",
      "rm.finance.body": "Bank- & Kreditkartenauszüge mit Doppelzählungs-Schutz, 3-teiliger Finanzen-Tab (Übersicht, Budgets & Fixkosten, Analyse), Tag-Auswertung, 10 Hauptwährungen & Nur-Dokumente-Modus.",
      "rm.security.title": "AES-256-Backups (.cvbackup), Hardware-Keystore & Sync",
      "rm.security.body": "Optional passwortgeschützte AES-256-GCM-Voll-Backups (.cvbackup), offener Notfall-Export (ZIP), Fail-Closed App-Sperre, Privacy-Curtain & NAS/Cloud-Sync (SMB, WebDAV-TLS, SFTP/FTPES, Google Drive, OneDrive).",
      "voting.vote": "Abstimmen (👍)",
      "voting.votes": "Stimmen",
      "voting.comments": "Kommentare",
      "voting.nopreview": "Keine Beschreibung vorhanden.",
      "voting.loading": "Wünsche werden von GitHub geladen …",
      "voting.empty.title": "Noch keine Wünsche in dieser Kategorie",
      "voting.empty.text": "Sei die erste Person und reiche eine Idee ein – jede Stimme zählt.",
      "voting.rate.title": "GitHub-Abfragelimit erreicht",
      "voting.rate.text": "Die GitHub-API erlaubt nur eine begrenzte Anzahl anonymer Abfragen pro Stunde. Die aktuelle Roadmap findest du direkt darunter – alle Community-Wünsche direkt auf GitHub.",
      "voting.error.title": "GitHub-Wünsche konnten nicht geladen werden",
      "voting.error.text": "Möglicherweise besteht gerade keine Verbindung zu GitHub. Die aktuelle Roadmap siehst du darunter, alle Wünsche direkt auf GitHub.",
      "voting.retry": "Erneut versuchen",
      "voting.open_github": "Auf GitHub ansehen",
      "voting.noscript": "Für die Live-Liste wird JavaScript benötigt. Alle Wünsche findest du auch direkt auf GitHub.",
      "privacy.kicker": "Datenschutz",
      "privacy.title": "Privatsphäre ist kein Feature. Sie ist das Fundament.",
      "privacy.lead": "CuraVault ist so gebaut, dass wir deine Daten gar nicht sehen können – selbst wenn wir wollten.",
      "p1.title": "Hardware-Keystore & App-Schutz",
      "p1.text": "Dokumente, Absender-Gedächtnis und SQLite bleiben lokal im privaten App-Speicher. Zugangsdaten, OAuth-Tokens und PIN-Hash liegen ausschliesslich verschlüsselt im Geräte-Hardware-Keystore – dazu kommen Fail-Closed App-Sperre, Privacy-Curtain und stummgeschaltete Release-Logs.",
      "p2.title": "Keine Server, klare Backup-Wahl",
      "p2.text": "Keine Registrierung, keine CuraVault-Server. Erstelle Voll-Backups optional AES-256-GCM-verschlüsselt (.cvbackup, PBKDF2-HMAC-SHA256) oder als Standard-ZIP (.zip) sowie einen bewusst unverschlüsselten Notfall-Export – temporäre Dateien werden sofort und beim App-Start bereinigt.",
      "p3.title": "100 % kostenlos, werbefrei & ohne Tracking",
      "p3.text": "Alle Funktionen von CuraVault sind und bleiben zu 100 % kostenlos und werbefrei – ohne Analyse-SDKs, Werbe-IDs oder Cookies. Wer möchte, kann die unabhängige Entwicklung optional über ein freiwilliges Trinkgeld (Tip Jar via Google Play Billing) unterstützen.",
      "p4.title": "Lokale Intelligenz ohne „Nach-Hause-Telefonieren“",
      "p4.text": "On-Device-OCR, Zeilenrekonstruktion, Absender-Gedächtnis und die optionale lokale KI (z. B. Qwen 2.5) laufen vollständig offline und isoliert in der lokalen App-Sandbox – ohne Netzwerk-, Terminal- oder Tool-Zugriff.",
      "faq.title": "Häufige Fragen zu Funktionen, lokaler Erkennung, Finanzen, Sicherheit & Kosten",
      "faq1.q": "Welche Währungen, Sprachen, Standards und Anbieter unterstützt CuraVault?",
      "faq1.a": "CuraVault unterstützt 10 freie Hauptwährungen (CHF, EUR, USD, GBP, CAD, AUD, SEK, NOK, DKK, PLN) mit anpassbaren Offline-Richtkursen sowie 4 Sprachen (DE, FR, IT, EN). Die lokale Erkennung kennt über 262 Anbieter aus CH, DE, AT, FR, IT, GB und US (inkl. Fusionen wie Credit Suisse → UBS) sowie Swiss-QR, EPC-QR / GiroCode (DE/AT/EU), eingebettete & standalone E-Rechnungen (ZUGFeRD, Factur-X, UBL 2.1 / Peppol & FatturaPA-XML), österreichische RKSV-Kassenbon-QRs, italienische pagoPA-QRs, ISO-20022 CAMT.053 und OFX/QFX (v1 & v2).",
      "faq2.q": "Wie funktionieren Nur-Dokumente-Modus, Duplikat-Schutz, Garantie-Tracker und Beispieldaten?",
      "faq2.a": "Im Nur-Dokumente-Modus (wählbar beim Erststart oder jederzeit in den Einstellungen) blendest du den Finanz- und Budgetbereich komplett aus. Dein Archiv bietet Offline-Volltextsuche (FTS5), smarte Filter, Garantie-Tracker und einen zweistufigen Duplikat-Schutz (Datei-Hash & Metadaten-Prüfung vor dem Speichern) für PDF (inkl. Passwort-Dialog im Viewer), XML (ZUGFeRD, Factur-X, UBL 2.1 / Peppol, FatturaPA), JPG, PNG, HEIC/HEIF, CSV, CAMT.053 sowie OFX & QFX. Zum Ausprobieren sind klar markierte Beispieldaten enthalten, die sich jederzeit mit 1 Tipp restlos entfernen lassen.",
      "faq3.q": "Wie funktionieren On-Device-OCR, E-Rechnungen, Klärungs-Ansicht und das lokale Absender-Gedächtnis?",
      "faq3.a": "Swiss-QR, EPC-QR / GiroCode, RKSV- & pagoPA-QRs, eingebettete sowie standalone E-Rechnungen (ZUGFeRD, Factur-X, UBL 2.1 / Peppol, FatturaPA-XML) und On-Device-OCR mit visueller Zeilenrekonstruktion laufen zu 100 % lokal auf deinem Gerät ohne Cloud-Server. Ist ein Scan nicht eindeutig, landet er in der Klärungs-Ansicht mit transparentem Konfidenz-Wert zum Antippen, Korrigieren und Freigeben. Dein lokales Absender-Gedächtnis lernt dabei jede Korrektur inkl. IBAN direkt auf dem Gerät, sodass künftige Belege automatisch noch genauer zugeordnet werden.",
      "faq4.q": "Wie funktionieren Kontoauszüge (inkl. OFX/QFX), Monatsbilanz, Budgets & wiederkehrende Buchungen?",
      "faq4.a": "Du importierst Bank- und Kreditkartenauszüge als PDF, CSV, ISO-20022 CAMT.053 sowie OFX & QFX (v1 & v2, ideal auch für US/UK-Banken) – mit Doppelzählungs-Schutz und Multi-Währung. Der aufgeräumte Finanzen-Tab gliedert sich in 3 Bereiche (Übersicht mit Monatsbilanz, Budgets & wiederkehrende Buchungen für Fixkosten, Einnahmen & Überträge wie Lohn oder Daueraufträge, Analyse) mit Zeitraum-Navigation sowie Tag-Filter und Tag-Auswertung.",
      "faq5.q": "Wie funktionieren AES-256-Backups (.cvbackup / .zip) und der offene Notfall-Export?",
      "faq5.a": "Für Voll-Backups wählst du frei zwischen einem passwortgeschützten, AES-256-GCM-verschlüsselten Archiv (.cvbackup mit PBKDF2-HMAC-SHA256) oder einer unverschlüsselten Standard-ZIP-Datei (.zip) – gestreamt im Background-Isolate auch für grosse Archive. Der offene Notfall-Export (wie auch das Steuer-ZIP) ist bewusst eine unverschlüsselte Standard-ZIP als langfristiger Notfallzugang ohne App. Temporäre Export-Dateien werden sofort nach dem Export und beim App-Start automatisch bereinigt.",
      "faq6.q": "Wie funktioniert der Sync mit NAS (SMB, WebDAV-TLS, SFTP/FTPES) und eigener Cloud?",
      "faq6.a": "CuraVault verbindet sich direkt – ohne CuraVault-Server – mit deinem eigenen NAS (z. B. Synology, QNAP, Nextcloud) über SMB, WebDAV-TLS (strenge Zertifikatsprüfung für öffentliche Server; selbstsignierte Zertifikate nur im lokalen Netz oder per explizitem Opt-in), SFTP/FTPES (kein Klartext-FTP) sowie mit deinem eigenen Google-Drive- oder OneDrive-Konto.",
      "faq7.q": "Wie schützt CuraVault meine Zugangsdaten, Tokens und die App selbst?",
      "faq7.a": "Zugangsdaten (NAS-, WebDAV-, SFTP- und FTPES-Passwörter), OAuth-Tokens sowie der App-Lock-PIN-Hash liegen ausschliesslich verschlüsselt im Geräte-Hardware-Keystore und werden niemals in SQLite oder Backups exportiert. Zusätzlich schützen die Fail-Closed App-Sperre (Biometrie/PIN), der automatische dunkle Privacy-Curtain im App-Wechsler und stummgeschaltete Release-Logs deine Daten auf dem Gerät.",
      "faq8.q": "Kann die optionale lokale KI (z. B. Qwen 2.5) nach Hause telefonieren?",
      "faq8.a": "Nein. Das optionale On-Device-Sprachmodell ist kein KI-Agent und besitzt weder Netzwerk-, Terminal- noch Tool-Zugriff. Nach dem optionalen, einmaligen Modell-Download läuft die Textverarbeitung vollständig isoliert in der lokalen App-Sandbox ohne ausgehende Verbindungen – ein „Nach-Hause-Telefonieren“ ist technisch ausgeschlossen.",
      "faq9.q": "Ist CuraVault wirklich komplett kostenlos – und wie funktioniert das Tip Jar?",
      "faq9.a": "Ja. Alle Funktionen von CuraVault sind und bleiben zu 100 % kostenlos, werbefrei und ohne Tracking – ohne Abo oder Paywall. Wer möchte, kann die unabhängige Entwicklung optional über ein freiwilliges Trinkgeld (Tip Jar via Google Play Billing) unterstützen. Zahlungen werden ausschliesslich über Google Play Billing abgewickelt; CuraVault erhält keine Zahlungsdaten.",
      "privacy.link": "Vollständige Datenschutzerklärung lesen",
      "footer.title": "Kontakt",
      "footer.text": "Fragen, Feedback oder Ideen? Schreib uns – wir antworten persönlich.",
      "footer.location": "Entwickelt mit Sorgfalt in der Schweiz 🇨🇭",
      "footer.nav": "Navigation",
      "footer.legal": "Rechtliches",
      "footer.privacy": "Datenschutzerklärung",
      "footer.terms": "Nutzungsbedingungen & Impressum",
      "footer.play": "Google Play Store",
      "footer.github": "GitHub-Repository",
      "footer.nocookies": "Diese Website verwendet keine Cookies und kein Tracking.",
      "footer.rights": "Alle Rechte vorbehalten.",
      "legal.back": "Zurück zur Startseite",
      "nf.title": "Seite nicht gefunden",
      "nf.text": "Diese Seite existiert nicht oder wurde verschoben. Deine Daten sind trotzdem sicher – sie sind ja auf deinem Gerät.",
      "nf.back": "Zur Startseite"
    },

    fr: {
      "meta.title": "CuraVault – Ton coffre-fort privé pour documents & finances, 100 % hors ligne",
      "meta.description": "CuraVault (v1.0.8) sur Google Play : ton coffre-fort privé pour documents, contrats & finances – 100 % hors ligne. QR suisse, EPC-QR/GiroCode, e-factures (ZUGFeRD, Factur-X, UBL 2.1/Peppol, FatturaPA), RKSV & pagoPA, OCR local (262+ fournisseurs), PDF/CSV/CAMT.053/OFX/QFX & sauvegardes AES-256.",
      "a11y.skip": "Aller au contenu",
      "a11y.menu": "Ouvrir le menu",
      "a11y.lang": "Choisir la langue",
      "nav.screenshots": "Aperçu",
      "nav.features": "Fonctions",
      "nav.storage": "Stockage & Sync",
      "nav.voting": "Roadmap & Vote",
      "nav.privacy": "Confidentialité",
      "nav.contact": "Contact",
      "hero.eyebrow": "v1.0.8 · Disponible sur Google Play · Offline-First",
      "hero.title": "Ton coffre-fort privé pour documents & finances – <span class=\"accent\">100 % hors ligne.</span>",
      "hero.lead": "Numérise tes justificatifs avec QR suisse, EPC-QR/GiroCode, e-factures (ZUGFeRD, Factur-X, UBL/Peppol, FatturaPA), RKSV/pagoPA & OCR local (262+ fournisseurs), importe tes relevés bancaires (PDF, CSV, CAMT.053, OFX/QFX) et gère budgets ainsi que frais fixes, revenus & virements récurrents – ou active le mode documents uniquement. 100 % local, sauvegardes AES-256 et zéro pistage.",
      "badge.ocr": "QR suisse, EPC-QR, e-factures & OCR",
      "badge.aes": "Sauvegardes AES-256 & verrouillage",
      "badge.currency": "10 devises · DE/FR/IT/EN",
      "badge.privacy": "100 % Local · Zéro pistage",
      "cta.play": "Télécharger sur Google Play",
      "cta.screenshots": "Voir les captures d'écran",
      "shots.kicker": "Aperçu · v1.0.8",
      "shots.title": "Découvre CuraVault en pratique",
      "shots.lead": "Les 7 écrans clés de la version v1.0.8 – du tableau de bord au scan QR & e-factures, archives, finances, budgets jusqu'à la vérification intelligente. Touche un écran pour l'agrandir.",
      "shots.hint": "Glisse ou utilise les flèches · Touche pour le plein écran",
      "shots.prev": "Capture précédente",
      "shots.next": "Capture suivante",
      "shots.close": "Fermer",
      "shots.region": "Captures d'écran de l'application",
      "shots.dots": "Choisir une capture",
      "shot1.title": "Tableau de bord",
      "shot1.desc": "Dépenses, factures ouvertes, vérifications et derniers justificatifs en un coup d'œil – 100 % local.",
      "shot1.alt": "Tableau de bord CuraVault : dépenses, factures ouvertes, vérifications et derniers documents 100 % en local",
      "shot2.title": "Scan, visionneuse & standards QR",
      "shot2.desc": "QR suisse, EPC-QR/GiroCode, e-factures (ZUGFeRD, Factur-X, UBL/Peppol, FatturaPA), RKSV/pagoPA & OCR local.",
      "shot2.alt": "Scan & visionneuse CuraVault : QR suisse, EPC-QR/GiroCode, e-factures, RKSV/pagoPA et OCR local extrayant montant, date et expéditeur",
      "shot3.title": "Archive & recherche plein texte",
      "shot3.desc": "Recherche plein texte hors ligne (FTS5), filtres intelligents, suivi de garantie & données d'exemple retirables en 1 geste.",
      "shot3.alt": "Archive CuraVault : recherche plein texte hors ligne (FTS5), filtres intelligents, suivi de garantie et données d'exemple",
      "shot4.title": "Finances & relevés bancaires",
      "shot4.desc": "Relevés bancaires et de cartes (PDF, CSV, CAMT.053, OFX/QFX), bilan mensuel, multi-devises & dépenses par catégorie.",
      "shot4.alt": "Finances CuraVault : relevés bancaires (PDF, CSV, CAMT.053, OFX/QFX), bilan mensuel et dépenses par catégorie",
      "shot5.title": "Budgets & frais fixes",
      "shot5.desc": "Budgets mensuels, frais fixes, revenus & virements récurrents (p. ex. salaire, ordres permanents) et objectifs d'épargne.",
      "shot5.alt": "Budgets & frais fixes CuraVault : budgets mensuels, frais fixes, revenus et virements récurrents, objectifs et trésorerie",
      "shot6.title": "Confidentialité & sauvegardes",
      "shot6.desc": "Sauvegardes chiffrées AES-256 (NAS/WebDAV/SFTP/Cloud), export d'urgence ouvert (ZIP), verrouillage & zéro pistage.",
      "shot6.alt": "Paramètres CuraVault : sauvegardes chiffrées AES-256, sync NAS/Cloud et export d'urgence ouvert",
      "shot7.title": "Vérification & Smart Review",
      "shot7.desc": "OCR local avec indice de confiance et mémoire locale des expéditeurs – toucher, corriger, valider.",
      "shot7.alt": "Vue de vérification CuraVault : OCR local avec indice de confiance pour ajuster et valider",
      "features.kicker": "Fonctions · v1.0.8",
      "features.title": "Tout ce dont tu as besoin. Rien qui t'espionne.",
      "features.lead": "Utilise CuraVault en mode documents uniquement comme pur coffre-fort privé de documents, contrats et justificatifs – ou active en plus la vue complète des finances et budgets. 100 % en local.",
      "f1.title": "Standards QR, e-factures & OCR local",
      "f1.text": "QR suisse, EPC-QR / GiroCode (DE/AT/UE), e-factures intégrées et autonomes (ZUGFeRD, Factur-X, UBL 2.1 / Peppol, FatturaPA-XML), QR RKSV autrichiens & pagoPA italiens plus OCR local (262+ fournisseurs) – 100 % en local.",
      "f2.title": "Mémoire locale des expéditeurs & vérification",
      "f2.text": "La vue de vérification affiche les scans incertains avec un indice de confiance pour toucher, corriger et valider. Ta mémoire locale des expéditeurs apprend tes corrections, IBAN compris, directement sur l'appareil.",
      "f3.title": "Archive, recherche FTS5 & anti-doublon",
      "f3.text": "Recherche plein texte hors ligne (FTS5), filtres intelligents, suivi de garantie et protection anti-doublon à deux niveaux (hash de fichier & métadonnées avant enregistrement) – plus données d'exemple clairement marquées, supprimables en 1 geste.",
      "f4.title": "Relevés bancaires, budgets & récurrences",
      "f4.text": "Importe tes relevés bancaires et de cartes (PDF, CSV, ISO-20022 CAMT.053 ainsi que OFX & QFX v1/v2) avec anti-double comptage. Bilan mensuel, budgets, frais fixes, revenus & virements récurrents (p. ex. salaire, ordres permanents), analyse & tags.",
      "f5.title": "Multi-devises & 4 langues",
      "f5.text": "Choisis librement ta devise principale parmi 10 devises (CHF, EUR, USD, GBP, CAD, AUD, SEK, NOK, DKK, PLN) avec taux indicatifs hors ligne personnalisables – entièrement traduit en DE, FR, IT et EN.",
      "f6.title": "Mode documents uniquement & tous formats",
      "f6.text": "Masque totalement l'espace finances et budgets au démarrage ou à tout moment. Gère PDF (avec saisie de mot de passe dans la visionneuse), XML (e-factures), JPG, PNG, HEIC/HEIF, CSV, CAMT.053 & OFX/QFX – fluide grâce au streaming en arrière-plan.",
      "f7.title": "Verrouillage & Keystore matériel",
      "f7.text": "Identifiants, jetons OAuth et hash du PIN résident exclusivement chiffrés dans le keystore matériel de l'appareil – jamais dans SQLite ni dans les sauvegardes. Verrouillage fail-closed, Privacy-Curtain et logs silencieux protègent ton appareil.",
      "f8.title": "Sauvegardes AES-256 & Sync (NAS / Cloud)",
      "f8.text": "Sauvegardes complètes au choix chiffrées AES-256-GCM par mot de passe (.cvbackup, PBKDF2-HMAC-SHA256) ou en ZIP standard (.zip) – en local, sur ton NAS (SMB, WebDAV-TLS, SFTP/FTPES) ou Google Drive & OneDrive.",
      "f9.title": "Export d'urgence ouvert & 100 % gratuit",
      "f9.text": "Export d'urgence ouvert et ZIP fiscal créés comme ZIP standard non chiffré sans dépendance à l'app. Toutes les fonctions restent 100 % gratuites, sans pub et sans pistage (Tip Jar facultatif).",
      "mock.alt": "Aperçu de l'application CuraVault",
      "mock.offline": "100 % Hors ligne",
      "mock.search": "Recherche FTS5 : pièces & PDF …",
      "mock.overview": "Bilan mensuel · 10 devises",
      "mock.checked": "100 % local ✓",
      "mock.sub": "Revenus, dépenses & budgets · Taux hors ligne",
      "mock.recent": "Factures ouvertes & vérification",
      "mock.item1": "Assurance maladie · QR suisse",
      "mock.meta1": "Ouverte · Payée en 1 geste",
      "mock.item2": "Vérification · Facture énergie",
      "mock.meta2": "Confiance 76 % · Apprend en local",
      "mock.item3": "Garantie · Laptop Pro",
      "mock.meta3": "Garantie 24M · Anti-doublon",
      "mock.tabs.label": "Choisir la vue de l'app",
      "mock.tab.overview": "Cockpit",
      "mock.tab.statement": "Finances",
      "mock.tab.vault": "Coffre",
      "mock.st.title": "Finances & relevés bancaires",
      "mock.st.verified": "Anti-doublon ✓",
      "mock.st.sub": "PDF, CSV, CAMT.053 & OFX/QFX",
      "mock.st.tx": "Budgets & frais fixes",
      "mock.st.m1": "Logement & énergie",
      "mock.st.c1": "Frais fixes · 92 % du budget",
      "mock.st.m2": "Alimentation & quotidien",
      "mock.st.c2": "262+ fournisseurs · Catégorie auto",
      "mock.st.m3": "Mobilité & transports",
      "mock.st.c3": "Multi-devises · Taux hors ligne",
      "mock.v.title": "Confidentialité & Coffre",
      "mock.v.bio": "Verrouillage ✓",
      "mock.v.count": "AES-256-GCM",
      "mock.v.backup": "Keystore matériel · Zéro pistage",
      "mock.v.folders": "Sauvegardes & archive",
      "mock.v.f1": "Sauvegarde (.cvbackup)",
      "mock.v.f1m": "AES-256-GCM · NAS/WebDAV/SFTP",
      "mock.v.f2": "Export d'urgence ouvert",
      "mock.v.f2m": "PDF + CSV/JSON · Sans app",
      "mock.v.f3": "Données d'exemple",
      "mock.v.f3m": "Clairement marquées · 1 geste",
      "why.kicker": "Pourquoi CuraVault ?",
      "storage.kicker": "Stockage & Sync",
      "storage.title": "Tu décides où sont stockées tes données",
      "storage.lead": "Du coffre-fort 100 % isolé sur smartphone aux sauvegardes complètes .cvbackup chiffrées AES-256-GCM jusqu'à la sync directe sur NAS via SMB, WebDAV-TLS & SFTP/FTPES – toujours sans serveur CuraVault.",
      "st1.badge": "Par défaut",
      "st1.title": "100 % Local & Keystore matériel",
      "st1.text": "Tous tes documents, textes OCR, ta mémoire d'expéditeurs et la base SQLite restent en local dans le stockage privé de l'app. Identifiants, jetons OAuth et hash du PIN sont chiffrés exclusivement dans le keystore matériel.",
      "st2.badge": ".cvbackup & .zip",
      "st2.title": "Sauvegarde AES-256-GCM & export d'urgence ouvert",
      "st2.text": "Sauvegardes complètes au choix protégées par mot de passe en AES-256-GCM (.cvbackup, PBKDF2-HMAC-SHA256) ou en ZIP standard (.zip) via streaming en arrière-plan – plus export d'urgence & ZIP fiscal volontairement non chiffrés.",
      "st3.badge": "SMB · WebDAV-TLS · SFTP/FTPES",
      "st3.title": "Ton propre NAS / Cloud privé (Synology, QNAP, Nextcloud)",
      "st3.text": "Sync directe à l'heure quotidienne de ton choix et sauvegardes sur ton NAS via SMB, WebDAV-TLS (vérification stricte des certificats ; auto-signés uniquement en local ou par opt-in) ou SFTP/FTPES (aucun FTP en clair).",
      "st4.badge": "Optionnel",
      "st4.title": "Ton propre cloud (Google Drive & OneDrive)",
      "st4.text": "Enregistre tes sauvegardes complètes chiffrées AES-256-GCM en option sur Google Drive ou partage/synchronise avec ton propre compte OneDrive – les jetons OAuth restent dans le keystore matériel, sans serveur CuraVault.",
      "why.lead": "Pensé pour l'espace DACH et l'international : des documents parfaitement classés et des finances en option – sans serveur domestique ni cloud tiers.",
      "why1.tag": "Intelligence locale · 262+ fournisseurs",
      "why1.title": "Reconnaissance intelligente & vérification – sans deviner",
      "why1.text": "QR suisse, EPC-QR / GiroCode, e-factures (ZUGFeRD, Factur-X, UBL 2.1 / Peppol, FatturaPA-XML), QR RKSV & pagoPA et OCR local avec reconstruction visuelle des lignes reconnaissent plus de 262 fournisseurs (CH, DE, AT, FR, IT, GB, US dont fusions comme Credit Suisse → UBS). Les scans incertains passent par la vue de vérification – ta mémoire locale apprend chaque correction.",
      "why1.b1": "Vue de vérification transparente avec indice de confiance",
      "why1.b2": "Mémoire locale des expéditeurs apprenant les corrections (IBAN inclus)",
      "why1.b3": "100 % sur l'appareil – aucun justificatif ne quitte ton smartphone",
      "why2.tag": "Archive & protection · Mode documents",
      "why2.title": "L'alternative à Paperless pour Android – avec anti-doublon",
      "why2.text": "Retrouve chaque contrat ou reçu via la recherche FTS5, les filtres intelligents et le suivi de garantie – ou en mode documents uniquement. L'anti-doublon vérifie le hash et les métadonnées avant sauvegarde ; des données d'exemple supprimables en 1 geste permettent de tester.",
      "why2.b1": "PDF (dialogue mot de passe inclus), XML (e-factures), JPG, PNG, HEIC/HEIF, CSV, CAMT.053 & OFX/QFX",
      "why2.b2": "Anti-doublon (hash de fichier & métadonnées) & suivi de garantie",
      "why2.b3": "Données d'exemple clairement marquées – retirables en 1 geste",
      "why3.tag": "Finances & confidentialité",
      "why3.title": "Relevés bancaires, budgets & souveraineté totale des données",
      "why3.text": "Importe tes relevés bancaires et de cartes (PDF, CSV, ISO-20022 CAMT.053 ainsi que OFX & QFX v1/v2) pour un bilan mensuel clair, des budgets et des frais fixes, revenus & virements récurrents en 10 devises. Protégé par keystore matériel, verrouillage fail-closed, sauvegardes AES-256 et export d'urgence ouvert.",
      "why3.b1": "Bilan mensuel, budgets & frais fixes, revenus & virements récurrents",
      "why3.b2": "10 devises principales (taux hors ligne) & 4 langues (DE/FR/IT/EN)",
      "why3.b3": "100 % gratuit & sans pub (Tip Jar facultatif), zéro pistage",
      "voting.kicker": "Feuille de route & Communauté",
      "voting.title": "Feuille de route & vote des idées",
      "voting.lead": "Découvre ce qui est déjà livré dans la v1.0.8, ce qui est prévu pour la v1.1 – et vote avec 👍 sur GitHub pour les prochaines fonctions.",
      "voting.submit": "Proposer une idée sur GitHub",
      "voting.email": "Proposer par e-mail",
      "voting.hint": "Un compte GitHub gratuit est nécessaire pour voter sur GitHub. Sans compte, tu peux nous envoyer ton idée par e-mail à tout moment.",
      "voting.filters": "Filtrer par statut",
      "filter.all": "Toutes",
      "filter.open": "Ouvertes",
      "filter.planned": "Prévues",
      "filter.in-progress": "En cours",
      "filter.released": "Réalisées",
      "status.open": "Ouverte",
      "status.planned": "Prévue",
      "status.in-progress": "En cours",
      "status.released": "Réalisée",
      "status.closed": "Fermée",
      "status.planned.v11": "Prévue (v1.1)",
      "status.released.v108": "Réalisée (v1.0.8)",
      "status.released.v107": "Réalisée (v1.0.7)",
      "roadmap.label.v11": "Roadmap · v1.1",
      "roadmap.label.v108": "Version · v1.0.8",
      "roadmap.label.v107": "Version · v1.0.7",
      "rm.subcat.title": "Sous-catégories (2 niveaux)",
      "rm.subcat.body": "Catégories principales complétées par des sous-catégories (2 niveaux) pour un classement encore plus fin des documents, contrats et finances – prévu pour v1.1.",
      "rm.v108.title": "Standards UE/IT (QR & e-factures), OFX/QFX & écritures récurrentes",
      "rm.v108.body": "EPC-QR / GiroCode (DE/AT/UE), e-factures intégrées et autonomes (ZUGFeRD, Factur-X, UBL 2.1 / Peppol, FatturaPA-XML), QR RKSV & pagoPA, relevés US/UK (OFX & QFX v1/v2) et écritures récurrentes incluant revenus & virements (p. ex. salaire, ordres permanents).",
      "rm.ocr.title": "Vue de vérification, mémoire locale des expéditeurs & 262+ fournisseurs",
      "rm.ocr.body": "OCR sur l'appareil avec reconstruction visuelle des lignes, vue de vérification avec indice de confiance, mémoire locale des expéditeurs (IBAN inclus) et 262+ fournisseurs (CH/DE/AT/FR/IT/GB/US dont Credit Suisse → UBS).",
      "rm.archive.title": "Anti-doublon, suivi de garantie & données d'exemple (1 geste)",
      "rm.archive.body": "Protection anti-doublon à deux niveaux (hash de fichier & métadonnées avant enregistrement), recherche FTS5, filtres intelligents, suivi de garantie et données d'exemple clairement marquées.",
      "rm.finance.title": "Relevés bancaires (PDF, CSV, CAMT.053), bilan mensuel & budgets",
      "rm.finance.body": "Relevés bancaires et de cartes avec anti-double comptage, onglet Finances en 3 sections (Aperçu, Budgets & frais fixes, Analyse), analyse par tags, 10 devises & mode documents uniquement.",
      "rm.security.title": "Sauvegardes AES-256 (.cvbackup), Keystore matériel & Sync",
      "rm.security.body": "Sauvegardes complètes AES-256-GCM en option (.cvbackup), export d'urgence ouvert (ZIP), verrouillage fail-closed, Privacy-Curtain & sync NAS/Cloud (SMB, WebDAV-TLS, SFTP/FTPES, Google Drive, OneDrive).",
      "voting.vote": "Voter (👍)",
      "voting.votes": "votes",
      "voting.comments": "commentaires",
      "voting.nopreview": "Aucune description disponible.",
      "voting.loading": "Chargement des idées depuis GitHub …",
      "voting.empty.title": "Aucune idée dans cette catégorie pour l'instant",
      "voting.empty.text": "Sois la première personne à proposer une idée – chaque voix compte.",
      "voting.rate.title": "Limite de requêtes GitHub atteinte",
      "voting.rate.text": "L'API GitHub n'autorise qu'un nombre limité de requêtes anonymes par heure. La feuille de route s'affiche ci-dessous et toutes les idées sont sur GitHub.",
      "voting.error.title": "Impossible de charger les idées GitHub",
      "voting.error.text": "La connexion à GitHub semble indisponible. La feuille de route reste visible ci-dessous et toutes les idées sont sur GitHub.",
      "voting.retry": "Réessayer",
      "voting.open_github": "Voir sur GitHub",
      "voting.noscript": "JavaScript est nécessaire pour la liste en direct. Toutes les idées sont aussi disponibles sur GitHub.",
      "privacy.kicker": "Confidentialité",
      "privacy.title": "La confidentialité n'est pas une option. C'est la fondation.",
      "privacy.lead": "CuraVault est conçu de manière à ce que nous ne puissions pas voir tes données – même si nous le voulions.",
      "p1.title": "Keystore matériel & protection de l'app",
      "p1.text": "Documents, mémoire des expéditeurs et SQLite restent en local dans le stockage privé de l'app. Identifiants, jetons OAuth et hash du PIN résident exclusivement chiffrés dans le keystore matériel – complétés par le verrouillage fail-closed, le Privacy-Curtain et des logs silencieux.",
      "p2.title": "Aucun serveur, choix clair des sauvegardes",
      "p2.text": "Aucune inscription, aucun serveur CuraVault. Crée des sauvegardes complètes chiffrées AES-256-GCM en option (.cvbackup, PBKDF2-HMAC-SHA256) ou en ZIP standard (.zip) ainsi qu'un export d'urgence volontairement non chiffré – les fichiers temporaires sont nettoyés immédiatement et au démarrage.",
      "p3.title": "100 % gratuit, sans pub & sans pistage",
      "p3.text": "Toutes les fonctions de CuraVault sont et restent 100 % gratuites et sans publicité – sans SDK d'analyse, identifiant publicitaire ni cookie. Si tu le souhaites, tu peux soutenir le développement indépendant par un pourboire facultatif (Tip Jar via Google Play Billing).",
      "p4.title": "Intelligence locale sans « appel à la maison »",
      "p4.text": "L'OCR sur l'appareil, la reconstruction de lignes, la mémoire des expéditeurs et l'IA locale optionnelle (p. ex. Qwen 2.5) fonctionnent entièrement hors ligne et isolés dans la sandbox locale – sans accès réseau, terminal ni outil.",
      "faq.title": "Questions fréquentes : fonctions, reconnaissance locale, finances, sécurité & coûts",
      "faq1.q": "Quelles devises, langues, standards et fournisseurs CuraVault prend-il en charge ?",
      "faq1.a": "CuraVault propose 10 devises principales au choix (CHF, EUR, USD, GBP, CAD, AUD, SEK, NOK, DKK, PLN) avec taux indicatifs hors ligne personnalisables ainsi que 4 langues (DE, FR, IT, EN). La reconnaissance locale couvre plus de 262 fournisseurs (CH, DE, AT, FR, IT, GB et US, dont les fusions comme Credit Suisse → UBS) ainsi que QR suisse, EPC-QR / GiroCode (DE/AT/UE), e-factures intégrées et autonomes (ZUGFeRD, Factur-X, UBL 2.1 / Peppol & FatturaPA-XML), QR RKSV autrichiens, QR pagoPA italiens, ISO-20022 CAMT.053 et OFX/QFX (v1 & v2).",
      "faq2.q": "Comment fonctionnent le mode documents uniquement, l'anti-doublon, le suivi de garantie et les données d'exemple ?",
      "faq2.a": "En mode documents uniquement (au choix dès le démarrage ou à tout moment dans les réglages), tu masques totalement la section finances et budgets. Ton archive offre la recherche plein texte FTS5 hors ligne, des filtres intelligents, le suivi de garantie et une protection anti-doublon à deux niveaux (hash de fichier & métadonnées avant enregistrement) pour PDF (dialogue mot de passe inclus), XML (ZUGFeRD, Factur-X, UBL 2.1 / Peppol, FatturaPA), JPG, PNG, HEIC/HEIF, CSV, CAMT.053 ainsi que OFX & QFX. Des données d'exemple clairement marquées te permettent de tester et se suppriment en 1 geste.",
      "faq3.q": "Comment fonctionnent l'OCR local, les e-factures, la vue de vérification et la mémoire locale des expéditeurs ?",
      "faq3.a": "QR suisse, EPC-QR / GiroCode, QR RKSV & pagoPA, e-factures intégrées ou autonomes (ZUGFeRD, Factur-X, UBL 2.1 / Peppol, FatturaPA-XML) et OCR sur l'appareil avec reconstruction visuelle des lignes fonctionnent 100 % en local sans serveur cloud. Lorsqu'un scan est incertain, il apparaît dans la vue de vérification avec un indice de confiance transparent pour toucher, corriger et valider. Ta mémoire locale des expéditeurs apprend alors chaque correction (IBAN compris) directement sur ton appareil.",
      "faq4.q": "Comment fonctionnent les relevés bancaires (OFX/QFX inclus), le bilan mensuel, les budgets & les écritures récurrentes ?",
      "faq4.a": "Tu importes tes relevés bancaires et de cartes en PDF, CSV, ISO-20022 CAMT.053 ainsi qu'en OFX & QFX (v1 & v2, idéal aussi pour les banques US/UK) – avec anti-double comptage et multi-devises. L'onglet Finances s'articule en 3 sections (Aperçu avec bilan mensuel, Budgets & écritures récurrentes pour frais fixes, revenus & virements comme salaire ou ordres permanents, Analyse) avec navigation par période ainsi que filtre et analyse par tags.",
      "faq5.q": "Comment fonctionnent les sauvegardes AES-256 (.cvbackup / .zip) et l'export d'urgence ouvert ?",
      "faq5.a": "Pour les sauvegardes complètes, tu choisis librement entre une archive protégée par mot de passe et chiffrée AES-256-GCM (.cvbackup avec PBKDF2-HMAC-SHA256) ou un fichier ZIP standard non chiffré (.zip), généré en streaming en arrière-plan même pour de grandes archives. L'export d'urgence ouvert (et le ZIP fiscal) est volontairement un ZIP standard non chiffré pour un accès durable sans application. Les fichiers temporaires sont nettoyés aussitôt après l'export et au démarrage.",
      "faq6.q": "Comment fonctionne la sync avec un NAS (SMB, WebDAV-TLS, SFTP/FTPES) et mon cloud ?",
      "faq6.a": "CuraVault se connecte directement – sans serveur CuraVault – à ton propre NAS (Synology, QNAP, Nextcloud) via SMB, WebDAV-TLS (vérification stricte des certificats pour serveurs publics ; auto-signés uniquement en local ou par opt-in explicite), SFTP/FTPES (aucun FTP en clair) ainsi qu'à ton propre compte Google Drive ou OneDrive.",
      "faq7.q": "Comment CuraVault protège-t-il mes identifiants, jetons et l'application elle-même ?",
      "faq7.a": "Tes identifiants (mots de passe NAS, WebDAV, SFTP et FTPES), jetons OAuth et le hash du code PIN résident exclusivement chiffrés dans le keystore matériel de l'appareil et ne sont jamais exportés dans SQLite ni dans les sauvegardes. Le verrouillage fail-closed (biométrie/PIN), le Privacy-Curtain sombre automatique et les logs de release silencieux protègent tes données sur l'appareil.",
      "faq8.q": "L'IA locale optionnelle (p. ex. Qwen 2.5) peut-elle envoyer des données à distance ?",
      "faq8.a": "Non. Le modèle de langage optionnel sur l'appareil n'est pas un agent IA et ne dispose d'aucun accès réseau, terminal ou outil. Après le téléchargement unique et facultatif du modèle, le traitement s'exécute totalement isolé dans la sandbox locale sans connexion sortante.",
      "faq9.q": "CuraVault est-il vraiment 100 % gratuit – et comment fonctionne le Tip Jar ?",
      "faq9.a": "Oui. Toutes les fonctions de CuraVault sont et restent 100 % gratuites, sans publicité et sans pistage – sans abonnement ni paywall. Si tu le souhaites, tu peux soutenir le développement indépendant par un pourboire facultatif (Tip Jar via Google Play Billing). Les paiements passent exclusivement par Google Play Billing ; CuraVault ne reçoit aucune donnée de paiement.",
      "privacy.link": "Lire la politique de confidentialité complète",
      "footer.title": "Contact",
      "footer.text": "Questions, retours ou idées ? Écris-nous – nous répondons personnellement.",
      "footer.location": "Développé avec soin en Suisse 🇨🇭",
      "footer.nav": "Navigation",
      "footer.legal": "Mentions légales",
      "footer.privacy": "Politique de confidentialité",
      "footer.terms": "Conditions d'utilisation & Mentions légales",
      "footer.play": "Google Play Store",
      "footer.github": "Dépôt GitHub",
      "footer.nocookies": "Ce site n'utilise ni cookies ni pistage.",
      "footer.rights": "Tous droits réservés.",
      "legal.back": "Retour à l'accueil",
      "nf.title": "Page introuvable",
      "nf.text": "Cette page n'existe pas ou a été déplacée. Tes données restent en sécurité – elles sont sur ton appareil.",
      "nf.back": "Retour à l'accueil"
    },

    it: {
      "meta.title": "CuraVault – La tua cassaforte privata per documenti & finanze, 100 % offline",
      "meta.description": "CuraVault (v1.0.8) su Google Play: la tua cassaforte privata per documenti, contratti & finanze – 100 % offline. QR svizzero, EPC-QR/GiroCode, fatture elettroniche (ZUGFeRD, Factur-X, UBL 2.1/Peppol, FatturaPA), RKSV & pagoPA, OCR locale (262+ fornitori), PDF/CSV/CAMT.053/OFX/QFX & backup AES-256.",
      "a11y.skip": "Vai al contenuto",
      "a11y.menu": "Apri il menu",
      "a11y.lang": "Scegli la lingua",
      "nav.screenshots": "Anteprima",
      "nav.features": "Funzioni",
      "nav.storage": "Archiviazione & Sync",
      "nav.voting": "Roadmap & Voti",
      "nav.privacy": "Privacy",
      "nav.contact": "Contatto",
      "hero.eyebrow": "v1.0.8 · Ora su Google Play · Offline-First",
      "hero.title": "La tua cassaforte privata per documenti & finanze – <span class=\"accent\">100 % offline.</span>",
      "hero.lead": "Scansiona ricevute con QR svizzero, EPC-QR/GiroCode, fatture elettroniche (ZUGFeRD, Factur-X, UBL/Peppol, FatturaPA), RKSV/pagoPA & OCR locale (262+ fornitori), importa estratti conto (PDF, CSV, CAMT.053, OFX/QFX) e gestisci budget, costi fissi, entrate & trasferimenti ricorrenti – o usa la modalità solo documenti. 100 % locale, backup AES-256 e zero tracciamento.",
      "badge.ocr": "QR svizzero, EPC-QR, e-fatture & OCR",
      "badge.aes": "Backup AES-256 & blocco app",
      "badge.currency": "10 valute · DE/FR/IT/EN",
      "badge.privacy": "100 % Locale · Zero tracciamento",
      "cta.play": "Scarica su Google Play",
      "cta.screenshots": "Guarda gli screenshot",
      "shots.kicker": "Anteprima · v1.0.8",
      "shots.title": "Ecco CuraVault nella pratica",
      "shots.lead": "Tutte le 7 schermate principali della versione v1.0.8 – dal cockpit allo scanner QR & fatture elettroniche, archivio, finanze, budget fino alla verifica intelligente. Tocca una schermata per ingrandirla.",
      "shots.hint": "Scorri o usa le frecce · Tocca per lo schermo intero",
      "shots.prev": "Screenshot precedente",
      "shots.next": "Screenshot successivo",
      "shots.close": "Chiudi",
      "shots.region": "Screenshot dell'app",
      "shots.dots": "Scegli uno screenshot",
      "shot1.title": "Cockpit & Panoramica",
      "shot1.desc": "Spese, fatture aperte, verifiche e ultimi documenti a colpo d'occhio – 100 % locale.",
      "shot1.alt": "Cockpit CuraVault: spese, fatture aperte, verifiche e ultimi documenti 100 % in locale",
      "shot2.title": "Scansione, viewer & standard QR",
      "shot2.desc": "QR svizzero, EPC-QR/GiroCode, fatture elettroniche (ZUGFeRD, Factur-X, UBL/Peppol, FatturaPA), RKSV/pagoPA & OCR.",
      "shot2.alt": "Scansione e visualizzatore CuraVault: QR svizzero, EPC-QR/GiroCode, fatture elettroniche, RKSV/pagoPA e OCR locale con importo, data e mittente",
      "shot3.title": "Archivio & ricerca full-text",
      "shot3.desc": "Ricerca full-text offline (FTS5), filtri intelligenti, tracker garanzie e dati di esempio rimovibili con 1 tocco.",
      "shot3.alt": "Archivio CuraVault: ricerca full-text offline (FTS5), filtri intelligenti, tracker garanzie e dati di esempio",
      "shot4.title": "Finanze & estratti conto",
      "shot4.desc": "Estratti bancari e di carte (PDF, CSV, CAMT.053, OFX/QFX), saldo mensile, multi-valuta e spese per categoria.",
      "shot4.alt": "Finanze CuraVault: estratti conto (PDF, CSV, CAMT.053, OFX/QFX), saldo mensile e spese per categoria",
      "shot5.title": "Budget & costi fissi",
      "shot5.desc": "Budget mensili, costi fissi, entrate & trasferimenti ricorrenti (es. stipendio, ordini permanenti) e obiettivi di risparmio.",
      "shot5.alt": "Budget e costi fissi CuraVault: budget mensili, costi fissi, entrate e trasferimenti ricorrenti, obiettivi e cashflow",
      "shot6.title": "Privacy & Backup",
      "shot6.desc": "Backup crittografati AES-256 (NAS/WebDAV/SFTP/Cloud), export d'emergenza aperto (ZIP), blocco app e zero tracciamento.",
      "shot6.alt": "Impostazioni CuraVault: backup crittografati AES-256, sync NAS/Cloud ed export d'emergenza aperto",
      "shot7.title": "Verifica & Smart Review",
      "shot7.desc": "OCR locale con punteggio di confidenza e memoria locale dei mittenti – tocca, correggi, approva.",
      "shot7.alt": "Vista verifica CuraVault: OCR locale con punteggio di confidenza per correggere e approvare",
      "features.kicker": "Funzioni · v1.0.8",
      "features.title": "Tutto ciò che ti serve. Niente che ti spii.",
      "features.lead": "Usa CuraVault in modalità solo documenti come puro archivio privato per documenti, contratti e ricevute – oppure attiva anche la panoramica completa di finanze e budget. 100 % in locale.",
      "f1.title": "Standard QR, fatture elettroniche & OCR",
      "f1.text": "QR svizzero, EPC-QR / GiroCode (DE/AT/UE), fatture elettroniche integrate e standalone (ZUGFeRD, Factur-X, UBL 2.1 / Peppol, FatturaPA-XML), QR RKSV austriaci & pagoPA italiani più OCR locale (262+ fornitori) – 100 % in locale.",
      "f2.title": "Memoria locale mittenti & vista verifica",
      "f2.text": "La vista verifica mostra le scansioni incerte con un punteggio di confidenza trasparente per toccare, correggere e approvare. La memoria locale dei mittenti impara le correzioni, IBAN incluso, sul dispositivo.",
      "f3.title": "Archivio, ricerca FTS5 & anti-duplicati",
      "f3.text": "Ricerca full-text offline (FTS5), filtri intelligenti, tracker garanzie e protezione anti-duplicati a due livelli (hash file & metadati prima del salvataggio) – più dati di esempio ben segnalati, rimovibili con 1 tocco.",
      "f4.title": "Estratti conto, budget & ricorrenze",
      "f4.text": "Importa estratti bancari e di carte (PDF, CSV, ISO-20022 CAMT.053 e OFX & QFX v1/v2) con anti-doppio conteggio. Saldo mensile, budget, costi fissi, entrate & trasferimenti ricorrenti (es. stipendio, ordini permanenti), analisi & tag.",
      "f5.title": "Multi-valuta & 4 lingue",
      "f5.text": "Scegli liberamente la tua valuta principale tra 10 valute (CHF, EUR, USD, GBP, CAD, AUD, SEK, NOK, DKK, PLN) con tassi indicativi offline personalizzabili – completamente localizzata in DE, FR, IT e EN.",
      "f6.title": "Modalità solo documenti & tutti i formati",
      "f6.text": "Nascondi completamente l'area finanze e budget al primo avvio o in qualsiasi momento. Gestisce PDF (con finestra password integrata nel visualizzatore), XML (fatture elettroniche), JPG, PNG, HEIC/HEIF, CSV, CAMT.053 & OFX/QFX – fluido con streaming in background.",
      "f7.title": "Blocco app & Keystore hardware",
      "f7.text": "Credenziali, token OAuth e hash del PIN risiedono esclusivamente crittografati nel keystore hardware del dispositivo – mai in SQLite né nei backup. Blocco fail-closed, Privacy-Curtain e log silenziati proteggono il tuo dispositivo.",
      "f8.title": "Backup AES-256 & Sync (NAS / Cloud)",
      "f8.text": "Backup completi a scelta crittografati AES-256-GCM con password (.cvbackup, PBKDF2-HMAC-SHA256) oppure come ZIP standard (.zip) – in locale, sul tuo NAS (SMB, WebDAV-TLS, SFTP/FTPES) o Google Drive & OneDrive.",
      "f9.title": "Export d'emergenza aperto & 100 % gratis",
      "f9.text": "Export d'emergenza aperto e ZIP fiscale creati come ZIP standard non crittografati senza vincoli d'app. Tutte le funzioni restano 100 % gratuite, senza pubblicità e senza tracciamento (Tip Jar facoltativo).",
      "mock.alt": "Anteprima dell'app CuraVault",
      "mock.offline": "100 % Offline",
      "mock.search": "Ricerca FTS5: ricevute & PDF …",
      "mock.overview": "Saldo mensile · 10 valute",
      "mock.checked": "100 % locale ✓",
      "mock.sub": "Entrate, uscite & budget · Tassi offline",
      "mock.recent": "Fatture aperte & verifica",
      "mock.item1": "Cassa malati · QR svizzero",
      "mock.meta1": "Aperta · Pagata con 1 tocco",
      "mock.item2": "Verifica · Bolletta energia",
      "mock.meta2": "Confidenza 76 % · Impara in locale",
      "mock.item3": "Garanzia · Laptop Pro",
      "mock.meta3": "Garanzia 24M · Anti-duplicati",
      "mock.tabs.label": "Scegli vista app",
      "mock.tab.overview": "Cockpit",
      "mock.tab.statement": "Finanze",
      "mock.tab.vault": "Cassaforte",
      "mock.st.title": "Finanze & estratti conto",
      "mock.st.verified": "Anti-doppio ✓",
      "mock.st.sub": "PDF, CSV, CAMT.053 & OFX/QFX",
      "mock.st.tx": "Budget & costi fissi",
      "mock.st.m1": "Casa & energia",
      "mock.st.c1": "Costi fissi · 92 % del budget",
      "mock.st.m2": "Alimentari & spesa",
      "mock.st.c2": "262+ fornitori · Categoria auto",
      "mock.st.m3": "Mobilità & trasporti",
      "mock.st.c3": "Multi-valuta · Tassi offline",
      "mock.v.title": "Privacy & Cassaforte",
      "mock.v.bio": "Blocco app ✓",
      "mock.v.count": "AES-256-GCM",
      "mock.v.backup": "Keystore hardware · Zero tracciamento",
      "mock.v.folders": "Backup & archivio",
      "mock.v.f1": "Backup completo (.cvbackup)",
      "mock.v.f1m": "AES-256-GCM · NAS/WebDAV/SFTP",
      "mock.v.f2": "Export d'emergenza aperto",
      "mock.v.f2m": "PDF + CSV/JSON · Senza app",
      "mock.v.f3": "Dati di esempio",
      "mock.v.f3m": "Ben segnalati · 1 tocco per rimuovere",
      "why.kicker": "Perché CuraVault?",
      "storage.kicker": "Archiviazione & Sync",
      "storage.title": "Decidi tu dove risiedono i tuoi dati",
      "storage.lead": "Dalla cassaforte 100 % isolata sullo smartphone ai backup completi .cvbackup crittografati AES-256-GCM fino alla sincronizzazione diretta con NAS via SMB, WebDAV-TLS & SFTP/FTPES – sempre senza server CuraVault.",
      "st1.badge": "Predefinito",
      "st1.title": "100 % Locale & Keystore hardware",
      "st1.text": "Tutti i documenti, i testi OCR, la memoria mittenti e il database SQLite restano in locale nello spazio privato dell'app. Credenziali, token OAuth e hash del PIN risiedono esclusivamente crittografati nel keystore hardware.",
      "st2.badge": ".cvbackup & .zip",
      "st2.title": "Backup AES-256-GCM & export di emergenza aperto",
      "st2.text": "Backup completi a scelta protetti da password con AES-256-GCM (.cvbackup, PBKDF2-HMAC-SHA256) oppure come ZIP standard (.zip) con streaming in background – più export di emergenza & ZIP fiscale volutamente non crittografati.",
      "st3.badge": "SMB · WebDAV-TLS · SFTP/FTPES",
      "st3.title": "NAS personale / Cloud privato (Synology, QNAP, Nextcloud)",
      "st3.text": "Sync diretta all'orario giornaliero scelto e backup sul tuo NAS via SMB, WebDAV-TLS (verifica rigorosa dei certificati; autofirmati solo in rete locale o con opt-in) o SFTP/FTPES (nessun FTP in chiaro).",
      "st4.badge": "Opzionale",
      "st4.title": "Il tuo cloud (Google Drive & OneDrive)",
      "st4.text": "Salva i backup completi crittografati AES-256-GCM opzionali su Google Drive oppure condividi/sincronizza con il tuo account OneDrive – i token OAuth restano nel keystore hardware, senza server intermedi CuraVault.",
      "why.lead": "Progettata per l'area DACH e internazionale: ordine tra documenti e finanze opzionali – senza gestione server e senza cloud esterni.",
      "why1.tag": "Intelligenza locale · 262+ fornitori",
      "why1.title": "Riconoscimento intelligente & verifica – senza tirare a indovinare",
      "why1.text": "QR svizzero, EPC-QR / GiroCode, fatture elettroniche (ZUGFeRD, Factur-X, UBL 2.1 / Peppol, FatturaPA-XML), QR RKSV & pagoPA e OCR locale con ricostruzione visiva delle righe riconoscono oltre 262 fornitori (CH, DE, AT, FR, IT, GB, US incluse fusioni come Credit Suisse → UBS). Le scansioni incerte passano dalla vista verifica – la memoria locale impara ogni correzione.",
      "why1.b1": "Vista verifica trasparente con punteggio di confidenza",
      "why1.b2": "Memoria locale dei mittenti che impara correzioni e IBAN",
      "why1.b3": "100 % sul dispositivo – nessun documento lascia lo smartphone",
      "why2.tag": "Archivio & protezione · Solo documenti",
      "why2.title": "L'alternativa a Paperless per Android – con anti-duplicati",
      "why2.text": "Trova ogni contratto e ricevuta con ricerca full-text FTS5, filtri intelligenti e tracker garanzie – anche in modalità solo documenti. L'anti-duplicati verifica hash e metadati prima del salvataggio; i dati di esempio si rimuovono con 1 tocco.",
      "why2.b1": "PDF (dialogo password integrato), XML (fatture elettroniche), JPG, PNG, HEIC/HEIF, CSV, CAMT.053 & OFX/QFX",
      "why2.b2": "Anti-duplicati (hash file & metadati) & tracker garanzie",
      "why2.b3": "Dati di esempio chiaramente contrassegnati – rimovibili con 1 tocco",
      "why3.tag": "Finanze & privacy",
      "why3.title": "Estratti conto, budget & massima sovranità sui dati",
      "why3.text": "Importa estratti bancari e di carte (PDF, CSV, ISO-20022 CAMT.053 e OFX & QFX v1/v2) per saldi mensili chiari, budget e costi fissi, entrate & trasferimenti ricorrenti in 10 valute. Protetto da keystore hardware, blocco fail-closed, backup AES-256 ed export d'emergenza aperto.",
      "why3.b1": "Saldo mensile, budget & costi fissi, entrate & trasferimenti ricorrenti",
      "why3.b2": "10 valute principali (tassi offline) & 4 lingue (DE/FR/IT/EN)",
      "why3.b3": "100 % gratuita & senza pubblicità (Tip Jar opzionale), zero tracciamento",
      "voting.kicker": "Roadmap & Community",
      "voting.title": "Roadmap & votazione idee",
      "voting.lead": "Scopri cosa è già stato realizzato nella v1.0.8, cosa è pianificato per la v1.1 – e vota con 👍 su GitHub le prossime funzioni.",
      "voting.submit": "Proponi un'idea su GitHub",
      "voting.email": "Proponi via e-mail",
      "voting.hint": "Per votare su GitHub serve un account GitHub gratuito. Senza account puoi inviarci la tua idea via e-mail in qualsiasi momento.",
      "voting.filters": "Filtra per stato",
      "filter.all": "Tutte",
      "filter.open": "Aperte",
      "filter.planned": "Pianificate",
      "filter.in-progress": "In corso",
      "filter.released": "Realizzate",
      "status.open": "Aperta",
      "status.planned": "Pianificata",
      "status.in-progress": "In corso",
      "status.released": "Realizzata",
      "status.closed": "Chiusa",
      "status.planned.v11": "Pianificata (v1.1)",
      "status.released.v108": "Realizzata (v1.0.8)",
      "status.released.v107": "Realizzata (v1.0.7)",
      "roadmap.label.v11": "Roadmap · v1.1",
      "roadmap.label.v108": "Release · v1.0.8",
      "roadmap.label.v107": "Release · v1.0.7",
      "rm.subcat.title": "Sottocategorie (2 livelli)",
      "rm.subcat.body": "Categorie principali con sottocategorie dedicate (2 livelli) per un'organizzazione ancora più precisa di documenti, contratti e finanze – pianificato per v1.1.",
      "rm.v108.title": "Standard UE/IT (QR & fatture elettroniche), OFX/QFX & ricorrenze",
      "rm.v108.body": "EPC-QR / GiroCode (DE/AT/UE), fatture elettroniche integrate e standalone (ZUGFeRD, Factur-X, UBL 2.1 / Peppol, FatturaPA-XML), QR RKSV & pagoPA, estratti US/UK (OFX & QFX v1/v2) e movimenti ricorrenti anche per entrate & trasferimenti (es. stipendio, ordini permanenti).",
      "rm.ocr.title": "Vista verifica, memoria locale mittenti & 262+ fornitori",
      "rm.ocr.body": "OCR sul dispositivo con ricostruzione visiva delle righe, vista verifica con punteggio di confidenza, memoria locale dei mittenti (IBAN incluso) e 262+ fornitori (CH/DE/AT/FR/IT/GB/US inclusa Credit Suisse → UBS).",
      "rm.archive.title": "Anti-duplicati, tracker garanzie & dati di esempio (1 tocco)",
      "rm.archive.body": "Protezione anti-duplicati a due livelli (hash file & metadati prima del salvataggio), ricerca FTS5, filtri intelligenti, tracker garanzie e dati di esempio ben segnalati.",
      "rm.finance.title": "Estratti conto (PDF, CSV, CAMT.053), saldo mensile & budget",
      "rm.finance.body": "Estratti bancari e di carte con anti-doppio conteggio, scheda Finanze in 3 aree (Panoramica, Budget & costi fissi, Analisi), analisi per tag, 10 valute & modalità solo documenti.",
      "rm.security.title": "Backup AES-256 (.cvbackup), Keystore hardware & Sync",
      "rm.security.body": "Backup completi AES-256-GCM opzionali (.cvbackup), export d'emergenza aperto (ZIP), blocco fail-closed, Privacy-Curtain & sync NAS/Cloud (SMB, WebDAV-TLS, SFTP/FTPES, Google Drive, OneDrive).",
      "voting.vote": "Vota (👍)",
      "voting.votes": "voti",
      "voting.comments": "commenti",
      "voting.nopreview": "Nessuna descrizione disponibile.",
      "voting.loading": "Caricamento delle idee da GitHub …",
      "voting.empty.title": "Ancora nessuna idea in questa categoria",
      "voting.empty.text": "Sii la prima persona a proporre un'idea – ogni voto conta.",
      "voting.rate.title": "Limite di richieste GitHub raggiunto",
      "voting.rate.text": "L'API di GitHub consente solo un numero limitato di richieste anonime all'ora. La roadmap è visibile qui sotto e tutte le idee sono su GitHub.",
      "voting.error.title": "Impossibile caricare le idee GitHub",
      "voting.error.text": "La connessione a GitHub sembra non disponibile. La roadmap rimane visibile qui sotto e tutte le idee sono su GitHub.",
      "voting.retry": "Riprova",
      "voting.open_github": "Vedi su GitHub",
      "voting.noscript": "Per l'elenco in tempo reale è necessario JavaScript. Tutte le idee sono disponibili anche su GitHub.",
      "privacy.kicker": "Privacy",
      "privacy.title": "La privacy non è una funzione. È il fondamento.",
      "privacy.lead": "CuraVault è progettata in modo che non possiamo vedere i tuoi dati – nemmeno se volessimo.",
      "p1.title": "Keystore hardware & protezione dell'app",
      "p1.text": "Documenti, memoria mittenti e database SQLite restano in locale nello spazio privato dell'app. Credenziali, token OAuth e hash del PIN risiedono esclusivamente crittografati nel keystore hardware – insieme a blocco fail-closed, Privacy-Curtain e log silenziati.",
      "p2.title": "Nessun server, scelta chiara per i backup",
      "p2.text": "Nessuna registrazione, nessun server CuraVault. Crea backup completi crittografati AES-256-GCM opzionali (.cvbackup, PBKDF2-HMAC-SHA256) oppure ZIP standard (.zip) e un export di emergenza volutamente non crittografato – i file temporanei sono ripuliti subito e all'avvio.",
      "p3.title": "100 % gratuita, senza pubblicità & senza tracciamento",
      "p3.text": "Tutte le funzioni di CuraVault sono e restano 100 % gratuite e prive di pubblicità – senza SDK di analisi, ID pubblicitari né cookie. Chi desidera può sostenere lo sviluppo indipendente con una mancia facoltativa (Tip Jar tramite Google Play Billing).",
      "p4.title": "Intelligenza locale senza invio di dati",
      "p4.text": "OCR sul dispositivo, ricostruzione righe, memoria mittenti e IA locale opzionale (es. Qwen 2.5) operano completamente offline e isolati nella sandbox locale – senza accesso a rete, terminale né strumenti.",
      "faq.title": "Domande frequenti su funzioni, riconoscimento locale, finanze, sicurezza & costi",
      "faq1.q": "Quali valute, lingue, standard e fornitori supporta CuraVault?",
      "faq1.a": "CuraVault supporta 10 valute principali a scelta (CHF, EUR, USD, GBP, CAD, AUD, SEK, NOK, DKK, PLN) con tassi indicativi offline personalizzabili e 4 lingue (DE, FR, IT, EN). Il riconoscimento locale identifica oltre 262 fornitori da CH, DE, AT, FR, IT, GB e US (incluse fusioni come Credit Suisse → UBS) oltre a QR svizzero, EPC-QR / GiroCode (DE/AT/UE), fatture elettroniche integrate e standalone (ZUGFeRD, Factur-X, UBL 2.1 / Peppol & FatturaPA-XML), QR RKSV austriaci, QR pagoPA italiani, ISO-20022 CAMT.053 e OFX/QFX (v1 & v2).",
      "faq2.q": "Come funzionano modalità solo documenti, anti-duplicati, tracker garanzie e dati di esempio?",
      "faq2.a": "In modalità solo documenti (selezionabile al primo avvio o in qualsiasi momento nelle impostazioni) nascondi completamente la sezione finanze e budget. Il tuo archivio offre ricerca full-text FTS5 offline, filtri intelligenti, tracker garanzie e protezione anti-duplicati a due livelli (hash file & metadati prima del salvataggio) per PDF (dialogo password integrato), XML (ZUGFeRD, Factur-X, UBL 2.1 / Peppol, FatturaPA), JPG, PNG, HEIC/HEIF, CSV, CAMT.053 e OFX & QFX. I dati di esempio ben segnalati permettono di provare l'app e si rimuovono con 1 tocco.",
      "faq3.q": "Come funzionano OCR locale, fatture elettroniche, vista verifica e memoria locale dei mittenti?",
      "faq3.a": "QR svizzero, EPC-QR / GiroCode, QR RKSV & pagoPA, fatture elettroniche integrate o standalone (ZUGFeRD, Factur-X, UBL 2.1 / Peppol, FatturaPA-XML) e OCR sul dispositivo con ricostruzione visiva delle righe girano 100 % in locale senza server cloud. Se una scansione è incerta, finisce nella vista verifica con punteggio di confidenza trasparente per toccare, correggere e approvare. La memoria locale dei mittenti impara ogni correzione (IBAN incluso) direttamente sul dispositivo.",
      "faq4.q": "Come funzionano estratti conto (OFX/QFX inclusi), saldo mensile, budget & movimenti ricorrenti?",
      "faq4.a": "Importi estratti bancari e di carte in PDF, CSV, ISO-20022 CAMT.053 nonché OFX & QFX (v1 & v2, ideale anche per banche US/UK) – con anti-doppio conteggio e multi-valuta. La scheda Finanze si divide in 3 aree (Panoramica con saldo mensile, Budget & movimenti ricorrenti per costi fissi, entrate & trasferimenti come stipendio o ordini permanenti, Analisi) con navigazione periodi e filtro/analisi per tag.",
      "faq5.q": "Come funzionano i backup AES-256 (.cvbackup / .zip) e l'export d'emergenza aperto?",
      "faq5.a": "Per i backup completi scegli liberamente tra un archivio protetto da password e crittografato AES-256-GCM (.cvbackup con PBKDF2-HMAC-SHA256) oppure un file ZIP standard non crittografato (.zip), gestito in streaming in background anche per grandi archivi. L'export d'emergenza aperto (come lo ZIP fiscale) è volutamente uno ZIP standard non crittografato per un accesso duraturo senza app. I file temporanei vengono eliminati subito dopo l'esportazione e all'avvio.",
      "faq6.q": "Come funziona la sync con NAS (SMB, WebDAV-TLS, SFTP/FTPES) e cloud personale?",
      "faq6.a": "CuraVault si collega direttamente – senza server CuraVault – al tuo NAS (Synology, QNAP, Nextcloud) tramite SMB, WebDAV-TLS (verifica rigorosa dei certificati per server pubblici; autofirmati solo in rete locale o con opt-in esplicito), SFTP/FTPES (nessun FTP in chiaro) e al tuo account Google Drive o OneDrive.",
      "faq7.q": "Come protegge CuraVault le mie credenziali, i token e l'app stessa?",
      "faq7.a": "Credenziali (password NAS, WebDAV, SFTP e FTPES), token OAuth e l'hash del PIN di blocco risiedono esclusivamente crittografati nel keystore hardware del dispositivo e non vengono mai esportati in SQLite né nei backup. Inoltre blocco fail-closed (biometria/PIN), Privacy-Curtain scuro automatico e log silenziati proteggono i tuoi dati sul dispositivo.",
      "faq8.q": "L'IA locale opzionale (es. Qwen 2.5) può trasmettere dati all'esterno?",
      "faq8.a": "No. Il modello linguistico opzionale sul dispositivo non è un agente IA e non possiede accesso alla rete, al terminale né a strumenti esterni. Dopo il download unico e facoltativo del modello, l'elaborazione avviene interamente isolata nella sandbox locale senza connessioni in uscita.",
      "faq9.q": "CuraVault è davvero completamente gratuita – e come funziona il Tip Jar?",
      "faq9.a": "Sì. Tutte le funzioni di CuraVault sono e restano 100 % gratuite, senza pubblicità e senza tracciamento – senza abbonamenti né paywall. Se vuoi, puoi sostenere lo sviluppo indipendente in modo facoltativo con una mancia volontaria (Tip Jar tramite Google Play Billing). I pagamenti sono gestiti esclusivamente da Google Play Billing; CuraVault non riceve alcun dato di pagamento.",
      "privacy.link": "Leggi l'informativa sulla privacy completa",
      "footer.title": "Contatto",
      "footer.text": "Domande, feedback o idee? Scrivici – rispondiamo personalmente.",
      "footer.location": "Sviluppata con cura in Svizzera 🇨🇭",
      "footer.nav": "Navigazione",
      "footer.legal": "Note legali",
      "footer.privacy": "Informativa sulla privacy",
      "footer.terms": "Termini d'uso & Colophon",
      "footer.play": "Google Play Store",
      "footer.github": "Repository GitHub",
      "footer.nocookies": "Questo sito non utilizza cookie né tracciamento.",
      "footer.rights": "Tutti i diritti riservati.",
      "legal.back": "Torna alla home",
      "nf.title": "Pagina non trovata",
      "nf.text": "Questa pagina non esiste o è stata spostata. I tuoi dati sono comunque al sicuro – sono sul tuo dispositivo.",
      "nf.back": "Torna alla home"
    },

    en: {
      "meta.title": "CuraVault – Your private document & finance vault, 100% offline",
      "meta.description": "CuraVault (v1.0.8) on Google Play: your private document, contract & finance vault – 100% offline. Swiss-QR, EPC-QR/GiroCode, e-invoices (ZUGFeRD, Factur-X, UBL 2.1/Peppol, FatturaPA), RKSV & pagoPA, on-device OCR (262+ providers), PDF/CSV/CAMT.053/OFX/QFX & AES-256 backups.",
      "a11y.skip": "Skip to content",
      "a11y.menu": "Open menu",
      "a11y.lang": "Choose language",
      "nav.screenshots": "Screenshots",
      "nav.features": "Features",
      "nav.storage": "Storage & Sync",
      "nav.voting": "Roadmap & Voting",
      "nav.privacy": "Privacy",
      "nav.contact": "Contact",
      "hero.eyebrow": "v1.0.8 · Now on Google Play · Offline-First",
      "hero.title": "Your private document & finance vault – <span class=\"accent\">100% offline.</span>",
      "hero.lead": "Scan receipts with Swiss-QR, EPC-QR/GiroCode, e-invoices (ZUGFeRD, Factur-X, UBL/Peppol, FatturaPA), RKSV/pagoPA & on-device OCR (262+ providers), import bank statements (PDF, CSV, CAMT.053, OFX/QFX) and manage budgets plus recurring fixed costs, income & transfers – or run in Documents-Only mode. 100% local, with AES-256 backups and zero tracking.",
      "badge.ocr": "Swiss-QR, EPC-QR, E-Invoices & OCR",
      "badge.aes": "AES-256 Backups & App Lock",
      "badge.currency": "10 currencies · DE/FR/IT/EN",
      "badge.privacy": "100% Local · Zero Tracking",
      "cta.play": "Get it on Google Play",
      "cta.screenshots": "View screenshots",
      "shots.kicker": "App Tour · v1.0.8",
      "shots.title": "See CuraVault in action",
      "shots.lead": "All 7 core screens in v1.0.8 – from the Cockpit, QR & e-invoice scan, Archive & Finance views to Budgets, Privacy settings and Smart Review. Tap any screen to enlarge.",
      "shots.hint": "Swipe or use arrows · Tap for fullscreen",
      "shots.prev": "Previous screenshot",
      "shots.next": "Next screenshot",
      "shots.close": "Close",
      "shots.region": "App screenshots",
      "shots.dots": "Select screenshot",
      "shot1.title": "Cockpit & Overview",
      "shot1.desc": "Spending, open invoices, reviews and recent documents at a glance – 100% local.",
      "shot1.alt": "CuraVault Cockpit: spending, open invoices, reviews and recent documents 100% locally",
      "shot2.title": "Scan, Viewer & QR Standards",
      "shot2.desc": "Swiss-QR, EPC-QR/GiroCode, e-invoices (ZUGFeRD, Factur-X, UBL/Peppol, FatturaPA), RKSV/pagoPA & on-device OCR.",
      "shot2.alt": "CuraVault Scan & Viewer: Swiss-QR, EPC-QR/GiroCode, e-invoices, RKSV/pagoPA and on-device OCR extracting amount, date and sender",
      "shot3.title": "Archive & Full-Text Search",
      "shot3.desc": "Offline full-text search (FTS5), smart filters, warranty tracker & one-tap removable sample data.",
      "shot3.alt": "CuraVault Archive: offline full-text search (FTS5), smart filters, warranty tracker and sample data",
      "shot4.title": "Finance & Bank Statements",
      "shot4.desc": "Bank & card statements (PDF, CSV, CAMT.053, OFX/QFX), monthly balance, multi-currency & spending by category.",
      "shot4.alt": "CuraVault Finance overview: bank statements (PDF, CSV, CAMT.053, OFX/QFX), monthly balance and category chart",
      "shot5.title": "Budgets & Fixed Costs",
      "shot5.desc": "Monthly budgets, recurring fixed costs, income & transfers (e.g. salary, standing orders) and savings goals.",
      "shot5.alt": "CuraVault Budgets & Fixed Costs: monthly budgets, recurring fixed costs, income and transfers, savings goals and cashflow",
      "shot6.title": "Privacy & Backups",
      "shot6.desc": "AES-256 encrypted backups (NAS/WebDAV/SFTP/Cloud), open emergency export (ZIP), app lock & zero tracking.",
      "shot6.alt": "CuraVault Settings: AES-256 encrypted backups, NAS/cloud sync and open emergency export",
      "shot7.title": "Triage & Smart Review",
      "shot7.desc": "On-device OCR with confidence score and local sender memory – tap to adjust, swipe to approve.",
      "shot7.alt": "CuraVault Triage view: on-device OCR with confidence score to review, edit and approve",
      "features.kicker": "Features · v1.0.8",
      "features.title": "Everything you need. Nothing that spies on you.",
      "features.lead": "Use CuraVault in Documents-Only mode purely as a private document, contract and receipt vault – or turn on full finance & budget tracking whenever you want. 100% local.",
      "f1.title": "QR, E-Invoice Standards & OCR",
      "f1.text": "Swiss-QR, EPC-QR / GiroCode (DE/AT/EU), embedded & standalone e-invoices (ZUGFeRD, Factur-X, UBL 2.1 / Peppol, FatturaPA-XML), Austrian RKSV & Italian pagoPA QRs plus on-device OCR (262+ providers) – 100% local.",
      "f2.title": "Local Sender Memory & Smart Review",
      "f2.text": "The Triage review view transparently flags uncertain scans with a confidence score so you can tap, adjust and approve. Local sender memory learns your corrections including IBAN right on your device.",
      "f3.title": "Archive, FTS5 Search & Duplicate Guard",
      "f3.text": "Offline full-text search (FTS5), smart filters, warranty tracker and two-stage duplicate protection (file hash & metadata check before saving) – plus clearly labeled sample data removable with 1 tap.",
      "f4.title": "Bank Statements, Budgets & Recurring",
      "f4.text": "Import bank & credit card statements (PDF, CSV, ISO-20022 CAMT.053 plus OFX & QFX v1/v2) with double-count protection. Monthly balance, budgets, recurring fixed costs, income & transfers (e.g. salary, standing orders), analytics & tags.",
      "f5.title": "Multi-Currency & 4 Languages",
      "f5.text": "Freely pick your primary currency from 10 currencies (CHF, EUR, USD, GBP, CAD, AUD, SEK, NOK, DKK, PLN) with customizable offline reference rates – fully localized in DE, FR, IT and EN.",
      "f6.title": "Documents-Only Mode & All Formats",
      "f6.text": "Hide the finance & budget section completely on first launch or anytime with one toggle. Handles PDF (with in-viewer password prompt), XML (e-invoices), JPG, PNG, HEIC/HEIF, CSV, CAMT.053 & OFX/QFX – smooth via background-isolate streaming.",
      "f7.title": "App Lock & Hardware Keystore",
      "f7.text": "Credentials, OAuth tokens and your app-lock PIN hash live exclusively encrypted in the device hardware keystore – never in SQLite or backups. Protected further by fail-closed app lock, privacy curtain and silenced release logs.",
      "f8.title": "AES-256 Backups & Sync (NAS / Cloud)",
      "f8.text": "Full backups optionally password-protected with AES-256-GCM (.cvbackup, PBKDF2-HMAC-SHA256) or as standard ZIP (.zip) – locally, to your own NAS (SMB, WebDAV-TLS, SFTP/FTPES) or Google Drive & OneDrive.",
      "f9.title": "Open Emergency Export & 100% Free",
      "f9.text": "Open emergency export and tax ZIP are created as unencrypted standard ZIP archives with zero app lock-in. All features stay 100% free, ad-free and without tracking (optional voluntary Tip Jar).",
      "mock.alt": "CuraVault app preview",
      "mock.offline": "100% Offline",
      "mock.search": "FTS5 full-text: receipts & PDFs …",
      "mock.overview": "Monthly balance · 10 currencies",
      "mock.checked": "100% local ✓",
      "mock.sub": "Income, spending & budgets · Offline rates",
      "mock.recent": "Open invoices & review",
      "mock.item1": "Health insurance · Swiss-QR",
      "mock.meta1": "Open · Mark paid in 1 tap",
      "mock.item2": "Triage · Electricity Bill",
      "mock.meta2": "Confidence 76% · Learns locally",
      "mock.item3": "Warranty · Laptop Pro",
      "mock.meta3": "24M warranty · Duplicate guard",
      "mock.tabs.label": "Choose app view",
      "mock.tab.overview": "Cockpit",
      "mock.tab.statement": "Finance",
      "mock.tab.vault": "Vault",
      "mock.st.title": "Finance & Bank Statements",
      "mock.st.verified": "No double-count ✓",
      "mock.st.sub": "PDF, CSV, CAMT.053 & OFX/QFX",
      "mock.st.tx": "Budgets & fixed costs",
      "mock.st.m1": "Housing & energy",
      "mock.st.c1": "Fixed costs · 92% of budget",
      "mock.st.m2": "Groceries & daily",
      "mock.st.c2": "262+ providers · Auto-category",
      "mock.st.m3": "Mobility & transit",
      "mock.st.c3": "Multi-currency · Offline rates",
      "mock.v.title": "Privacy & Vault",
      "mock.v.bio": "App lock ✓",
      "mock.v.count": "AES-256-GCM",
      "mock.v.backup": "Hardware keystore · Zero tracking",
      "mock.v.folders": "Backups & archive",
      "mock.v.f1": "Full backup (.cvbackup)",
      "mock.v.f1m": "AES-256-GCM · NAS/WebDAV/SFTP",
      "mock.v.f2": "Open emergency export",
      "mock.v.f2m": "PDFs + CSV/JSON · No app lock-in",
      "mock.v.f3": "Try sample data",
      "mock.v.f3m": "Clearly marked · Remove in 1 tap",
      "why.kicker": "Why CuraVault?",
      "storage.kicker": "Storage & Sync",
      "storage.title": "You decide where your data lives",
      "storage.lead": "From a 100% isolated phone vault and AES-256-GCM encrypted .cvbackup full backups to direct NAS sync via SMB, WebDAV-TLS & SFTP/FTPES – always without CuraVault servers.",
      "st1.badge": "Default",
      "st1.title": "100% Local & Hardware Keystore",
      "st1.text": "All documents, OCR text, your sender memory and the SQLite database stay locally inside private app storage. Credentials, OAuth tokens and your PIN hash live exclusively encrypted in the device hardware keystore.",
      "st2.badge": ".cvbackup & .zip",
      "st2.title": "AES-256-GCM Full Backup & Open Emergency Export",
      "st2.text": "Full backups optionally password-protected with AES-256-GCM (.cvbackup, PBKDF2-HMAC-SHA256) or as standard ZIP (.zip) via background-isolate streaming – plus intentionally unencrypted emergency & tax ZIP exports with no app lock-in.",
      "st3.badge": "SMB · WebDAV-TLS · SFTP/FTPES",
      "st3.title": "Own NAS / Private Cloud (Synology, QNAP, Nextcloud)",
      "st3.text": "Direct sync at your chosen daily schedule and full backups to your NAS via SMB, WebDAV-TLS (strict cert validation; self-signed only on local networks or via opt-in) or SFTP/FTPES (no plaintext FTP).",
      "st4.badge": "Optional",
      "st4.title": "Your Own Cloud (Google Drive & OneDrive)",
      "st4.text": "Save optional AES-256-GCM encrypted full backups directly to Google Drive or share/sync with your own OneDrive account – OAuth tokens stay protected in the hardware keystore, with no CuraVault relay servers.",
      "why.lead": "Built for DACH and international users who want tidy documents and optional finances – without server maintenance and without third-party clouds.",
      "why1.tag": "Local Intelligence · 262+ Providers",
      "why1.title": "Smart recognition & review – instead of guesswork",
      "why1.text": "Swiss-QR, EPC-QR / GiroCode, e-invoices (ZUGFeRD, Factur-X, UBL 2.1 / Peppol, FatturaPA-XML), RKSV & pagoPA QRs and on-device OCR with visual line reconstruction recognize over 262 providers across CH, DE, AT, FR, IT, GB and US (including mergers like Credit Suisse → UBS). Uncertain scans go to Smart Review – and your local sender memory learns every correction.",
      "why1.b1": "Triage review view with transparent confidence score",
      "why1.b2": "Local sender memory learns corrections including IBAN",
      "why1.b3": "100% on-device – no receipt ever leaves your phone",
      "why2.tag": "Archive & Guard · Documents-Only",
      "why2.title": "The Paperless alternative for Android – with duplicate guard",
      "why2.text": "Find any contract or receipt via FTS5 full-text search, smart filters and warranty tracker – optionally in Documents-Only mode. Duplicate protection checks file hash & metadata before saving, and clearly labeled sample data lets you test drive and clear in 1 tap.",
      "why2.b1": "PDF (in-viewer password prompt), XML (e-invoices), JPG, PNG, HEIC/HEIF, CSV, CAMT.053 & OFX/QFX",
      "why2.b2": "Duplicate protection (file hash & metadata) & warranty tracker",
      "why2.b3": "Clearly labeled sample data – removable anytime in 1 tap",
      "why3.tag": "Finance & Privacy",
      "why3.title": "Bank statements, budgets & full data sovereignty",
      "why3.text": "Import bank & credit card statements (PDF, CSV, ISO-20022 CAMT.053 plus OFX & QFX v1/v2) for clear monthly balances, budgets and recurring fixed costs, income & transfers across 10 currencies. Protected by hardware keystore, fail-closed app lock, AES-256 backups and open emergency export.",
      "why3.b1": "Monthly balance, budgets & recurring fixed costs, income & transfers",
      "why3.b2": "10 primary currencies (offline reference rates) & 4 languages (DE/FR/IT/EN)",
      "why3.b3": "100% free & ad-free (optional Tip Jar), zero tracking",
      "voting.kicker": "Roadmap & Community",
      "voting.title": "Roadmap & live feature voting",
      "voting.lead": "See what is already shipped in v1.0.8, what is planned for v1.1 – and vote with 👍 on GitHub for upcoming features.",
      "voting.submit": "Submit idea on GitHub",
      "voting.email": "Suggest by email",
      "voting.hint": "Voting on GitHub requires a free GitHub account. Without an account, you can always send us your idea by email.",
      "voting.filters": "Filter by status",
      "filter.all": "All",
      "filter.open": "Open",
      "filter.planned": "Planned",
      "filter.in-progress": "In progress",
      "filter.released": "Released",
      "status.open": "Open",
      "status.planned": "Planned",
      "status.in-progress": "In progress",
      "status.released": "Released",
      "status.closed": "Closed",
      "status.planned.v11": "Planned (v1.1)",
      "status.released.v108": "Released (v1.0.8)",
      "status.released.v107": "Released (v1.0.7)",
      "roadmap.label.v11": "Roadmap · v1.1",
      "roadmap.label.v108": "Release · v1.0.8",
      "roadmap.label.v107": "Release · v1.0.7",
      "rm.subcat.title": "Subcategories (2 levels)",
      "rm.subcat.body": "Custom top-level categories with nested subcategories (2 levels) for even finer document, contract and finance organization – planned for v1.1.",
      "rm.v108.title": "EU/IT invoice & QR standards, OFX/QFX & recurring income/transfers",
      "rm.v108.body": "EPC-QR / GiroCode (DE/AT/EU), embedded & standalone e-invoices (ZUGFeRD, Factur-X, UBL 2.1 / Peppol, FatturaPA-XML), Austrian RKSV & Italian pagoPA QRs, US/UK bank statements (OFX & QFX v1/v2), and recurring transactions including income & transfers (e.g. salary, standing orders).",
      "rm.ocr.title": "Smart Review, local sender memory & 262+ providers",
      "rm.ocr.body": "On-device OCR with visual line reconstruction, Triage review view with confidence score, local sender memory including IBAN and 262+ providers (CH/DE/AT/FR/IT/GB/US including Credit Suisse → UBS).",
      "rm.archive.title": "Duplicate guard, warranty tracker & 1-tap sample data",
      "rm.archive.body": "Two-stage duplicate protection (file hash & metadata check before saving), FTS5 full-text search, smart filters, warranty tracker and clearly labeled sample data removable with 1 tap.",
      "rm.finance.title": "Bank statements (PDF, CSV, CAMT.053), monthly balance & budgets",
      "rm.finance.body": "Bank & credit card statements with double-count protection, 3-section Finance tab (Overview, Budgets & Fixed, Analysis), tag breakdown, 10 primary currencies & Documents-Only mode.",
      "rm.security.title": "AES-256 backups (.cvbackup), hardware keystore & sync",
      "rm.security.body": "Optional password-protected AES-256-GCM full backups (.cvbackup), open emergency export (ZIP), fail-closed app lock, privacy curtain & NAS/Cloud sync (SMB, WebDAV-TLS, SFTP/FTPES, Google Drive, OneDrive).",
      "voting.vote": "Vote (👍)",
      "voting.votes": "votes",
      "voting.comments": "comments",
      "voting.nopreview": "No description provided.",
      "voting.loading": "Loading requests from GitHub …",
      "voting.empty.title": "No requests in this category yet",
      "voting.empty.text": "Be the first to submit an idea – every vote counts.",
      "voting.rate.title": "GitHub rate limit reached",
      "voting.rate.text": "The GitHub API only allows a limited number of anonymous requests per hour. You can still browse the roadmap below or view all requests directly on GitHub.",
      "voting.error.title": "GitHub requests could not be loaded",
      "voting.error.text": "GitHub may be unreachable right now. You can still browse the roadmap below or view all requests directly on GitHub.",
      "voting.retry": "Try again",
      "voting.open_github": "View on GitHub",
      "voting.noscript": "JavaScript is required for the live list. All requests are also available directly on GitHub.",
      "privacy.kicker": "Privacy",
      "privacy.title": "Privacy isn't a feature. It's the foundation.",
      "privacy.lead": "CuraVault is built so that we can't see your data – even if we wanted to.",
      "p1.title": "Hardware keystore & app protection",
      "p1.text": "Documents, sender memory and SQLite stay locally inside private app storage. Credentials, OAuth tokens and your PIN hash live exclusively encrypted in the device hardware keystore – alongside fail-closed app lock, privacy curtain and silenced release logs.",
      "p2.title": "No servers, clear backup choice",
      "p2.text": "No sign-up, no CuraVault servers. Create full backups optionally encrypted with AES-256-GCM (.cvbackup, PBKDF2-HMAC-SHA256) or as standard ZIP (.zip), plus an intentionally unencrypted emergency export – temporary files are cleaned up immediately and on startup.",
      "p3.title": "100% free, ad-free & no tracking",
      "p3.text": "All CuraVault features are and remain 100% free and ad-free – with no analytics SDKs, advertising IDs or cookies. If you like, you can optionally support independent development with a voluntary tip (Tip Jar via Google Play Billing).",
      "p4.title": "Local intelligence that never calls home",
      "p4.text": "On-device OCR, visual line reconstruction, sender memory and the optional local AI (e.g. Qwen 2.5) run completely offline and isolated inside the local app sandbox – with no network, terminal or tool access.",
      "faq.title": "FAQ: Features, local recognition, finances, security & pricing",
      "faq1.q": "Which currencies, languages, standards and providers does CuraVault support?",
      "faq1.a": "CuraVault supports 10 freely selectable primary currencies (CHF, EUR, USD, GBP, CAD, AUD, SEK, NOK, DKK, PLN) with customizable offline reference rates as well as 4 languages (DE, FR, IT, EN). Local recognition covers over 262 providers across CH, DE, AT, FR, IT, GB and US (including mergers like Credit Suisse → UBS) plus Swiss-QR, EPC-QR / GiroCode (DE/AT/EU), embedded & standalone e-invoices (ZUGFeRD, Factur-X, UBL 2.1 / Peppol & FatturaPA-XML), Austrian RKSV receipt QRs, Italian pagoPA QRs, ISO-20022 CAMT.053 and OFX/QFX (v1 & v2).",
      "faq2.q": "How do Documents-Only Mode, duplicate protection, warranty tracker and sample data work?",
      "faq2.a": "In Documents-Only Mode (selectable on first launch or anytime in settings), you hide the finance and budget section completely. Your archive offers offline FTS5 full-text search, smart filters, warranty tracker and two-stage duplicate protection (file hash & metadata check before saving) for PDF (including in-viewer password prompt), XML (ZUGFeRD, Factur-X, UBL 2.1 / Peppol, FatturaPA), JPG, PNG, HEIC/HEIF, CSV, CAMT.053 and OFX & QFX. Clearly labeled sample data is included for trying out the app and can be removed anytime with 1 tap.",
      "faq3.q": "How do on-device OCR, e-invoices, Smart Review and local sender memory work?",
      "faq3.a": "Swiss-QR, EPC-QR / GiroCode, RKSV & pagoPA QRs, embedded & standalone e-invoices (ZUGFeRD, Factur-X, UBL 2.1 / Peppol, FatturaPA-XML) and on-device OCR with visual line reconstruction run 100% locally on your device without any cloud servers. Whenever a scan is uncertain, it lands in the Triage review view with a transparent confidence score so you can tap, adjust and approve. Your local sender memory learns every correction including IBAN right on the device so future receipts match even more accurately.",
      "faq4.q": "How do bank statements (incl. OFX/QFX), monthly balance, budgets & recurring transactions work?",
      "faq4.a": "You import bank and credit card statements as PDF, CSV, ISO-20022 CAMT.053 as well as OFX & QFX (v1 & v2, ideal for US/UK banks too) – with double-count protection and multi-currency support. The clean Finance tab is organized into 3 sections (Overview with monthly balance, Budgets & recurring transactions for fixed costs, income & transfers like salary or standing orders, Analysis) with period navigation plus tag filter and tag breakdown.",
      "faq5.q": "How do AES-256 backups (.cvbackup / .zip) and the open emergency export work?",
      "faq5.a": "For full backups, you choose freely between a password-protected, AES-256-GCM encrypted archive (.cvbackup using PBKDF2-HMAC-SHA256) or an unencrypted standard ZIP file (.zip) – streamed in a background isolate even for large archives. The open emergency export (and tax ZIP) is intentionally an unencrypted standard ZIP for long-term access without the app. Temporary export files are automatically deleted immediately after export and on app startup.",
      "faq6.q": "How does syncing with NAS (SMB, WebDAV-TLS, SFTP/FTPES) and my own cloud work?",
      "faq6.a": "CuraVault connects directly – with no CuraVault servers – to your own NAS (e.g. Synology, QNAP, Nextcloud) via SMB, WebDAV-TLS (strict certificate validation for public servers; self-signed certificates only on local networks or via explicit opt-in), SFTP/FTPES (no plaintext FTP) as well as to your own Google Drive or OneDrive account.",
      "faq7.q": "How does CuraVault protect my credentials, tokens and the app itself?",
      "faq7.a": "Credentials (NAS, WebDAV, SFTP and FTPES passwords), OAuth tokens and the app-lock PIN hash are stored exclusively encrypted in the device hardware keystore and are never exported into SQLite or backups. On-device privacy is further protected by the fail-closed app lock (biometrics/PIN), the automatic dark privacy curtain in the app switcher and silenced release logs.",
      "faq8.q": "Can the optional local AI (e.g. Qwen 2.5) call home?",
      "faq8.a": "No. The optional on-device small language model is not an AI agent and has no network, terminal or tool access. After the optional one-time model download, text processing runs completely isolated inside the local app sandbox with zero outgoing connections.",
      "faq9.q": "Is CuraVault really completely free – and how does the Tip Jar work?",
      "faq9.a": "Yes. All features of CuraVault are and remain 100% free, ad-free and without tracking – with no subscription or paywall. If you want, you can optionally support independent development with a voluntary tip (Tip Jar via Google Play Billing). Payments are handled exclusively by Google Play Billing; CuraVault never receives any payment data.",
      "privacy.link": "Read the full privacy policy",
      "footer.title": "Contact",
      "footer.text": "Questions, feedback or ideas? Write to us – we reply personally.",
      "footer.location": "Carefully developed in Switzerland 🇨🇭",
      "footer.nav": "Navigation",
      "footer.legal": "Legal",
      "footer.privacy": "Privacy policy",
      "footer.terms": "Terms of Use & Legal Notice",
      "footer.play": "Google Play Store",
      "footer.github": "GitHub repository",
      "footer.nocookies": "This website uses no cookies and no tracking.",
      "footer.rights": "All rights reserved.",
      "legal.back": "Back to home",
      "nf.title": "Page not found",
      "nf.text": "This page doesn't exist or has been moved. Your data is safe anyway – it's on your device.",
      "nf.back": "Back to home"
    }
  };

  /* ------------------------------------------------------------------------
     Language handling
     ------------------------------------------------------------------------ */
  var currentLang = DEFAULT_LANG;
  var lightboxIndex = -1;

  function safeStorage(type) {
    try {
      var s = window[type];
      var k = "__cv_test__";
      s.setItem(k, k);
      s.removeItem(k);
      return s;
    } catch (e) {
      return null;
    }
  }
  var local = safeStorage("localStorage");
  var session = safeStorage("sessionStorage");

  function detectLang() {
    // 1) explicit ?lang= parameter (useful for store links)
    var m = /[?&]lang=([a-z]{2})/i.exec(window.location.search);
    if (m && LANGS.indexOf(m[1].toLowerCase()) !== -1) return m[1].toLowerCase();
    // 2) saved choice
    var saved = local && local.getItem(STORAGE_KEY);
    if (saved && LANGS.indexOf(saved) !== -1) return saved;
    // 3) browser languages
    var list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""];
    for (var i = 0; i < list.length; i++) {
      var code = String(list[i] || "").slice(0, 2).toLowerCase();
      if (LANGS.indexOf(code) !== -1) return code;
    }
    return DEFAULT_LANG;
  }

  function t(key) {
    var dict = I18N[currentLang] || I18N[DEFAULT_LANG];
    return dict[key] != null ? dict[key] : (I18N[DEFAULT_LANG][key] != null ? I18N[DEFAULT_LANG][key] : key);
  }

  function shotFolder(lang) {
    return lang === "de" ? "de" : "en";
  }

  function updateGalleryImages() {
    var folder = shotFolder(currentLang);
    var imgs = document.querySelectorAll("img[data-shot-file]");
    for (var i = 0; i < imgs.length; i++) {
      var file = imgs[i].getAttribute("data-shot-file");
      var expected = "assets/screenshots/" + folder + "/" + file;
      if (imgs[i].getAttribute("src") !== expected) {
        imgs[i].setAttribute("src", expected);
      }
    }
    if (lightboxIndex >= 0) renderLightbox(lightboxIndex);
  }

  function applyLang(lang, persist) {
    if (LANGS.indexOf(lang) === -1) lang = DEFAULT_LANG;
    currentLang = lang;
    document.documentElement.lang = lang;
    if (persist && local) local.setItem(STORAGE_KEY, lang);

    var nodes = document.querySelectorAll("[data-i18n]");
    for (var i = 0; i < nodes.length; i++) nodes[i].textContent = t(nodes[i].getAttribute("data-i18n"));

    // Trusted, static markup from the dictionary above only.
    var htmlNodes = document.querySelectorAll("[data-i18n-html]");
    for (var j = 0; j < htmlNodes.length; j++) htmlNodes[j].innerHTML = t(htmlNodes[j].getAttribute("data-i18n-html"));

    var attrNodes = document.querySelectorAll("[data-i18n-attr]");
    for (var k = 0; k < attrNodes.length; k++) {
      var pairs = attrNodes[k].getAttribute("data-i18n-attr").split(";");
      for (var p = 0; p < pairs.length; p++) {
        var kv = pairs[p].split(":");
        if (kv.length === 2) attrNodes[k].setAttribute(kv[0].trim(), t(kv[1].trim()));
      }
    }

    // Language-specific content blocks (privacy.html, terms.html)
    var blocks = document.querySelectorAll("[data-lang-block]");
    for (var b = 0; b < blocks.length; b++) {
      blocks[b].classList.toggle("active", blocks[b].getAttribute("data-lang-block") === lang);
    }

    // Page title / description (per page key via <body data-page>)
    var page = document.body.getAttribute("data-page") || "home";
    var titleKey = page === "home" ? "meta.title" : null;
    if (page === "privacy" || page === "terms") {
      var activeBlock = document.querySelector("[data-lang-block].active");
      if (activeBlock && activeBlock.getAttribute("data-title")) document.title = activeBlock.getAttribute("data-title");
    } else if (page === "404") {
      document.title = t("nf.title") + " – CuraVault";
    } else if (titleKey) {
      document.title = t(titleKey);
      var desc = document.querySelector('meta[name="description"]');
      if (desc) desc.setAttribute("content", t("meta.description"));
    }

    var buttons = document.querySelectorAll(".lang-switch button[data-lang]");
    for (var n = 0; n < buttons.length; n++) {
      buttons[n].setAttribute("aria-pressed", buttons[n].getAttribute("data-lang") === lang ? "true" : "false");
    }

    updateGalleryImages();
    if (votingState.loaded) renderVoting();
  }

  function initLangSwitch() {
    var switches = document.querySelectorAll(".lang-switch");
    for (var i = 0; i < switches.length; i++) {
      switches[i].addEventListener("click", function (e) {
        var btn = e.target.closest("button[data-lang]");
        if (!btn) return;
        applyLang(btn.getAttribute("data-lang"), true);
      });
    }
  }

  /* ------------------------------------------------------------------------
     Mobile navigation
     ------------------------------------------------------------------------ */
  function initNav() {
    var toggle = document.querySelector(".nav-toggle");
    var links = document.getElementById("nav-links");
    if (!toggle || !links) return;
    function setOpen(open) {
      links.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    }
    toggle.addEventListener("click", function () {
      setOpen(!links.classList.contains("open"));
    });
    links.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setOpen(false);
    });
  }

  /* ------------------------------------------------------------------------
     Screenshot Gallery & Lightbox
     ------------------------------------------------------------------------ */
  function renderLightbox(index) {
    var box = document.getElementById("lightbox");
    var img = document.getElementById("lightbox-img");
    var title = document.getElementById("lightbox-title");
    var desc = document.getElementById("lightbox-desc");
    if (!box || !img || !title || !desc) return;
    var safeIdx = ((index % SHOTS.length) + SHOTS.length) % SHOTS.length;
    lightboxIndex = safeIdx;
    var shot = SHOTS[safeIdx];
    img.src = "assets/screenshots/" + shotFolder(currentLang) + "/" + shot.file;
    img.alt = t(shot.altKey);
    title.textContent = "0" + (safeIdx + 1) + " / 0" + SHOTS.length + " · " + t(shot.titleKey);
    desc.textContent = t(shot.descKey);
  }

  function initGallery() {
    var track = document.getElementById("gallery-track");
    var prev = document.getElementById("gallery-prev");
    var next = document.getElementById("gallery-next");
    var dotsWrap = document.getElementById("gallery-dots");
    var box = document.getElementById("lightbox");
    var lbClose = document.getElementById("lightbox-close");
    var lbPrev = document.getElementById("lightbox-prev");
    var lbNext = document.getElementById("lightbox-next");
    if (!track) return;

    var cards = track.querySelectorAll(".shot-card");
    var dots = dotsWrap ? dotsWrap.querySelectorAll("button[data-shot-dot]") : [];
    var lastTrigger = null;

    function setActiveDot(idx) {
      for (var i = 0; i < dots.length; i++) {
        dots[i].setAttribute("aria-current", i === idx ? "true" : "false");
      }
    }

    function scrollToCard(idx) {
      var safeIdx = Math.max(0, Math.min(cards.length - 1, idx));
      var card = cards[safeIdx];
      if (!card) return;
      track.scrollTo({ left: card.offsetLeft - track.offsetLeft, behavior: "smooth" });
      setActiveDot(safeIdx);
    }

    function cardStep() {
      if (!cards.length) return 280;
      return cards[0].offsetWidth + 18;
    }

    if (prev) {
      prev.addEventListener("click", function () {
        track.scrollBy({ left: -cardStep(), behavior: "smooth" });
      });
    }
    if (next) {
      next.addEventListener("click", function () {
        track.scrollBy({ left: cardStep(), behavior: "smooth" });
      });
    }

    var scrollTimer = null;
    track.addEventListener("scroll", function () {
      if (scrollTimer) window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(function () {
        var step = cardStep();
        if (!step) return;
        var idx = Math.max(0, Math.min(cards.length - 1, Math.round(track.scrollLeft / step)));
        setActiveDot(idx);
      }, 80);
    }, { passive: true });

    if (dotsWrap) {
      dotsWrap.addEventListener("click", function (e) {
        var btn = e.target.closest("button[data-shot-dot]");
        if (!btn) return;
        scrollToCard(Number(btn.getAttribute("data-shot-dot")) || 0);
      });
    }

    function openLightbox(idx, trigger) {
      if (!box) return;
      lastTrigger = trigger || null;
      renderLightbox(idx);
      box.removeAttribute("hidden");
      if (lbClose) lbClose.focus();
    }

    function closeLightbox() {
      if (!box || box.hasAttribute("hidden")) return;
      box.setAttribute("hidden", "");
      lightboxIndex = -1;
      if (lastTrigger && typeof lastTrigger.focus === "function") lastTrigger.focus();
    }

    track.addEventListener("click", function (e) {
      var trigger = e.target.closest("button[data-shot-open]");
      if (!trigger) return;
      openLightbox(Number(trigger.getAttribute("data-shot-open")) || 0, trigger);
    });

    if (box) {
      box.addEventListener("click", function (e) {
        if (e.target === box) closeLightbox();
      });
    }
    if (lbClose) lbClose.addEventListener("click", closeLightbox);
    if (lbPrev) lbPrev.addEventListener("click", function () { renderLightbox(lightboxIndex - 1); });
    if (lbNext) lbNext.addEventListener("click", function () { renderLightbox(lightboxIndex + 1); });

    document.addEventListener("keydown", function (e) {
      if (!box || box.hasAttribute("hidden")) return;
      if (e.key === "Escape") {
        closeLightbox();
      } else if (e.key === "ArrowLeft") {
        renderLightbox(lightboxIndex - 1);
      } else if (e.key === "ArrowRight") {
        renderLightbox(lightboxIndex + 1);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Feature voting & Roadmap (v1.0.8 released + v1.1 planned + GitHub live)
     ------------------------------------------------------------------------ */
  var ROADMAP_ITEMS = [
    {
      id: "rm-subcategories",
      status: "planned",
      titleKey: "rm.subcat.title",
      bodyKey: "rm.subcat.body",
      statusTextKey: "status.planned.v11",
      metaKey: "roadmap.label.v11",
      votable: true,
      url: "https://github.com/" + REPO + "/issues/new?labels=feature-request,planned&title=Unterkategorien+%282+Ebenen%29+%28v1.1%29",
      match: /unterkategor|subcategor|sous-cat|sottocategor/i
    },
    {
      id: "rm-v108-eu-ofx-recurring",
      status: "released",
      titleKey: "rm.v108.title",
      bodyKey: "rm.v108.body",
      statusTextKey: "status.released.v108",
      metaKey: "roadmap.label.v108",
      votable: false,
      match: /epc-?qr|girocode|zugferd|factur-?x|fatturapa|pagopa|rksv|ofx|qfx/i
    },
    {
      id: "rm-ocr-triage",
      status: "released",
      titleKey: "rm.ocr.title",
      bodyKey: "rm.ocr.body",
      statusTextKey: "status.released.v107",
      metaKey: "roadmap.label.v107",
      votable: false,
      match: /kl[aä]rung|triage|absender-?ged[aä]chtnis|sender\s*memory|262\+/i
    },
    {
      id: "rm-archive-guard",
      status: "released",
      titleKey: "rm.archive.title",
      bodyKey: "rm.archive.body",
      statusTextKey: "status.released.v107",
      metaKey: "roadmap.label.v107",
      votable: false,
      match: /duplikat|duplicate|garantie|beispieldaten|sample\s*data|fts5/i
    },
    {
      id: "rm-finance-statements",
      status: "released",
      titleKey: "rm.finance.title",
      bodyKey: "rm.finance.body",
      statusTextKey: "status.released.v107",
      metaKey: "roadmap.label.v107",
      votable: false,
      match: /finanzen-?tab|tag-?auswertung|camt\.?053|kontoausz[uü]g|budgets/i
    },
    {
      id: "rm-security-backup",
      status: "released",
      titleKey: "rm.security.title",
      bodyKey: "rm.security.body",
      statusTextKey: "status.released.v107",
      metaKey: "roadmap.label.v107",
      votable: false,
      match: /cvbackup|aes-?256-?gcm|ftpes|sftp|privacy-?curtain|keystore/i
    }
  ];

  var STATUS_ORDER = { "in-progress": 0, planned: 1, open: 2, released: 3, closed: 4 };
  var votingState = { loaded: false, status: "idle", issues: [], filter: "all" };
  var FILTERS = ["all", "open", "planned", "in-progress", "released"];

  function issueStatus(issue) {
    var names = (issue.labels || []).map(function (l) {
      return String(typeof l === "string" ? l : l.name || "").toLowerCase();
    });
    if (names.indexOf("released") !== -1) return "released";
    if (names.indexOf("in-progress") !== -1) return "in-progress";
    if (names.indexOf("planned") !== -1) return "planned";
    if (issue.state === "closed") return "closed";
    return "open";
  }

  function plainPreview(body) {
    if (!body) return "";
    var text = String(body)
      .replace(/<!--[\s\S]*?-->/g, " ")          // HTML comments (issue templates)
      .replace(/```[\s\S]*?```/g, " ")            // code blocks
      .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")      // images
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")    // links -> text
      .replace(/<[^>]+>/g, " ")                   // html tags
      .replace(/^#{1,6}\s+/gm, "")                // headings
      .replace(/^\s*[-*+>]\s+/gm, "")             // list/quote markers
      .replace(/[*_`~]+/g, "")                    // emphasis
      .replace(/\s+/g, " ")
      .trim();
    return text.length > 170 ? text.slice(0, 167).replace(/\s+\S*$/, "") + " …" : text;
  }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      for (var k in attrs) {
        if (!Object.prototype.hasOwnProperty.call(attrs, k)) continue;
        if (k === "text") node.textContent = attrs[k];
        else if (k === "className") node.className = attrs[k];
        else node.setAttribute(k, attrs[k]);
      }
    }
    (children || []).forEach(function (c) { if (c) node.appendChild(c); });
    return node;
  }

  function stateBox(titleKey, textKey, actions) {
    var box = el("div", { className: "state-box", role: "status" }, [
      el("h3", { text: t(titleKey) }),
      textKey ? el("p", { text: t(textKey) }) : null
    ]);
    (actions || []).forEach(function (a) { box.appendChild(a); });
    return box;
  }

  function githubButton() {
    return el("a", { className: "btn btn-secondary btn-sm", href: ISSUES_URL, target: "_blank", rel: "noopener noreferrer", text: t("voting.open_github") });
  }

  function renderFilters() {
    var wrap = document.getElementById("voting-filters");
    if (!wrap) return;
    var counts = { all: votingState.issues.length, open: 0, planned: 0, "in-progress": 0, released: 0 };
    votingState.issues.forEach(function (i) { if (counts[i._status] != null) counts[i._status]++; });
    var showCounts = votingState.loaded && (votingState.status === "ok" || votingState.issues.length > 0);
    var btns = wrap.querySelectorAll("button[data-filter]");
    for (var b = 0; b < btns.length; b++) {
      var f = btns[b].getAttribute("data-filter");
      btns[b].setAttribute("aria-selected", f === votingState.filter ? "true" : "false");
      btns[b].tabIndex = f === votingState.filter ? 0 : -1;
      var c = btns[b].querySelector(".count");
      if (c) c.textContent = showCounts ? String(counts[f]) : "–";
    }
  }

  function renderIssueCard(issue) {
    if (issue._roadmap) {
      var rm = issue._item;
      var rmTitle = t(rm.titleKey);
      var rmHeading = rm.votable
        ? el("h3", null, [el("a", { href: rm.url, target: "_blank", rel: "noopener noreferrer", text: rmTitle })])
        : el("h3", { text: rmTitle });
      var rmMeta = rm.votable
        ? el("span", { className: "votes", text: t(rm.metaKey) })
        : el("span", { text: t(rm.metaKey) });
      var rmAction = rm.votable
        ? el("a", { className: "btn btn-ghost btn-sm", href: rm.url, target: "_blank", rel: "noopener noreferrer", text: t("voting.vote") })
        : null;

      return el("article", { className: "card issue" }, [
        el("div", { className: "issue-top" }, [
          rmHeading,
          el("span", { className: "status status-" + issue._status, text: t(rm.statusTextKey) })
        ]),
        el("p", { text: t(rm.bodyKey) }),
        el("div", { className: "issue-bottom" }, [
          el("div", { className: "issue-meta" }, [rmMeta]),
          rmAction
        ])
      ]);
    }

    var votes = (issue.reactions && issue.reactions["+1"]) || 0;
    var preview = plainPreview(issue.body) || t("voting.nopreview");
    var url = /^https:\/\/github\.com\//.test(issue.html_url) ? issue.html_url : ISSUES_URL;

    return el("article", { className: "card issue" }, [
      el("div", { className: "issue-top" }, [
        el("h3", null, [el("a", { href: url, target: "_blank", rel: "noopener noreferrer", text: issue.title || "#" + issue.number })]),
        el("span", { className: "status status-" + issue._status, text: t("status." + issue._status) })
      ]),
      el("p", { text: preview }),
      el("div", { className: "issue-bottom" }, [
        el("div", { className: "issue-meta" }, [
          el("span", { className: "votes", title: votes + " " + t("voting.votes"), "aria-label": votes + " " + t("voting.votes"), text: "👍 " + votes }),
          issue.comments ? el("span", { text: "💬 " + issue.comments, title: issue.comments + " " + t("voting.comments"), "aria-label": issue.comments + " " + t("voting.comments") }) : null,
          el("span", { text: "#" + issue.number })
        ]),
        el("a", { className: "btn btn-ghost btn-sm", href: url, target: "_blank", rel: "noopener noreferrer", text: t("voting.vote") })
      ])
    ]);
  }

  function renderVoting() {
    var list = document.getElementById("voting-list");
    if (!list) return;
    renderFilters();
    list.setAttribute("aria-busy", votingState.status === "loading" ? "true" : "false");
    list.textContent = "";

    if (votingState.status === "loading") {
      for (var s = 0; s < 4; s++) {
        list.appendChild(el("div", { className: "card skeleton", "aria-hidden": "true" }, [
          el("div", { className: "bar w60" }), el("div", { className: "bar w90" }), el("div", { className: "bar w90" }), el("div", { className: "bar w40" })
        ]));
      }
      list.appendChild(el("p", { className: "visually-hidden", role: "status", text: t("voting.loading") }));
      return;
    }

    var hasRemoteError = votingState.status === "ratelimit" || votingState.status === "error";
    if (hasRemoteError) {
      var retry = el("button", { className: "btn btn-ghost btn-sm", type: "button", text: t("voting.retry") });
      retry.addEventListener("click", function () { loadIssues(true); });
      var isRate = votingState.status === "ratelimit";
      list.appendChild(stateBox(isRate ? "voting.rate.title" : "voting.error.title", isRate ? "voting.rate.text" : "voting.error.text", [githubButton(), retry]));
    }

    var items = votingState.issues.filter(function (i) {
      return votingState.filter === "all" || i._status === votingState.filter;
    });

    if (!items.length) {
      if (!hasRemoteError) {
        var submit = el("a", {
          className: "btn btn-primary btn-sm", target: "_blank", rel: "noopener noreferrer",
          href: "https://github.com/" + REPO + "/issues/new?labels=feature-request", text: t("voting.submit")
        });
        list.appendChild(stateBox("voting.empty.title", "voting.empty.text", [submit]));
      }
      return;
    }

    items.forEach(function (issue) {
      list.appendChild(renderIssueCard(issue));
    });
  }

  function processIssues(data) {
    var live = (Array.isArray(data) ? data : [])
      .filter(function (i) { return i && !i.pull_request; })
      .map(function (i) { i._status = issueStatus(i); return i; });

    var merged = live.slice();
    ROADMAP_ITEMS.forEach(function (rm, idx) {
      var exists = live.some(function (i) { return rm.match && rm.match.test(String(i.title || "")); });
      if (!exists) {
        merged.push({ _roadmap: true, _status: rm.status, _item: rm, _order: idx });
      }
    });

    return merged.sort(function (a, b) {
      var oa = STATUS_ORDER[a._status] != null ? STATUS_ORDER[a._status] : 9;
      var ob = STATUS_ORDER[b._status] != null ? STATUS_ORDER[b._status] : 9;
      if (oa !== ob) return oa - ob;
      if (a._roadmap && b._roadmap) return a._order - b._order;
      if (a._roadmap) return -1;
      if (b._roadmap) return 1;
      var va = (a.reactions && a.reactions["+1"]) || 0;
      var vb = (b.reactions && b.reactions["+1"]) || 0;
      if (vb !== va) return vb - va;
      return new Date(b.created_at) - new Date(a.created_at);
    });
  }

  function loadIssues(force) {
    if (!document.getElementById("voting-list")) return;

    if (!force && session) {
      try {
        var cached = JSON.parse(session.getItem(CACHE_KEY) || "null");
        if (cached && Date.now() - cached.time < CACHE_TTL) {
          votingState.issues = processIssues(cached.data);
          votingState.status = "ok";
          votingState.loaded = true;
          renderVoting();
          return;
        }
      } catch (e) { /* ignore */ }
    }

    votingState.status = "loading";
    votingState.loaded = true;
    renderVoting();

    if (!window.fetch) {
      votingState.issues = processIssues([]);
      votingState.status = "error";
      renderVoting();
      return;
    }

    fetch(API_URL, { headers: { Accept: "application/vnd.github+json" }, credentials: "omit", referrerPolicy: "no-referrer" })
      .then(function (res) {
        if (res.status === 403 || res.status === 429) {
          var remaining = res.headers.get("x-ratelimit-remaining");
          var err = new Error("rate");
          err.rate = remaining === "0" || res.status === 429 || remaining === null;
          throw err;
        }
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        if (session) {
          try { session.setItem(CACHE_KEY, JSON.stringify({ time: Date.now(), data: slim(data) })); } catch (e) { /* quota */ }
        }
        votingState.issues = processIssues(data);
        votingState.status = "ok";
        renderVoting();
      })
      .catch(function (err) {
        votingState.issues = processIssues([]);
        votingState.status = err && err.rate ? "ratelimit" : "error";
        renderVoting();
      });
  }

  // Keep cached payload small
  function slim(data) {
    return (Array.isArray(data) ? data : []).map(function (i) {
      return {
        number: i.number, title: i.title, body: i.body ? String(i.body).slice(0, 600) : "",
        html_url: i.html_url, state: i.state, comments: i.comments, created_at: i.created_at,
        pull_request: i.pull_request ? true : undefined,
        labels: (i.labels || []).map(function (l) { return { name: typeof l === "string" ? l : l.name }; }),
        reactions: { "+1": (i.reactions && i.reactions["+1"]) || 0 }
      };
    });
  }

  function initVoting() {
    var wrap = document.getElementById("voting-filters");
    if (!wrap) return;
    wrap.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-filter]");
      if (!btn) return;
      votingState.filter = btn.getAttribute("data-filter");
      renderVoting();
    });
    // Arrow-key navigation for tabs
    wrap.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      var idx = FILTERS.indexOf(votingState.filter);
      idx = (idx + (e.key === "ArrowRight" ? 1 : FILTERS.length - 1)) % FILTERS.length;
      votingState.filter = FILTERS[idx];
      renderVoting();
      var next = wrap.querySelector('button[data-filter="' + votingState.filter + '"]');
      if (next) next.focus();
      e.preventDefault();
    });

    // Load lazily when the section approaches the viewport (saves API quota)
    var section = document.getElementById("voting");
    if ("IntersectionObserver" in window && section) {
      var io = new IntersectionObserver(function (entries) {
        if (entries.some(function (en) { return en.isIntersecting; })) {
          io.disconnect();
          loadIssues(false);
        }
      }, { rootMargin: "400px 0px" });
      io.observe(section);
    } else {
      loadIssues(false);
    }
  }

  /* ------------------------------------------------------------------------
     Interactive CSS mockup tabs (CSP-safe)
     ------------------------------------------------------------------------ */
  function initMockTabs() {
    var wrap = document.getElementById("mock-tabs");
    var fallback = document.getElementById("phone-fallback");
    if (!wrap || !fallback) return;
    var order = ["overview", "statement", "vault"];

    function select(name, focusBtn) {
      var btns = wrap.querySelectorAll("button[data-mock-tab]");
      for (var i = 0; i < btns.length; i++) {
        var active = btns[i].getAttribute("data-mock-tab") === name;
        btns[i].setAttribute("aria-selected", active ? "true" : "false");
        btns[i].tabIndex = active ? 0 : -1;
        if (active && focusBtn) btns[i].focus();
      }
      var views = fallback.querySelectorAll("[data-mock-view]");
      for (var v = 0; v < views.length; v++) {
        views[v].classList.toggle("is-active", views[v].getAttribute("data-mock-view") === name);
      }
    }

    wrap.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-mock-tab]");
      if (!btn) return;
      select(btn.getAttribute("data-mock-tab"), false);
    });
    wrap.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      var cur = wrap.querySelector('button[aria-selected="true"]');
      var idx = cur ? order.indexOf(cur.getAttribute("data-mock-tab")) : 0;
      idx = (idx + (e.key === "ArrowRight" ? 1 : order.length - 1)) % order.length;
      select(order[idx], true);
      e.preventDefault();
    });
  }

  /* ------------------------------------------------------------------------
     Subtle scroll reveal (350ms fade-up, respects prefers-reduced-motion)
     ------------------------------------------------------------------------ */
  function initReveal() {
    var nodes = document.querySelectorAll(".reveal");
    if (!nodes.length) return;
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !("IntersectionObserver" in window)) return;

    document.documentElement.classList.add("js-reveal");
    var io = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          entries[i].target.classList.add("is-visible");
          io.unobserve(entries[i].target);
        }
      }
    }, { rootMargin: "0px 0px -40px 0px", threshold: 0.06 });

    for (var n = 0; n < nodes.length; n++) io.observe(nodes[n]);
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  function init() {
    var yearNodes = document.querySelectorAll("[data-year]");
    for (var y = 0; y < yearNodes.length; y++) yearNodes[y].textContent = String(new Date().getFullYear());
    initNav();
    initLangSwitch();
    initMockTabs();
    initGallery();
    initReveal();
    initVoting();
    applyLang(detectLang(), false);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
