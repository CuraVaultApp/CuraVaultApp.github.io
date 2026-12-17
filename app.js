/* ==========================================================================
   CuraVault – Website Logic (Vanilla JS, no dependencies, no cookies)
   - i18n (DE / FR / IT / EN) with browser detection + localStorage
   - Mobile navigation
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
  var CACHE_KEY = "curavault.issues.v2";
  var CACHE_TTL = 10 * 60 * 1000; // 10 minutes (sessionStorage only)

  /* ------------------------------------------------------------------------
     Translations
     ------------------------------------------------------------------------ */
  var I18N = {
    de: {
      "meta.title": "CuraVault – Dein privater Dokumenten- & Finanztresor, 100 % offline",
      "meta.description": "CuraVault (v1.0.5) auf Google Play: Dein privater Dokumenten-, Vertrags- & Beleg-Tresor – mit Nur-Dokumente-Modus, 10 Hauptwährungen & Offline-Richtkursen, PDF/JPG/PNG/HEIC/CSV/CAMT.053, FTS5-Volltextsuche & optional AES-256-GCM-verschlüsselten .cvbackup-Voll-Backups.",
      "a11y.skip": "Zum Inhalt springen",
      "a11y.menu": "Menü öffnen",
      "a11y.lang": "Sprache wählen",
      "nav.features": "Funktionen",
      "nav.storage": "Speicher & Sync",
      "nav.voting": "Roadmap & Voting",
      "nav.privacy": "Datenschutz",
      "nav.contact": "Kontakt",
      "hero.eyebrow": "v1.0.5 · Jetzt auf Google Play · Offline-First",
      "hero.title": "Dein privater Dokumenten- & Finanztresor – <span class=\"accent\">100 % offline.</span>",
      "hero.lead": "Dein privater Dokumenten-, Vertrags- & Beleg-Tresor – im Nur-Dokumente-Modus komplett ohne Finanzbereich oder optional mit Finanzen & Budgets. 10 freie Hauptwährungen (CHF, EUR, USD, GBP, …) mit anpassbaren Offline-Richtkursen, 4 Sprachen (DE/FR/IT/EN) und optional AES-256-GCM-verschlüsselten Voll-Backups.",
      "badge.aes": "Hardware-Keystore & AES-256-GCM",
      "badge.docmode": "Nur-Dokumente-Modus",
      "badge.currency": "10 Währungen · DE/FR/IT/EN",
      "badge.privacy": "Kein Cloud-Zwang · Kein Tracking",
      "cta.play": "Bei Google Play laden",
      "cta.feature": "Roadmap & Feature-Voting",
      "features.kicker": "Funktionen · v1.0.5",
      "features.title": "Alles, was du brauchst. Nichts, was dich ausspioniert.",
      "features.lead": "Nutze CuraVault im Nur-Dokumente-Modus rein als privaten Dokumenten-, Vertrags- und Beleg-Tresor – oder aktiviere zusätzlich die volle Finanz- & Budgetübersicht. 100 % lokal.",
      "f1.title": "App-Sicherheit & Hardware-Keystore",
      "f1.text": "Zugangsdaten, OAuth-Tokens und PIN-Hash liegen ausschliesslich verschlüsselt im Geräte-Hardware-Keystore – niemals in SQLite oder Backups. Dazu schützen Fail-Closed App-Sperre, Privacy-Curtain und stummgeschaltete Release-Logs.",
      "f2.title": "Nur-Dokumente-Modus & Erststart",
      "f2.text": "Blende den Finanz- und Budgetbereich komplett aus: Wähle beim Erststart oder jederzeit per Schalter zwischen „Komplett“ und „Nur-Dokumente-Modus“ – ideal als reiner Dokumenten-, Vertrags- und Beleg-Tresor.",
      "f3.title": "10 freie Hauptwährungen & 4 Sprachen",
      "f3.text": "Frei wählbare Hauptwährung aus CHF, EUR, USD, GBP, CAD, AUD, SEK, NOK, DKK und PLN mit anpassbaren Offline-Richtkursen – vollständig lokalisiert in 4 Sprachen (DE, FR, IT, EN).",
      "f4.title": "PDF, HEIC/HEIF, CAMT.053 & OCR",
      "f4.text": "Importiere PDF (inkl. Passwort-Dialog im Viewer), JPG, PNG, HEIC/HEIF sowie CSV & CAMT.053 mit SHA-256-Duplikatschutz. On-Device OCR, Kontoauszug-Auslesung und Swiss-QR laufen 100 % lokal ohne Cloud-Server – erkannte Beträge oder Buchungen korrigierst du bei Layout-Abweichungen jederzeit mit einem Tipp.",
      "f5.title": "FTS5-Volltextsuche & Streaming",
      "f5.text": "Flüssige FTS5-Volltextsuche, Background-Isolate-Streaming für grosse Archive, Archiv-Mehrfachbearbeitung, Rechts-Wischen zum Bezahlen offener Rechnungen und automatische Kundennummer-Erkennung.",
      "f6.title": "Finanzen-Tab, Tag-Auswertung & DACH-Anbieter",
      "f6.text": "Aufgeräumter Finanzen-Tab mit 3 Bereichen (Übersicht, Budgets & Fixkosten, Analyse), schneller Zeitraum-Navigation sowie Tag-Filter & Tag-Auswertung (z. B. nach Personen, Projekten oder Privat/Geschäft) – plus Bank- & Kreditkartenabrechnungen mit Saldo-Prüfung, CH/DACH-Anbieter-Erkennung und Doppelzählungs-Schutz.",
      "f7.title": "AES-256-GCM Voll-Backups & Sync",
      "f7.text": "Voll-Backups optional mit eigenem Passwort AES-256-GCM-verschlüsselt (.cvbackup, PBKDF2-HMAC-SHA256) oder als Standard-ZIP (.zip) – lokal, auf Google Drive/OneDrive oder per SMB, WebDAV-TLS & FTPES.",
      "f8.title": "Offener Notfall- & Steuer-ZIP-Export",
      "f8.text": "Der offene Notfall-Export und das Steuer-ZIP werden bewusst als unverschlüsselte Standard-ZIP erstellt – als langfristiger Zugang ohne App. Temporäre Export-Dateien werden automatisch bereinigt.",
      "f9.title": "Lokale KI",
      "f9.text": "Optionales On-Device-Sprachmodell (SLM) für smarte Zusammenfassungen – komplett isoliert, ohne dass Daten das Gerät verlassen.",
      "beta": "BETA",
      "mock.alt": "CuraVault App-Vorschau",
      "mock.offline": "100 % Offline",
      "mock.search": "FTS5-Volltextsuche: Belege & PDFs …",
      "mock.overview": "Übersicht · 10 Währungen",
      "mock.checked": "Offline-Kurse ✓",
      "mock.sub": "CHF, EUR, USD, GBP & 6 mehr · 100 % lokal",
      "mock.recent": "Letzte Belege & Verträge",
      "mock.item1": "Krankenkasse · Offen",
      "mock.meta1": "Kunden-Nr. · Wischen = Bezahlt",
      "mock.item2": "Garantie · Laptop Pro",
      "mock.meta2": "HEIC/PDF · 24M Garantie",
      "mock.item3": "Voll-Backup (.cvbackup)",
      "mock.meta3": "AES-256-GCM optional · Streaming",
      "mock.tabs.label": "App-Ansicht wählen",
      "mock.tab.overview": "Übersicht",
      "mock.tab.statement": "Kontoauszug",
      "mock.tab.vault": "Tresor",
      "mock.st.title": "Finanzen & Kreditkarte · EUR / CHF",
      "mock.st.verified": "Doppelschutz ✓",
      "mock.st.sub": "CSV, CAMT.053 & PDF · Fixkosten",
      "mock.st.tx": "Transaktionen & Fixkosten",
      "mock.st.m1": "Miete & Nebenkosten",
      "mock.st.c1": "Fixkosten · Laufend erkannt",
      "mock.st.m2": "SBB / Bahn · Swiss-QR",
      "mock.st.c2": "Mobilität · Offline-Kurs CHF→EUR",
      "mock.st.m3": "Streaming-Abo",
      "mock.st.c3": "Fixkosten · Beendet erkannt",
      "mock.v.title": "Nur-Dokumente-Modus",
      "mock.v.bio": "Finanzen aus ✓",
      "mock.v.count": "148 Dokumente",
      "mock.v.backup": "PDF, JPG, PNG, HEIC/HEIF · FTS5",
      "mock.v.folders": "Tresor & Voll-Backup",
      "mock.v.f1": "Verträge & Versicherungen",
      "mock.v.f1m": "Passwort-PDF-Viewer · FTS5-OCR",
      "mock.v.f2": "Notfall- & Steuer-ZIP",
      "mock.v.f2m": "42 Belege · Offenes ZIP ohne App",
      "mock.v.f3": "Voll-Backup (.cvbackup)",
      "mock.v.f3m": "AES-256-GCM optional · Lokal / NAS",
      "why.kicker": "Warum CuraVault?",
      "storage.kicker": "Speicher & Sync",
      "storage.title": "Du entscheidest, wo deine Daten liegen",
      "storage.lead": "Vom komplett isolierten Smartphone-Tresor über optional AES-256-GCM-verschlüsselte .cvbackup-Voll-Backups bis zum direkten NAS-Sync per SMB, WebDAV-TLS & FTPES – immer ohne CuraVault-Server.",
      "st1.badge": "Standard",
      "st1.title": "100 % Lokal & Hardware-Keystore",
      "st1.text": "Alle Dokumente, OCR-Texte und die SQLite-Datenbank bleiben lokal im geschützten App-Speicher. Zugangsdaten, OAuth-Tokens und PIN-Hash liegen ausschliesslich verschlüsselt im Geräte-Hardware-Keystore.",
      "st2.badge": ".cvbackup & .zip",
      "st2.title": "AES-256-GCM Voll-Backup & offener Notfall-Export",
      "st2.text": "Voll-Backups optional passwortgeschützt mit AES-256-GCM (.cvbackup, PBKDF2-HMAC-SHA256) oder als Standard-ZIP (.zip) per Background-Isolate-Streaming – plus bewusst unverschlüsselter Notfall- & Steuer-ZIP-Export ohne App-Zwang.",
      "st3.badge": "SMB · WebDAV-TLS · FTPES",
      "st3.title": "Eigenes NAS / Private Cloud (Synology, QNAP, Nextcloud)",
      "st3.text": "Direkter Sync zu deiner frei wählbaren täglichen Uhrzeit und Voll-Backups auf dein NAS über SMB, WebDAV-TLS (strenge Zertifikatsprüfung; selbstsigniert nur lokal oder per Opt-in) oder FTPES (Port 21 TLS / Port 990 FTPS – kein Klartext-FTP).",
      "st4.badge": "Optional",
      "st4.title": "Eigene Cloud (Google Drive & OneDrive)",
      "st4.text": "Speichere optional AES-256-GCM-verschlüsselte Voll-Backups direkt in Google Drive oder teile bzw. synchronisiere mit deinem eigenen OneDrive-Konto – OAuth-Tokens bleiben im Hardware-Keystore, ohne CuraVault-Zwischenserver.",
      "why.lead": "Entwickelt für alle im DACH-Raum und international, die Ordnung in Dokumenten und optional in ihren Finanzen wollen – ohne IT-Bastelei und ohne fremde Cloud.",
      "why1.tag": "Nur-Dokumente-Modus · Kein Server",
      "why1.title": "Die Paperless-Alternative für Android – mit Nur-Dokumente-Modus",
      "why1.text": "Du suchst ein privates Dokumenten-, Vertrags- und Beleg-Archiv ohne NAS, Docker oder Finanz-Ballast? Aktiviere beim Erststart oder jederzeit in den Einstellungen den Nur-Dokumente-Modus und blende den Finanz- und Budgetbereich komplett aus.",
      "why1.b1": "Finanz- & Budgetbereich per Schalter komplett ausblendbar",
      "why1.b2": "Flüssige FTS5-Volltextsuche & Background-Isolate-Streaming für grosse Archive",
      "why1.b3": "Optional AES-256-GCM-verschlüsselte .cvbackup-Backups & offenes Notfall-ZIP",
      "why2.tag": "Alle Formate · 100 % Offline",
      "why2.title": "PDF (auch passwortgeschützt), HEIC/HEIF & CAMT.053 ohne Cloud-Zwang",
      "why2.text": "Importiere PDF (inkl. Passwort-Dialog direkt im Viewer), JPG, PNG, HEIC/HEIF sowie CSV & CAMT.053 mit SHA-256-Duplikatschutz oder scanne Belege direkt ab. OCR, Swiss-QR, Sammel-Bearbeitung und Rechts-Wischen zum Bezahlen laufen 100 % offline.",
      "why2.b1": "PDF (Passwort-Dialog im Viewer), JPG, PNG, HEIC/HEIF, CSV & CAMT.053",
      "why2.b2": "On-Device OCR, Swiss-QR, Kundennummer-Erkennung & Sammel-Bearbeitung",
      "why2.b3": "100 % kostenlos & werbefrei (optionales Tip Jar), keine Anmeldung, kein Abo",
      "why3.tag": "10 Währungen · 4 Sprachen",
      "why3.title": "10 freie Hauptwährungen & gehärtete Sicherheit für DACH & international",
      "why3.text": "Wähle aus CHF, EUR, USD, GBP, CAD, AUD, SEK, NOK, DKK und PLN mit anpassbaren Offline-Richtkursen – komplett in DE, FR, IT und EN. Zugangsdaten bleiben im Hardware-Keystore, geschützt durch Fail-Closed App-Sperre, Privacy-Curtain, FTPES & WebDAV-TLS.",
      "why3.b1": "10 Hauptwährungen mit anpassbaren Offline-Richtkursen & 4 Sprachen",
      "why3.b2": "CH/DACH-Anbieter-Erkennung & Doppelzählungs-Schutz (Konto & Kreditkarte)",
      "why3.b3": "Hardware-Keystore, Fail-Closed App-Sperre, Privacy-Curtain & FTPES/WebDAV-TLS",
      "voting.kicker": "Roadmap & Community",
      "voting.title": "Roadmap & Live-Feature-Voting",
      "voting.lead": "Sieh dir an, was in v1.0.5 bereits umgesetzt ist, was für v1.1 geplant ist – und stimme mit 👍 auf GitHub über kommende Features ab.",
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
      "status.released.v105": "Umgesetzt (v1.0.5)",
      "roadmap.label.v11": "Roadmap · v1.1",
      "roadmap.label.v105": "Release · v1.0.5",
      "rm.subcat.title": "Unterkategorien (2 Ebenen)",
      "rm.subcat.body": "Eigene Hauptkategorien mit feineren Unterkategorien (2 Ebenen) für noch präzisere Dokumenten-, Vertrags- und Finanzablage – geplant für v1.1.",
      "rm.security.title": "AES-256-GCM Voll-Backups (.cvbackup) & Sicherheits-Hardening",
      "rm.security.body": "Optional passwortgeschützte AES-256-GCM-Voll-Backups (.cvbackup, PBKDF2-HMAC-SHA256), Hardware-Keystore für Zugangsdaten/Tokens/PIN-Hash, Fail-Closed App-Sperre, Privacy-Curtain, FTPES, WebDAV-TLS und stummgeschaltete Release-Logs.",
      "rm.formats.title": "FTS5-Volltextsuche, Streaming & HEIC/HEIF / CAMT.053 / Passwort-PDF",
      "rm.formats.body": "Flüssige FTS5-Volltextsuche und Background-Isolate-Streaming für grosse Archive sowie Support für HEIC/HEIF, CAMT.053 und passwortgeschützte PDFs direkt im Viewer.",
      "rm.currencies.title": "10 freie Hauptwährungen, 4 Sprachen & Nur-Dokumente-Modus",
      "rm.currencies.body": "CHF, EUR, USD, GBP, CAD, AUD, SEK, NOK, DKK & PLN mit anpassbaren Offline-Richtkursen, DE/FR/IT/EN sowie komplett ausblendbarem Finanz-/Budgetbereich im Nur-Dokumente-Modus.",
      "rm.finance.title": "Aufgeräumter Finanzen-Tab (3 Bereiche) & Tag-Auswertung",
      "rm.finance.body": "Klar strukturierter Finanzen-Tab mit Übersicht, Budgets & Fixkosten sowie Analyse, schneller Zeitraum-Navigation und Tag-Filter & Tag-Auswertung (z. B. nach Personen, Projekten oder Privat/Geschäft).",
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
      "p1.text": "Dokumente und SQLite bleiben lokal im privaten App-Speicher. Zugangsdaten, OAuth-Tokens und PIN-Hash liegen ausschliesslich verschlüsselt im Geräte-Hardware-Keystore – dazu kommen Fail-Closed App-Sperre, Privacy-Curtain und stummgeschaltete Release-Logs.",
      "p2.title": "Keine Server, klare Backup-Wahl",
      "p2.text": "Keine Registrierung, keine CuraVault-Server. Erstelle Voll-Backups optional AES-256-GCM-verschlüsselt (.cvbackup, PBKDF2-HMAC-SHA256) oder als Standard-ZIP (.zip) sowie einen bewusst unverschlüsselten Notfall-Export – temporäre Dateien werden sofort und beim App-Start bereinigt.",
      "p3.title": "100 % kostenlos, werbefrei & ohne Tracking",
      "p3.text": "Alle Funktionen von CuraVault sind und bleiben zu 100 % kostenlos und werbefrei – ohne Analyse-SDKs, Werbe-IDs oder Cookies. Wer möchte, kann die unabhängige Entwicklung optional über ein freiwilliges Trinkgeld (Tip Jar via Google Play Billing) unterstützen.",
      "p4.title": "Lokale KI ohne „Nach-Hause-Telefonieren“",
      "p4.text": "Die optionale On-Device-KI (z. B. Qwen 2.5) ist kein KI-Agent und hat weder Netzwerk-, Terminal- noch Tool-Zugriff. Nach dem einmaligen Download läuft sie komplett isoliert in der lokalen Sandbox.",
      "faq.title": "Häufige Fragen zu Funktionen, Finanzen, lokaler Erkennung, Sicherheit & Kosten",
      "faq1.q": "Welche Währungen und Sprachen unterstützt CuraVault?",
      "faq1.a": "CuraVault unterstützt 10 freie Hauptwährungen (CHF, EUR, USD, GBP, CAD, AUD, SEK, NOK, DKK, PLN) mit anpassbaren Offline-Richtkursen sowie 4 Sprachen (DE, FR, IT, EN). So funktioniert die App im gesamten DACH-Raum und international komplett offline – Schweizer Stärken wie Swiss-QR-Rechnungen und CAMT.053-Importe sind zusätzlich integriert.",
      "faq2.q": "Kann ich CuraVault im Nur-Dokumente-Modus nutzen – und welche Formate werden unterstützt?",
      "faq2.a": "Ja. Im Nur-Dokumente-Modus (wählbar beim Erststart oder jederzeit in den Einstellungen) blendest du den Finanz- und Budgetbereich komplett aus. CuraVault verarbeitet PDF (inkl. Passwort-Dialog im Viewer), JPG, PNG, HEIC/HEIF sowie CSV und CAMT.053 mit SHA-256-Duplikatschutz, On-Device OCR, flüssiger FTS5-Volltextsuche und Background-Isolate-Streaming für grosse Archive.",
      "faq3.q": "Wie funktionieren Voll-Backups (.cvbackup / .zip) und der offene Notfall-Export?",
      "faq3.a": "Für Voll-Backups wählst du frei zwischen einem passwortgeschützten, AES-256-GCM-verschlüsselten Archiv (.cvbackup mit PBKDF2-HMAC-SHA256) oder einer unverschlüsselten Standard-ZIP-Datei (.zip) – gestreamt im Background-Isolate auch für grosse Archive. Der offene Notfall-Export (wie auch das Steuer-ZIP) ist bewusst eine unverschlüsselte Standard-ZIP als langfristiger Notfallzugang ohne App. Temporäre Export-Dateien werden sofort nach dem Export und beim App-Start automatisch bereinigt.",
      "faq4.q": "Wie funktioniert der Sync mit Synology/QNAP-NAS (SMB, WebDAV-TLS, FTPES) und eigener Cloud?",
      "faq4.a": "CuraVault verbindet sich direkt – ohne CuraVault-Server – über SMB, WebDAV-TLS (strenge Zertifikatsprüfung für öffentliche Server; selbstsignierte Zertifikate nur im lokalen Netz oder per explizitem Opt-in), FTPES (explizites TLS Port 21 / implizites FTPS Port 990, kein Klartext-FTP) sowie mit deinem eigenen Google-Drive- oder OneDrive-Konto.",
      "faq5.q": "Wie schützt CuraVault meine Zugangsdaten, Tokens und die App selbst?",
      "faq5.a": "Zugangsdaten (NAS-, WebDAV- und FTPES-Passwörter), OAuth-Tokens sowie der App-Lock-PIN-Hash liegen ausschliesslich verschlüsselt im Geräte-Hardware-Keystore und werden niemals in SQLite oder Backups exportiert. Zusätzlich schützen die Fail-Closed App-Sperre (Biometrie/PIN), der automatische dunkle Privacy-Curtain im App-Wechsler und stummgeschaltete Release-Logs deine Daten auf dem Gerät.",
      "faq6.q": "Kann die optionale lokale KI (z. B. Qwen 2.5) nach Hause telefonieren?",
      "faq6.a": "Nein. Das On-Device-Sprachmodell ist kein KI-Agent und besitzt weder Netzwerk-, Terminal- noch Tool-Zugriff. Nach dem optionalen, einmaligen Modell-Download läuft die Textverarbeitung vollständig isoliert in der lokalen App-Sandbox ohne ausgehende Verbindungen – ein „Nach-Hause-Telefonieren“ ist technisch ausgeschlossen.",
      "faq7.q": "Wie ist der Finanzen-Tab aufgebaut – und wofür eignet sich die Tag-Auswertung?",
      "faq7.a": "Der aufgeräumte Finanzen-Tab gliedert sich in 3 Bereiche (Übersicht, Budgets & Fixkosten, Analyse) mit schneller Zeitraum-Navigation. Über Tag-Filter und Tag-Auswertung wertest du Ausgaben flexibel nach eigenen Tags aus – ideal z. B. nach Personen, Projekten oder Privat/Geschäft.",
      "faq8.q": "Wie laufen OCR und Kontoauszug-Auslesung ab – und was passiert bei Layout-Abweichungen?",
      "faq8.a": "OCR und Kontoauszug-Auslesung laufen zu 100 % lokal auf deinem Gerät ohne Cloud-Server. Da Belege und Bankauszüge je nach Anbieter unterschiedliche Layouts haben können, lassen sich erkannte Beträge und Buchungen bei Abweichungen jederzeit mit einem Tipp direkt korrigieren.",
      "faq9.q": "Ist CuraVault wirklich komplett kostenlos – und wie funktioniert das Tip Jar?",
      "faq9.a": "Ja. Alle Funktionen von CuraVault sind und bleiben zu 100 % kostenlos und werbefrei – ohne Abo oder Paywall. Wer möchte, kann die unabhängige Entwicklung optional über ein freiwilliges Trinkgeld (Tip Jar via Google Play Billing) unterstützen. Zahlungen werden ausschliesslich über Google Play Billing abgewickelt; CuraVault erhält keine Zahlungsdaten.",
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
      "meta.description": "CuraVault (v1.0.5) sur Google Play : ton coffre-fort privé pour documents, contrats & justificatifs – avec mode documents uniquement, 10 devises principales & taux hors ligne, PDF/JPG/PNG/HEIC/CSV/CAMT.053, recherche FTS5 & sauvegardes .cvbackup chiffrées AES-256-GCM en option.",
      "a11y.skip": "Aller au contenu",
      "a11y.menu": "Ouvrir le menu",
      "a11y.lang": "Choisir la langue",
      "nav.features": "Fonctions",
      "nav.storage": "Stockage & Sync",
      "nav.voting": "Roadmap & Vote",
      "nav.privacy": "Confidentialité",
      "nav.contact": "Contact",
      "hero.eyebrow": "v1.0.5 · Disponible sur Google Play · Offline-First",
      "hero.title": "Ton coffre-fort privé pour documents & finances – <span class=\"accent\">100 % hors ligne.</span>",
      "hero.lead": "Ton coffre-fort privé pour documents, contrats & justificatifs – en mode documents uniquement sans section finances, ou avec finances & budgets en option. 10 devises principales (CHF, EUR, USD, GBP, …) avec taux indicatifs hors ligne personnalisables, 4 langues (DE/FR/IT/EN) et sauvegardes complètes chiffrées AES-256-GCM en option.",
      "badge.aes": "Keystore matériel & AES-256-GCM",
      "badge.docmode": "Mode documents uniquement",
      "badge.currency": "10 devises · DE/FR/IT/EN",
      "badge.privacy": "Sans cloud forcé · Aucun pistage",
      "cta.play": "Télécharger sur Google Play",
      "cta.feature": "Roadmap & vote des idées",
      "features.kicker": "Fonctions · v1.0.5",
      "features.title": "Tout ce dont tu as besoin. Rien qui t'espionne.",
      "features.lead": "Utilise CuraVault en mode documents uniquement comme pur coffre-fort privé de documents, contrats et justificatifs – ou active en plus la vue complète des finances et budgets. 100 % en local.",
      "f1.title": "Sécurité de l'app & Keystore matériel",
      "f1.text": "Identifiants, jetons OAuth et hash du PIN résident exclusivement chiffrés dans le keystore matériel de l'appareil – jamais dans SQLite ni dans les sauvegardes. Verrouillage fail-closed, Privacy-Curtain et logs de release silencieux protègent ton appareil.",
      "f2.title": "Mode documents uniquement & premier démarrage",
      "f2.text": "Masque totalement l'espace finances et budgets : choisis dès le premier démarrage ou à tout moment entre « Complet » et « Mode documents uniquement » – idéal comme pur coffre-fort de documents, contrats et justificatifs.",
      "f3.title": "10 devises principales & 4 langues",
      "f3.text": "Choisis librement ta devise principale parmi CHF, EUR, USD, GBP, CAD, AUD, SEK, NOK, DKK et PLN avec des taux indicatifs hors ligne personnalisables – entièrement traduit en 4 langues (DE, FR, IT, EN).",
      "f4.title": "PDF, HEIC/HEIF, CAMT.053 & OCR",
      "f4.text": "Importe des PDF (avec saisie de mot de passe dans la visionneuse), JPG, PNG, HEIC/HEIF ainsi que CSV & CAMT.053 avec anti-doublon SHA-256. L'OCR sur l'appareil, la lecture des relevés bancaires et le scanner QR suisse tournent 100 % en local sans serveur cloud – en cas de mise en page inhabituelle, tu corriges montants et écritures en un geste.",
      "f5.title": "Recherche FTS5 & streaming fluide",
      "f5.text": "Recherche plein texte FTS5 ultra-rapide, streaming en isolate d'arrière-plan pour les grandes archives, édition multiple d'archives, glissement pour marquer les factures payées et détection du numéro client.",
      "f6.title": "Onglet Finances, analyse par tags & fournisseurs DACH",
      "f6.text": "Onglet Finances épuré en 3 sections (Aperçu, Budgets & frais fixes, Analyse), navigation rapide par période ainsi que filtre & analyse par tags (p. ex. par personne, projet ou privé/pro) – plus relevés bancaires et de cartes avec contrôle du solde, fournisseurs CH/DACH et protection anti-double comptage.",
      "f7.title": "Sauvegardes AES-256-GCM & Sync",
      "f7.text": "Sauvegardes complètes au choix chiffrées AES-256-GCM par mot de passe (.cvbackup, PBKDF2-HMAC-SHA256) ou en ZIP standard (.zip) – en local, sur Google Drive/OneDrive ou via SMB, WebDAV-TLS & FTPES.",
      "f8.title": "Export d'urgence ouvert & ZIP fiscal",
      "f8.text": "L'export d'urgence ouvert et le ZIP fiscal sont volontairement créés comme ZIP standard non chiffré – pour un accès durable sans application. Les fichiers temporaires d'export sont nettoyés automatiquement.",
      "f9.title": "IA locale",
      "f9.text": "Modèle de langage optionnel sur l'appareil (SLM) pour des résumés intelligents – totalement isolé, sans que tes données ne quittent l'appareil.",
      "beta": "BÊTA",
      "mock.alt": "Aperçu de l'application CuraVault",
      "mock.offline": "100 % Hors ligne",
      "mock.search": "Recherche FTS5 : pièces & PDF …",
      "mock.overview": "Aperçu · 10 devises",
      "mock.checked": "Taux hors ligne ✓",
      "mock.sub": "CHF, EUR, USD, GBP & 6 autres · 100 % local",
      "mock.recent": "Derniers justificatifs & contrats",
      "mock.item1": "Assurance maladie · Ouverte",
      "mock.meta1": "N° client · Glisser = Payée",
      "mock.item2": "Garantie · Laptop Pro",
      "mock.meta2": "HEIC/PDF · Garantie 24M",
      "mock.item3": "Sauvegarde (.cvbackup)",
      "mock.meta3": "AES-256-GCM en option · Streaming",
      "mock.tabs.label": "Choisir la vue de l'app",
      "mock.tab.overview": "Aperçu",
      "mock.tab.statement": "Relevé",
      "mock.tab.vault": "Coffre",
      "mock.st.title": "Finances & carte · EUR / CHF",
      "mock.st.verified": "Anti-doublon ✓",
      "mock.st.sub": "CSV, CAMT.053 & PDF · Frais fixes",
      "mock.st.tx": "Transactions & frais fixes",
      "mock.st.m1": "Loyer & charges",
      "mock.st.c1": "Frais fixes · Actif détecté",
      "mock.st.m2": "CFF / Train · QR suisse",
      "mock.st.c2": "Mobilité · Taux hors ligne CHF→EUR",
      "mock.st.m3": "Abonnement streaming",
      "mock.st.c3": "Frais fixes · Terminé détecté",
      "mock.v.title": "Mode documents seul",
      "mock.v.bio": "Finances masquées ✓",
      "mock.v.count": "148 documents",
      "mock.v.backup": "PDF, JPG, PNG, HEIC/HEIF · FTS5",
      "mock.v.folders": "Coffre & sauvegarde complète",
      "mock.v.f1": "Contrats & assurances",
      "mock.v.f1m": "Visionneuse PDF protégé · FTS5",
      "mock.v.f2": "ZIP urgence & impôts",
      "mock.v.f2m": "42 pièces · ZIP ouvert sans app",
      "mock.v.f3": "Sauvegarde (.cvbackup)",
      "mock.v.f3m": "AES-256-GCM en option · Local / NAS",
      "why.kicker": "Pourquoi CuraVault ?",
      "storage.kicker": "Stockage & Sync",
      "storage.title": "Tu décides où sont stockées tes données",
      "storage.lead": "Du coffre-fort 100 % isolé sur smartphone aux sauvegardes complètes .cvbackup chiffrées AES-256-GCM en option jusqu'à la sync directe sur NAS via SMB, WebDAV-TLS & FTPES – toujours sans serveur CuraVault.",
      "st1.badge": "Par défaut",
      "st1.title": "100 % Local & Keystore matériel",
      "st1.text": "Tous tes documents, textes OCR et la base SQLite restent en local dans le stockage privé de l'app. Identifiants, jetons OAuth et hash du PIN sont chiffrés exclusivement dans le keystore matériel de l'appareil.",
      "st2.badge": ".cvbackup & .zip",
      "st2.title": "Sauvegarde AES-256-GCM & export d'urgence ouvert",
      "st2.text": "Sauvegardes complètes au choix protégées par mot de passe en AES-256-GCM (.cvbackup, PBKDF2-HMAC-SHA256) ou en ZIP standard (.zip) via streaming en isolate d'arrière-plan – plus export d'urgence & ZIP fiscal volontairement non chiffrés.",
      "st3.badge": "SMB · WebDAV-TLS · FTPES",
      "st3.title": "Ton propre NAS / Cloud privé (Synology, QNAP, Nextcloud)",
      "st3.text": "Sync directe à l'heure quotidienne de ton choix et sauvegardes sur ton NAS via SMB, WebDAV-TLS (vérification stricte des certificats ; auto-signés uniquement en local ou par opt-in) ou FTPES (TLS port 21 / FTPS port 990 – aucun FTP en clair).",
      "st4.badge": "Optionnel",
      "st4.title": "Ton propre cloud (Google Drive & OneDrive)",
      "st4.text": "Enregistre tes sauvegardes complètes chiffrées AES-256-GCM en option sur Google Drive ou partage/synchronise avec ton propre compte OneDrive – les jetons OAuth restent dans le keystore matériel, sans serveur CuraVault.",
      "why.lead": "Pensé pour l'espace DACH et l'international : des documents parfaitement classés et des finances en option – sans serveur domestique ni cloud tiers.",
      "why1.tag": "Mode documents seul · Sans serveur",
      "why1.title": "L'alternative à Paperless pour Android – avec mode documents uniquement",
      "why1.text": "Tu cherches une archive privée de documents, contrats et justificatifs sans NAS, Docker ni fonctions financières ? Active dès le démarrage ou à tout moment dans les réglages le mode documents uniquement pour masquer totalement l'espace finances et budgets.",
      "why1.b1": "Espace finances & budgets entièrement masquable d'un interrupteur",
      "why1.b2": "Recherche plein texte FTS5 fluide & streaming en isolate pour grandes archives",
      "why1.b3": "Sauvegardes .cvbackup chiffrées AES-256-GCM en option & ZIP d'urgence ouvert",
      "why2.tag": "Tous les formats · 100 % hors ligne",
      "why2.title": "PDF (même protégés), HEIC/HEIF & CAMT.053 sans cloud imposé",
      "why2.text": "Importe des PDF (avec dialogue mot de passe dans la visionneuse), JPG, PNG, HEIC/HEIF ainsi que CSV & CAMT.053 avec anti-doublon SHA-256, ou numérise directement tes pièces. OCR, QR suisse, édition groupée et glissement pour payer tournent 100 % hors ligne.",
      "why2.b1": "PDF (dialogue mot de passe intégré), JPG, PNG, HEIC/HEIF, CSV & CAMT.053",
      "why2.b2": "OCR local, QR suisse, détection du numéro client & édition groupée",
      "why2.b3": "100 % gratuit & sans pub (Tip Jar facultatif), sans inscription, sans abonnement",
      "why3.tag": "10 devises · 4 langues",
      "why3.title": "10 devises principales & sécurité renforcée pour DACH et l'international",
      "why3.text": "Choisis parmi CHF, EUR, USD, GBP, CAD, AUD, SEK, NOK, DKK et PLN avec des taux indicatifs hors ligne personnalisables – intégralement en DE, FR, IT et EN. Tes identifiants restent dans le keystore matériel avec verrouillage fail-closed, Privacy-Curtain, FTPES & WebDAV-TLS.",
      "why3.b1": "10 devises principales avec taux indicatifs hors ligne & 4 langues",
      "why3.b2": "Fournisseurs CH/DACH & protection anti-double comptage (compte & carte)",
      "why3.b3": "Keystore matériel, verrouillage fail-closed, Privacy-Curtain & FTPES/WebDAV-TLS",
      "voting.kicker": "Feuille de route & Communauté",
      "voting.title": "Feuille de route & vote des idées",
      "voting.lead": "Découvre ce qui est déjà livré dans la v1.0.5, ce qui est prévu pour la v1.1 – et vote avec 👍 sur GitHub pour les prochaines fonctions.",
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
      "status.released.v105": "Réalisée (v1.0.5)",
      "roadmap.label.v11": "Roadmap · v1.1",
      "roadmap.label.v105": "Version · v1.0.5",
      "rm.subcat.title": "Sous-catégories (2 niveaux)",
      "rm.subcat.body": "Catégories principales complétées par des sous-catégories (2 niveaux) pour un classement encore plus fin des documents, contrats et finances – prévu pour v1.1.",
      "rm.security.title": "Sauvegardes AES-256-GCM (.cvbackup) & durcissement sécurité",
      "rm.security.body": "Sauvegardes complètes AES-256-GCM protégées par mot de passe en option (.cvbackup, PBKDF2-HMAC-SHA256), keystore matériel pour identifiants/jetons/hash PIN, verrouillage fail-closed, Privacy-Curtain, FTPES, WebDAV-TLS et logs de release silencieux.",
      "rm.formats.title": "Recherche FTS5, streaming & HEIC/HEIF / CAMT.053 / PDF protégés",
      "rm.formats.body": "Recherche plein texte FTS5 fluide et streaming en isolate d'arrière-plan pour grandes archives, plus prise en charge HEIC/HEIF, CAMT.053 et dialogue mot de passe pour PDF protégés.",
      "rm.currencies.title": "10 devises principales, 4 langues & mode documents uniquement",
      "rm.currencies.body": "CHF, EUR, USD, GBP, CAD, AUD, SEK, NOK, DKK & PLN avec taux indicatifs hors ligne personnalisables, DE/FR/IT/EN et masquage complet des finances/budgets en mode documents uniquement.",
      "rm.finance.title": "Onglet Finances épuré (3 sections) & analyse par tags",
      "rm.finance.body": "Onglet Finances clairement structuré en 3 sections (Aperçu, Budgets & frais fixes, Analyse), navigation rapide par période ainsi que filtre et analyse par tags (p. ex. personnes, projets ou privé/pro).",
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
      "p1.text": "Documents et base SQLite restent en local dans le stockage privé de l'app. Identifiants, jetons OAuth et hash du PIN résident exclusivement chiffrés dans le keystore matériel – complétés par le verrouillage fail-closed, le Privacy-Curtain et des logs de release silencieux.",
      "p2.title": "Aucun serveur, choix clair des sauvegardes",
      "p2.text": "Aucune inscription, aucun serveur CuraVault. Crée des sauvegardes complètes chiffrées AES-256-GCM en option (.cvbackup, PBKDF2-HMAC-SHA256) ou en ZIP standard (.zip) ainsi qu'un export d'urgence volontairement non chiffré – les fichiers temporaires sont nettoyés immédiatement et au démarrage.",
      "p3.title": "100 % gratuit, sans pub & sans pistage",
      "p3.text": "Toutes les fonctions de CuraVault sont et restent 100 % gratuites et sans publicité – sans SDK d'analyse, identifiant publicitaire ni cookie. Si tu le souhaites, tu peux soutenir le développement indépendant par un pourboire facultatif (Tip Jar via Google Play Billing).",
      "p4.title": "IA locale sans « appel à la maison »",
      "p4.text": "L'IA locale optionnelle (p. ex. Qwen 2.5) n'est pas un agent IA et n'a aucun accès réseau, terminal ou outil. Après le téléchargement unique, elle fonctionne totalement isolée dans la sandbox locale.",
      "faq.title": "Questions fréquentes : fonctions, finances, reconnaissance locale, sécurité & coûts",
      "faq1.q": "Quelles devises et langues CuraVault prend-il en charge ?",
      "faq1.a": "CuraVault propose 10 devises principales au choix (CHF, EUR, USD, GBP, CAD, AUD, SEK, NOK, DKK, PLN) avec des taux indicatifs hors ligne personnalisables ainsi que 4 langues (DE, FR, IT, EN). L'application fonctionne ainsi 100 % hors ligne dans l'espace DACH et à l'international – avec en plus les QR-factures suisses et l'import CAMT.053.",
      "faq2.q": "Puis-je utiliser CuraVault en mode documents uniquement – et quels formats sont pris en charge ?",
      "faq2.a": "Oui. En mode documents uniquement (au choix dès le démarrage ou à tout moment dans les réglages), tu masques complètement la section finances et budgets. CuraVault gère PDF (avec saisie de mot de passe dans la visionneuse), JPG, PNG, HEIC/HEIF ainsi que CSV et CAMT.053 avec anti-doublon SHA-256, OCR local, recherche plein texte FTS5 fluide et streaming en isolate d'arrière-plan pour les grandes archives.",
      "faq3.q": "Comment fonctionnent les sauvegardes complètes (.cvbackup / .zip) et l'export d'urgence ouvert ?",
      "faq3.a": "Pour les sauvegardes complètes, tu choisis librement entre une archive protégée par mot de passe et chiffrée AES-256-GCM (.cvbackup avec PBKDF2-HMAC-SHA256) ou un fichier ZIP standard non chiffré (.zip), généré en streaming dans un isolate d'arrière-plan même pour de grandes archives. L'export d'urgence ouvert (et le ZIP fiscal) est volontairement un ZIP standard non chiffré pour un accès durable sans application. Les fichiers temporaires d'export sont nettoyés aussitôt après l'export et au démarrage de l'app.",
      "faq4.q": "Comment fonctionne la sync avec un NAS Synology/QNAP (SMB, WebDAV-TLS, FTPES) et mon cloud ?",
      "faq4.a": "CuraVault se connecte directement – sans serveur CuraVault – via SMB, WebDAV-TLS (vérification stricte des certificats pour serveurs publics ; certificats auto-signés uniquement en réseau local ou par opt-in explicite), FTPES (TLS explicite port 21 / FTPS implicite port 990, aucun FTP en clair) ainsi qu'à ton propre compte Google Drive ou OneDrive.",
      "faq5.q": "Comment CuraVault protège-t-il mes identifiants, jetons et l'application elle-même ?",
      "faq5.a": "Tes identifiants (mots de passe NAS, WebDAV et FTPES), jetons OAuth et le hash du code PIN résident exclusivement chiffrés dans le keystore matériel de l'appareil et ne sont jamais exportés dans SQLite ni dans les sauvegardes. Le verrouillage fail-closed (biométrie/PIN), le Privacy-Curtain sombre automatique dans le sélecteur d'apps et les logs de release réduits au silence protègent tes données sur l'appareil.",
      "faq6.q": "L'IA locale optionnelle (p. ex. Qwen 2.5) peut-elle envoyer des données à distance ?",
      "faq6.a": "Non. Le modèle de langage sur l'appareil n'est pas un agent IA et ne dispose d'aucun accès réseau, terminal ou outil. Après le téléchargement unique et facultatif du modèle, le traitement s'exécute totalement isolé dans la sandbox locale sans connexion sortante.",
      "faq7.q": "Comment est organisé l'onglet Finances – et à quoi sert l'analyse par tags ?",
      "faq7.a": "L'onglet Finances épuré s'articule en 3 sections (Aperçu, Budgets & frais fixes, Analyse) avec une navigation rapide par période. Grâce au filtre et à l'analyse par tags, tu évalues tes dépenses librement selon tes propres tags – idéal p. ex. par personne, par projet ou pour séparer privé et professionnel.",
      "faq8.q": "Comment fonctionnent l'OCR et la lecture de relevés bancaires – et en cas de mise en page différente ?",
      "faq8.a": "L'OCR et la lecture de relevés fonctionnent 100 % en local sur ton appareil, sans serveur cloud. Comme la mise en page des justificatifs et relevés varie selon les banques et fournisseurs, tu peux corriger directement d'un geste les montants ou écritures reconnus en cas d'écart.",
      "faq9.q": "CuraVault est-il vraiment 100 % gratuit – et comment fonctionne le Tip Jar ?",
      "faq9.a": "Oui. Toutes les fonctions de CuraVault sont et restent 100 % gratuites et sans publicité – sans abonnement ni paywall. Si tu le souhaites, tu peux soutenir le développement indépendant par un pourboire facultatif (Tip Jar via Google Play Billing). Les paiements passent exclusivement par Google Play Billing ; CuraVault ne reçoit aucune donnée de paiement.",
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
      "meta.description": "CuraVault (v1.0.5) su Google Play: la tua cassaforte privata per documenti, contratti & ricevute – con modalità solo documenti, 10 valute principali & tassi offline, PDF/JPG/PNG/HEIC/CSV/CAMT.053, ricerca FTS5 & backup .cvbackup crittografati AES-256-GCM opzionali.",
      "a11y.skip": "Vai al contenuto",
      "a11y.menu": "Apri il menu",
      "a11y.lang": "Scegli la lingua",
      "nav.features": "Funzioni",
      "nav.storage": "Archiviazione & Sync",
      "nav.voting": "Roadmap & Voti",
      "nav.privacy": "Privacy",
      "nav.contact": "Contatto",
      "hero.eyebrow": "v1.0.5 · Ora su Google Play · Offline-First",
      "hero.title": "La tua cassaforte privata per documenti & finanze – <span class=\"accent\">100 % offline.</span>",
      "hero.lead": "La tua cassaforte privata per documenti, contratti & ricevute – in modalità solo documenti completamente senza sezione finanziaria oppure con finanze & budget opzionali. 10 valute principali (CHF, EUR, USD, GBP, …) con tassi indicativi offline personalizzabili, 4 lingue (DE/FR/IT/EN) e backup completi crittografati AES-256-GCM opzionali.",
      "badge.aes": "Keystore hardware & AES-256-GCM",
      "badge.docmode": "Modalità solo documenti",
      "badge.currency": "10 valute · DE/FR/IT/EN",
      "badge.privacy": "Nessun cloud forzato · Nessun tracciamento",
      "cta.play": "Scarica su Google Play",
      "cta.feature": "Roadmap & votazione idee",
      "features.kicker": "Funzioni · v1.0.5",
      "features.title": "Tutto ciò che ti serve. Niente che ti spii.",
      "features.lead": "Usa CuraVault in modalità solo documenti come puro archivio privato per documenti, contratti e ricevute – oppure attiva anche la panoramica completa di finanze e budget. 100 % in locale.",
      "f1.title": "Sicurezza app & Keystore hardware",
      "f1.text": "Credenziali, token OAuth e hash del PIN risiedono esclusivamente crittografati nel keystore hardware del dispositivo – mai in SQLite né nei backup. Blocco app fail-closed, Privacy-Curtain e log di release silenziati proteggono il tuo dispositivo.",
      "f2.title": "Modalità solo documenti & primo avvio",
      "f2.text": "Nascondi completamente l'area finanze e budget: scegli al primo avvio o in qualsiasi momento con un interruttore tra « Completo » e « Modalità solo documenti » – ideale come pura cassaforte per documenti, contratti e ricevute.",
      "f3.title": "10 valute principali & 4 lingue",
      "f3.text": "Scegli liberamente la tua valuta principale tra CHF, EUR, USD, GBP, CAD, AUD, SEK, NOK, DKK e PLN con tassi indicativi offline personalizzabili – completamente localizzata in 4 lingue (DE, FR, IT, EN).",
      "f4.title": "PDF, HEIC/HEIF, CAMT.053 & OCR",
      "f4.text": "Importa PDF (con finestra password integrata nel visualizzatore), JPG, PNG, HEIC/HEIF nonché CSV & CAMT.053 con anti-duplicati SHA-256. OCR sul dispositivo, lettura degli estratti conto e QR svizzero girano 100 % in locale senza server cloud – in caso di layout diversi correggi importi e movimenti con un tocco.",
      "f5.title": "Ricerca FTS5 & streaming fluido",
      "f5.text": "Ricerca full-text FTS5 velocissima, streaming in isolate in background per grandi archivi, modifica multipla in archivio, scorrimento a destra per segnare pagate le fatture aperte e riconoscimento del numero cliente.",
      "f6.title": "Scheda Finanze, analisi tag & fornitori DACH",
      "f6.text": "Scheda Finanze ordinata in 3 aree (Panoramica, Budget & costi fissi, Analisi), navigazione rapida dei periodi nonché filtro & analisi per tag (es. per persone, progetti o privato/lavoro) – più estratti bancari e di carte con controllo saldo, fornitori CH/DACH e protezione anti-doppio conteggio.",
      "f7.title": "Backup completi AES-256-GCM & Sync",
      "f7.text": "Backup completi a scelta crittografati AES-256-GCM con password (.cvbackup, PBKDF2-HMAC-SHA256) oppure come ZIP standard (.zip) – in locale, su Google Drive/OneDrive o tramite SMB, WebDAV-TLS & FTPES.",
      "f8.title": "Export di emergenza aperto & ZIP fiscale",
      "f8.text": "L'export di emergenza aperto e lo ZIP fiscale sono creati volutamente come ZIP standard non crittografati – per un accesso duraturo senza app. I file temporanei di esportazione vengono ripuliti automaticamente.",
      "f9.title": "IA locale",
      "f9.text": "Modello linguistico opzionale sul dispositivo (SLM) per riassunti intelligenti – completamente isolato, senza che i dati lascino il dispositivo.",
      "beta": "BETA",
      "mock.alt": "Anteprima dell'app CuraVault",
      "mock.offline": "100 % Offline",
      "mock.search": "Ricerca FTS5: ricevute & PDF …",
      "mock.overview": "Panoramica · 10 valute",
      "mock.checked": "Tassi offline ✓",
      "mock.sub": "CHF, EUR, USD, GBP & altre 6 · 100 % locale",
      "mock.recent": "Ultime ricevute & contratti",
      "mock.item1": "Cassa malati · Aperta",
      "mock.meta1": "N° cliente · Scorri = Pagata",
      "mock.item2": "Garanzia · Laptop Pro",
      "mock.meta2": "HEIC/PDF · Garanzia 24M",
      "mock.item3": "Backup (.cvbackup)",
      "mock.meta3": "AES-256-GCM opzionale · Streaming",
      "mock.tabs.label": "Scegli vista app",
      "mock.tab.overview": "Panoramica",
      "mock.tab.statement": "Estratto conto",
      "mock.tab.vault": "Cassaforte",
      "mock.st.title": "Finanze & carta · EUR / CHF",
      "mock.st.verified": "Anti-doppio ✓",
      "mock.st.sub": "CSV, CAMT.053 & PDF · Costi fissi",
      "mock.st.tx": "Transazioni & costi fissi",
      "mock.st.m1": "Affitto & spese",
      "mock.st.c1": "Costi fissi · Attivo rilevato",
      "mock.st.m2": "FFS / Treno · QR svizzero",
      "mock.st.c2": "Mobilità · Tasso offline CHF→EUR",
      "mock.st.m3": "Abbonamento streaming",
      "mock.st.c3": "Costi fissi · Concluso rilevato",
      "mock.v.title": "Modalità solo documenti",
      "mock.v.bio": "Finanze nascoste ✓",
      "mock.v.count": "148 documenti",
      "mock.v.backup": "PDF, JPG, PNG, HEIC/HEIF · FTS5",
      "mock.v.folders": "Cassaforte & backup completo",
      "mock.v.f1": "Contratti & assicurazioni",
      "mock.v.f1m": "PDF con password · FTS5-OCR",
      "mock.v.f2": "ZIP emergenza & tasse",
      "mock.v.f2m": "42 ricevute · ZIP aperto senza app",
      "mock.v.f3": "Backup (.cvbackup)",
      "mock.v.f3m": "AES-256-GCM opzionale · Locale / NAS",
      "why.kicker": "Perché CuraVault?",
      "storage.kicker": "Archiviazione & Sync",
      "storage.title": "Decidi tu dove risiedono i tuoi dati",
      "storage.lead": "Dalla cassaforte 100 % isolata sullo smartphone ai backup completi .cvbackup crittografati AES-256-GCM opzionali fino alla sincronizzazione diretta con NAS via SMB, WebDAV-TLS & FTPES – sempre senza server CuraVault.",
      "st1.badge": "Predefinito",
      "st1.title": "100 % Locale & Keystore hardware",
      "st1.text": "Tutti i documenti, i testi OCR e il database SQLite restano in locale nello spazio privato dell'app. Credenziali, token OAuth e hash del PIN risiedono esclusivamente crittografati nel keystore hardware del dispositivo.",
      "st2.badge": ".cvbackup & .zip",
      "st2.title": "Backup AES-256-GCM & export di emergenza aperto",
      "st2.text": "Backup completi a scelta protetti da password con AES-256-GCM (.cvbackup, PBKDF2-HMAC-SHA256) oppure come ZIP standard (.zip) con streaming in isolate in background – più export di emergenza & ZIP fiscale volutamente non crittografati.",
      "st3.badge": "SMB · WebDAV-TLS · FTPES",
      "st3.title": "NAS personale / Cloud privato (Synology, QNAP, Nextcloud)",
      "st3.text": "Sync diretta all'orario giornaliero scelto e backup sul tuo NAS via SMB, WebDAV-TLS (verifica rigorosa dei certificati; autofirmati solo in rete locale o con opt-in) o FTPES (TLS porta 21 / FTPS porta 990 – nessun FTP in chiaro).",
      "st4.badge": "Opzionale",
      "st4.title": "Il tuo cloud (Google Drive & OneDrive)",
      "st4.text": "Salva i backup completi crittografati AES-256-GCM opzionali su Google Drive oppure condividi/sincronizza con il tuo account OneDrive – i token OAuth restano nel keystore hardware, senza server intermedi CuraVault.",
      "why.lead": "Progettata per l'area DACH e internazionale: ordine tra documenti e finanze opzionali – senza gestione server e senza cloud esterni.",
      "why1.tag": "Modalità solo documenti · Nessun server",
      "why1.title": "L'alternativa a Paperless per Android – con modalità solo documenti",
      "why1.text": "Vuoi un archivio privato per documenti, contratti e ricevute senza NAS, Docker né sezione finanziaria? Attiva al primo avvio o in qualsiasi momento nelle impostazioni la modalità solo documenti e nascondi completamente l'area finanze e budget.",
      "why1.b1": "Area finanze & budget completamente nascondibile con un interruttore",
      "why1.b2": "Ricerca full-text FTS5 fluida & streaming in isolate per grandi archivi",
      "why1.b3": "Backup .cvbackup crittografati AES-256-GCM opzionali & ZIP di emergenza aperto",
      "why2.tag": "Tutti i formati · 100 % offline",
      "why2.title": "PDF (anche protetti da password), HEIC/HEIF & CAMT.053 senza cloud",
      "why2.text": "Importa PDF (con finestra password direttamente nel visualizzatore), JPG, PNG, HEIC/HEIF nonché CSV & CAMT.053 con anti-duplicati SHA-256 oppure scansiona le ricevute. OCR, QR svizzero, modifica multipla e scorrimento per pagare funzionano 100 % offline.",
      "why2.b1": "PDF (dialogo password integrato), JPG, PNG, HEIC/HEIF, CSV & CAMT.053",
      "why2.b2": "OCR locale, QR svizzero, riconoscimento numero cliente & modifica multipla",
      "why2.b3": "100 % gratuita & senza pubblicità (Tip Jar opzionale), senza registrazione né abbonamento",
      "why3.tag": "10 valute · 4 lingue",
      "why3.title": "10 valute principali & sicurezza rafforzata per DACH e internazionale",
      "why3.text": "Scegli tra CHF, EUR, USD, GBP, CAD, AUD, SEK, NOK, DKK e PLN con tassi indicativi offline personalizzabili – completamente in DE, FR, IT e EN. Le credenziali restano nel keystore hardware con blocco fail-closed, Privacy-Curtain, FTPES & WebDAV-TLS.",
      "why3.b1": "10 valute principali con tassi indicativi offline & 4 lingue",
      "why3.b2": "Fornitori CH/DACH & protezione anti-doppio conteggio (conto & carta)",
      "why3.b3": "Keystore hardware, blocco fail-closed, Privacy-Curtain & FTPES/WebDAV-TLS",
      "voting.kicker": "Roadmap & Community",
      "voting.title": "Roadmap & votazione idee",
      "voting.lead": "Scopri cosa è già stato realizzato nella v1.0.5, cosa è pianificato per la v1.1 – e vota con 👍 su GitHub le prossime funzioni.",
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
      "status.released.v105": "Realizzata (v1.0.5)",
      "roadmap.label.v11": "Roadmap · v1.1",
      "roadmap.label.v105": "Release · v1.0.5",
      "rm.subcat.title": "Sottocategorie (2 livelli)",
      "rm.subcat.body": "Categorie principali con sottocategorie dedicate (2 livelli) per un'organizzazione ancora più precisa di documenti, contratti e finanze – pianificato per v1.1.",
      "rm.security.title": "Backup AES-256-GCM (.cvbackup) & hardening sicurezza",
      "rm.security.body": "Backup completi AES-256-GCM protetti da password opzionali (.cvbackup, PBKDF2-HMAC-SHA256), keystore hardware per credenziali/token/hash PIN, blocco fail-closed, Privacy-Curtain, FTPES, WebDAV-TLS e log di release silenziati.",
      "rm.formats.title": "Ricerca FTS5, streaming & HEIC/HEIF / CAMT.053 / PDF con password",
      "rm.formats.body": "Ricerca full-text FTS5 fluida e streaming in isolate in background per grandi archivi, più supporto HEIC/HEIF, CAMT.053 e dialogo password per PDF protetti nel visualizzatore.",
      "rm.currencies.title": "10 valute principali, 4 lingue & modalità solo documenti",
      "rm.currencies.body": "CHF, EUR, USD, GBP, CAD, AUD, SEK, NOK, DKK & PLN con tassi indicativi offline personalizzabili, DE/FR/IT/EN e sezione finanze/budget completamente nascondibile.",
      "rm.finance.title": "Scheda Finanze ordinata (3 aree) & analisi per tag",
      "rm.finance.body": "Scheda Finanze strutturata in 3 aree (Panoramica, Budget & costi fissi, Analisi), navigazione rapida dei periodi e filtro & analisi per tag (es. persone, progetti o privato/lavoro).",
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
      "p1.text": "Documenti e database SQLite restano in locale nello spazio privato dell'app. Credenziali, token OAuth e hash del PIN risiedono esclusivamente crittografati nel keystore hardware – insieme a blocco app fail-closed, Privacy-Curtain e log di release silenziati.",
      "p2.title": "Nessun server, scelta chiara per i backup",
      "p2.text": "Nessuna registrazione, nessun server CuraVault. Crea backup completi crittografati AES-256-GCM opzionali (.cvbackup, PBKDF2-HMAC-SHA256) oppure ZIP standard (.zip) e un export di emergenza volutamente non crittografato – i file temporanei sono ripuliti subito e all'avvio.",
      "p3.title": "100 % gratuita, senza pubblicità & senza tracciamento",
      "p3.text": "Tutte le funzioni di CuraVault sono e restano 100 % gratuite e prive di pubblicità – senza SDK di analisi, ID pubblicitari né cookie. Chi desidera può sostenere lo sviluppo indipendente con una mancia facoltativa (Tip Jar tramite Google Play Billing).",
      "p4.title": "IA locale senza invio di dati",
      "p4.text": "L'IA locale opzionale (es. Qwen 2.5) non è un agente IA e non ha alcun accesso a rete, terminale o strumenti. Dopo il download unico opera completamente isolata nella sandbox locale.",
      "faq.title": "Domande frequenti su funzioni, finanze, riconoscimento locale, sicurezza & costi",
      "faq1.q": "Quali valute e lingue supporta CuraVault?",
      "faq1.a": "CuraVault supporta 10 valute principali a scelta (CHF, EUR, USD, GBP, CAD, AUD, SEK, NOK, DKK, PLN) con tassi indicativi offline personalizzabili e 4 lingue (DE, FR, IT, EN). Così l'app funziona 100 % offline nell'area DACH e a livello internazionale – con QR-fatture svizzere e import CAMT.053 integrati.",
      "faq2.q": "Posso usare CuraVault in modalità solo documenti – e quali formati sono supportati?",
      "faq2.a": "Sì. In modalità solo documenti (selezionabile al primo avvio o in qualsiasi momento nelle impostazioni) nascondi completamente la sezione finanze e budget. CuraVault gestisce PDF (con finestra password nel visualizzatore), JPG, PNG, HEIC/HEIF nonché CSV e CAMT.053 con anti-duplicati SHA-256, OCR locale, ricerca full-text FTS5 fluida e streaming in isolate in background per grandi archivi.",
      "faq3.q": "Come funzionano i backup completi (.cvbackup / .zip) e l'export di emergenza aperto?",
      "faq3.a": "Per i backup completi scegli liberamente tra un archivio protetto da password e crittografato AES-256-GCM (.cvbackup con PBKDF2-HMAC-SHA256) oppure un file ZIP standard non crittografato (.zip), gestito in streaming nel background isolate anche per grandi archivi. L'export di emergenza aperto (come lo ZIP fiscale) è volutamente uno ZIP standard non crittografato per un accesso duraturo senza app. I file temporanei vengono eliminati subito dopo l'esportazione e all'avvio dell'app.",
      "faq4.q": "Come funziona la sincronizzazione con NAS Synology/QNAP (SMB, WebDAV-TLS, FTPES) e cloud personale?",
      "faq4.a": "CuraVault si collega direttamente – senza server CuraVault – tramite SMB, WebDAV-TLS (verifica rigorosa dei certificati per server pubblici; certificati autofirmati solo in rete locale o con opt-in esplicito), FTPES (TLS esplicito porta 21 / FTPS implicito porta 990, nessun FTP in chiaro) e al tuo account Google Drive o OneDrive.",
      "faq5.q": "Come protegge CuraVault le mie credenziali, i token e l'app stessa?",
      "faq5.a": "Credenziali (password NAS, WebDAV e FTPES), token OAuth e l'hash del PIN di blocco risiedono esclusivamente crittografati nel keystore hardware del dispositivo e non vengono mai esportati in SQLite né nei backup. Inoltre il blocco app fail-closed (biometria/PIN), il Privacy-Curtain scuro automatico nel selettore app e i log di release silenziati proteggono i tuoi dati sul dispositivo.",
      "faq6.q": "L'IA locale opzionale (es. Qwen 2.5) può trasmettere dati all'esterno?",
      "faq6.a": "No. Il modello linguistico sul dispositivo non è un agente IA e non possiede accesso alla rete, al terminale né a strumenti esterni. Dopo il download unico e facoltativo del modello, l'elaborazione avviene interamente isolata nella sandbox locale senza connessioni in uscita.",
      "faq7.q": "Com'è strutturata la scheda Finanze – e a cosa serve l'analisi per tag?",
      "faq7.a": "La scheda Finanze ordinata si divide in 3 aree (Panoramica, Budget & costi fissi, Analisi) con navigazione rapida dei periodi. Con filtro e analisi per tag puoi valutare le spese in modo flessibile in base ai tuoi tag – ideale ad es. per persone, progetti o privato/lavoro.",
      "faq8.q": "Come funzionano OCR e lettura degli estratti conto – e cosa succede con layout diversi?",
      "faq8.a": "OCR e lettura degli estratti conto girano 100 % in locale sul tuo dispositivo senza server cloud. Poiché ricevute ed estratti bancari possono avere layout molto diversi a seconda del fornitore, puoi correggere con un tocco importi e movimenti riconosciuti in caso di differenze.",
      "faq9.q": "CuraVault è davvero completamente gratuita – e come funziona il Tip Jar?",
      "faq9.a": "Sì. Tutte le funzioni di CuraVault sono e restano 100 % gratuite e senza pubblicità – senza abbonamenti né paywall. Se vuoi, puoi sostenere lo sviluppo indipendente in modo facoltativo con una mancia volontaria (Tip Jar tramite Google Play Billing). I pagamenti sono gestiti esclusivamente da Google Play Billing; CuraVault non riceve alcun dato di pagamento.",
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
      "meta.description": "CuraVault (v1.0.5) on Google Play: your private document, contract & receipt vault – with Documents-Only mode, 10 primary currencies & offline reference rates, PDF/JPG/PNG/HEIC/CSV/CAMT.053, FTS5 full-text search & optional AES-256-GCM encrypted .cvbackup full backups.",
      "a11y.skip": "Skip to content",
      "a11y.menu": "Open menu",
      "a11y.lang": "Choose language",
      "nav.features": "Features",
      "nav.storage": "Storage & Sync",
      "nav.voting": "Roadmap & Voting",
      "nav.privacy": "Privacy",
      "nav.contact": "Contact",
      "hero.eyebrow": "v1.0.5 · Now on Google Play · Offline-First",
      "hero.title": "Your private document & finance vault – <span class=\"accent\">100% offline.</span>",
      "hero.lead": "Your private document, contract & receipt vault – run in Documents-Only mode with finances completely hidden, or enable full finance & budget tracking anytime. 10 primary currencies (CHF, EUR, USD, GBP, …) with customizable offline reference rates, 4 languages (DE/FR/IT/EN) and optional AES-256-GCM encrypted full backups.",
      "badge.aes": "Hardware Keystore & AES-256-GCM",
      "badge.docmode": "Documents-Only Mode",
      "badge.currency": "10 currencies · DE/FR/IT/EN",
      "badge.privacy": "No forced cloud · No tracking",
      "cta.play": "Get it on Google Play",
      "cta.feature": "Roadmap & feature voting",
      "features.kicker": "Features · v1.0.5",
      "features.title": "Everything you need. Nothing that spies on you.",
      "features.lead": "Use CuraVault in Documents-Only mode purely as a private document, contract and receipt vault – or turn on full finance & budget tracking whenever you want. 100% local.",
      "f1.title": "Hardened App Security & Keystore",
      "f1.text": "Credentials, OAuth tokens and your app-lock PIN hash live exclusively encrypted in the device hardware keystore – never in SQLite or backups. Protected further by fail-closed app lock, privacy curtain and silenced release logs.",
      "f2.title": "Documents-Only Mode & First Launch",
      "f2.text": "Hide the finance & budget section completely: choose between “Complete” and “Documents-Only Mode” on first launch or anytime via a single toggle – ideal as a pure document, contract and receipt vault.",
      "f3.title": "10 Primary Currencies & 4 Languages",
      "f3.text": "Freely pick your primary currency from CHF, EUR, USD, GBP, CAD, AUD, SEK, NOK, DKK and PLN with customizable offline reference rates – fully localized in 4 languages (DE, FR, IT, EN).",
      "f4.title": "PDF, HEIC/HEIF, CAMT.053 & OCR",
      "f4.text": "Import PDF (including an in-viewer password prompt), JPG, PNG, HEIC/HEIF plus CSV & CAMT.053 with SHA-256 duplicate protection. On-device OCR, statement parsing and Swiss QR run 100% locally without cloud servers – if a layout varies, you can correct recognised amounts or entries anytime with a tap.",
      "f5.title": "FTS5 Full-Text Search & Streaming",
      "f5.text": "Smooth FTS5 full-text search, background-isolate streaming for large archives, archive batch editing, swipe right to mark open bills as paid and automatic customer-number detection.",
      "f6.title": "Finances Tab, Tag Analytics & DACH Providers",
      "f6.text": "Clean 3-section Finances tab (Overview, Budgets & Recurring, Analytics), fast period navigation plus tag filter & tag breakdown (e.g. by person, project or personal/business) – alongside bank & credit card statements with balance checks, CH/DACH provider recognition and double-count protection.",
      "f7.title": "AES-256-GCM Full Backups & Sync",
      "f7.text": "Full backups optionally password-protected with AES-256-GCM (.cvbackup, PBKDF2-HMAC-SHA256) or as standard ZIP (.zip) – locally, to Google Drive/OneDrive or via SMB, WebDAV-TLS & FTPES.",
      "f8.title": "Open Emergency & Tax ZIP Export",
      "f8.text": "The open emergency export and tax ZIP are intentionally created as unencrypted standard ZIP archives – ensuring long-term access without the app. Temporary export files are cleaned up automatically.",
      "f9.title": "Local AI",
      "f9.text": "Optional on-device small language model (SLM) for smart summaries – completely isolated, without your data ever leaving the device.",
      "beta": "BETA",
      "mock.alt": "CuraVault app preview",
      "mock.offline": "100% Offline",
      "mock.search": "FTS5 full-text: receipts & PDFs …",
      "mock.overview": "Overview · 10 currencies",
      "mock.checked": "Offline rates ✓",
      "mock.sub": "CHF, EUR, USD, GBP & 6 more · 100% local",
      "mock.recent": "Recent receipts & contracts",
      "mock.item1": "Health insurance · Open",
      "mock.meta1": "Customer ID · Swipe = Paid",
      "mock.item2": "Warranty · Laptop Pro",
      "mock.meta2": "HEIC/PDF · 24M warranty",
      "mock.item3": "Full backup (.cvbackup)",
      "mock.meta3": "Optional AES-256-GCM · Streaming",
      "mock.tabs.label": "Choose app view",
      "mock.tab.overview": "Overview",
      "mock.tab.statement": "Statement",
      "mock.tab.vault": "Vault",
      "mock.st.title": "Finances & card · EUR / CHF",
      "mock.st.verified": "No double-count ✓",
      "mock.st.sub": "CSV, CAMT.053 & PDF · Recurring",
      "mock.st.tx": "Transactions & recurring costs",
      "mock.st.m1": "Rent & utilities",
      "mock.st.c1": "Recurring · Active detected",
      "mock.st.m2": "SBB / Rail · Swiss QR",
      "mock.st.c2": "Mobility · Offline rate CHF→EUR",
      "mock.st.m3": "Streaming plan",
      "mock.st.c3": "Recurring · Ended detected",
      "mock.v.title": "Documents-Only Mode",
      "mock.v.bio": "Finances hidden ✓",
      "mock.v.count": "148 documents",
      "mock.v.backup": "PDF, JPG, PNG, HEIC/HEIF · FTS5",
      "mock.v.folders": "Vault & full backup",
      "mock.v.f1": "Contracts & insurance",
      "mock.v.f1m": "Password PDF viewer · FTS5-OCR",
      "mock.v.f2": "Emergency & tax ZIP",
      "mock.v.f2m": "42 receipts · Open ZIP, no app",
      "mock.v.f3": "Full backup (.cvbackup)",
      "mock.v.f3m": "Optional AES-256-GCM · Local / NAS",
      "why.kicker": "Why CuraVault?",
      "storage.kicker": "Storage & Sync",
      "storage.title": "You decide where your data lives",
      "storage.lead": "From a 100% isolated phone vault and optional AES-256-GCM encrypted .cvbackup full backups to direct NAS sync via SMB, WebDAV-TLS & FTPES – always without CuraVault servers.",
      "st1.badge": "Default",
      "st1.title": "100% Local & Hardware Keystore",
      "st1.text": "All documents, OCR text and the SQLite database stay locally inside private app storage. Credentials, OAuth tokens and your PIN hash live exclusively encrypted in the device hardware keystore.",
      "st2.badge": ".cvbackup & .zip",
      "st2.title": "AES-256-GCM Full Backup & Open Emergency Export",
      "st2.text": "Full backups optionally password-protected with AES-256-GCM (.cvbackup, PBKDF2-HMAC-SHA256) or as standard ZIP (.zip) via background-isolate streaming – plus intentionally unencrypted emergency & tax ZIP exports with no app lock-in.",
      "st3.badge": "SMB · WebDAV-TLS · FTPES",
      "st3.title": "Own NAS / Private Cloud (Synology, QNAP, Nextcloud)",
      "st3.text": "Direct sync at your chosen daily schedule and full backups to your NAS via SMB, WebDAV-TLS (strict cert validation; self-signed only on local networks or via opt-in) or FTPES (port 21 explicit TLS / port 990 implicit FTPS – no plaintext FTP).",
      "st4.badge": "Optional",
      "st4.title": "Your Own Cloud (Google Drive & OneDrive)",
      "st4.text": "Save optional AES-256-GCM encrypted full backups directly to Google Drive or share/sync with your own OneDrive account – OAuth tokens stay protected in the hardware keystore, with no CuraVault relay servers.",
      "why.lead": "Built for DACH and international users who want tidy documents and optional finances – without server maintenance and without third-party clouds.",
      "why1.tag": "Documents-Only Mode · No server",
      "why1.title": "The Paperless alternative for Android – with Documents-Only Mode",
      "why1.text": "Want a private archive for documents, contracts and receipts without a NAS, Docker or finance clutter? Turn on Documents-Only Mode on first launch or anytime in settings to hide the entire finance & budget section.",
      "why1.b1": "Finance & budget section completely hideable with one toggle",
      "why1.b2": "Smooth FTS5 full-text search & background-isolate streaming for large archives",
      "why1.b3": "Optional AES-256-GCM encrypted .cvbackup backups & open emergency ZIP",
      "why2.tag": "All formats · 100% offline",
      "why2.title": "PDF (including password-protected), HEIC/HEIF & CAMT.053 without forced cloud",
      "why2.text": "Import PDF (with in-viewer password prompt), JPG, PNG, HEIC/HEIF plus CSV & CAMT.053 with SHA-256 duplicate protection, or scan paper receipts directly. OCR, Swiss QR, batch editing and swipe-to-pay run 100% offline.",
      "why2.b1": "PDF (in-viewer password prompt), JPG, PNG, HEIC/HEIF, CSV & CAMT.053",
      "why2.b2": "On-device OCR, Swiss QR, customer-ID detection & archive batch editing",
      "why2.b3": "100% free & ad-free (optional Tip Jar), no sign-up, no subscription",
      "why3.tag": "10 currencies · 4 languages",
      "why3.title": "10 primary currencies & hardened security for DACH & worldwide",
      "why3.text": "Choose from CHF, EUR, USD, GBP, CAD, AUD, SEK, NOK, DKK and PLN with customizable offline reference rates – fully in DE, FR, IT and EN. Credentials stay in the hardware keystore, protected by fail-closed app lock, privacy curtain, FTPES & WebDAV-TLS.",
      "why3.b1": "10 primary currencies with customizable offline reference rates & 4 languages",
      "why3.b2": "CH/DACH provider recognition & bank/credit-card double-count protection",
      "why3.b3": "Hardware keystore, fail-closed app lock, privacy curtain & FTPES/WebDAV-TLS",
      "voting.kicker": "Roadmap & Community",
      "voting.title": "Roadmap & live feature voting",
      "voting.lead": "See what is already shipped in v1.0.5, what is planned for v1.1 – and vote with 👍 on GitHub for upcoming features.",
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
      "status.released.v105": "Released (v1.0.5)",
      "roadmap.label.v11": "Roadmap · v1.1",
      "roadmap.label.v105": "Release · v1.0.5",
      "rm.subcat.title": "Subcategories (2 levels)",
      "rm.subcat.body": "Custom top-level categories with nested subcategories (2 levels) for even finer document, contract and finance organization – planned for v1.1.",
      "rm.security.title": "AES-256-GCM full backups (.cvbackup) & security hardening",
      "rm.security.body": "Optional password-protected AES-256-GCM full backups (.cvbackup, PBKDF2-HMAC-SHA256), hardware keystore for credentials/tokens/PIN hash, fail-closed app lock, privacy curtain, FTPES, WebDAV-TLS and silenced release logs.",
      "rm.formats.title": "FTS5 full-text search, streaming & HEIC/HEIF / CAMT.053 / password PDFs",
      "rm.formats.body": "Smooth FTS5 full-text search and background-isolate streaming for large archives plus support for HEIC/HEIF, CAMT.053 and password-protected PDFs right inside the viewer.",
      "rm.currencies.title": "10 primary currencies, 4 languages & Documents-Only Mode",
      "rm.currencies.body": "CHF, EUR, USD, GBP, CAD, AUD, SEK, NOK, DKK & PLN with customizable offline reference rates, DE/FR/IT/EN localization and a completely hideable finance/budget section.",
      "rm.finance.title": "Streamlined Finances tab (3 sections) & tag analytics",
      "rm.finance.body": "Clearly structured Finances tab with Overview, Budgets & Recurring, and Analytics, fast period navigation plus tag filter & tag breakdown (e.g. by person, project or personal/business).",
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
      "p1.text": "Documents and SQLite stay locally inside private app storage. Credentials, OAuth tokens and your PIN hash live exclusively encrypted in the device hardware keystore – alongside fail-closed app lock, privacy curtain and silenced release logs.",
      "p2.title": "No servers, clear backup choice",
      "p2.text": "No sign-up, no CuraVault servers. Create full backups optionally encrypted with AES-256-GCM (.cvbackup, PBKDF2-HMAC-SHA256) or as standard ZIP (.zip), plus an intentionally unencrypted emergency export – temporary files are cleaned up immediately and on startup.",
      "p3.title": "100% free, ad-free & no tracking",
      "p3.text": "All CuraVault features are and remain 100% free and ad-free – with no analytics SDKs, advertising IDs or cookies. If you like, you can optionally support independent development with a voluntary tip (Tip Jar via Google Play Billing).",
      "p4.title": "Local AI that never calls home",
      "p4.text": "The optional on-device AI (e.g. Qwen 2.5) is not an AI agent and has no network, terminal or tool access. After the one-time download it runs completely isolated in the local sandbox.",
      "faq.title": "FAQ: Features, finances, local recognition, security & pricing",
      "faq1.q": "Which currencies and languages does CuraVault support?",
      "faq1.a": "CuraVault supports 10 freely selectable primary currencies (CHF, EUR, USD, GBP, CAD, AUD, SEK, NOK, DKK, PLN) with customizable offline reference rates as well as 4 languages (DE, FR, IT, EN). That makes the app work 100% offline across DACH and internationally – with Swiss QR bills and CAMT.053 imports built in.",
      "faq2.q": "Can I use CuraVault in Documents-Only Mode – and which file formats are supported?",
      "faq2.a": "Yes. In Documents-Only Mode (selectable on first launch or anytime in settings), you hide the finance and budget section completely. CuraVault handles PDF (including an in-viewer password dialog), JPG, PNG, HEIC/HEIF plus CSV and CAMT.053 with SHA-256 duplicate protection, on-device OCR, smooth FTS5 full-text search and background-isolate streaming for large archives.",
      "faq3.q": "How do full backups (.cvbackup / .zip) and the open emergency export work?",
      "faq3.a": "For full backups, you choose freely between a password-protected, AES-256-GCM encrypted archive (.cvbackup using PBKDF2-HMAC-SHA256) or an unencrypted standard ZIP file (.zip) – streamed in a background isolate even for large archives. The open emergency export (and tax ZIP) is intentionally an unencrypted standard ZIP for long-term access without the app. Temporary export files are automatically deleted immediately after export and on app startup.",
      "faq4.q": "How does syncing with Synology/QNAP NAS (SMB, WebDAV-TLS, FTPES) and my own cloud work?",
      "faq4.a": "CuraVault connects directly – with no CuraVault servers – via SMB, WebDAV-TLS (strict certificate validation for public servers; self-signed certificates only on local networks or via explicit opt-in), FTPES (explicit TLS port 21 / implicit FTPS port 990, no plaintext FTP) as well as to your own Google Drive or OneDrive account.",
      "faq5.q": "How does CuraVault protect my credentials, tokens and the app itself?",
      "faq5.a": "Credentials (NAS, WebDAV and FTPES passwords), OAuth tokens and the app-lock PIN hash are stored exclusively encrypted in the device hardware keystore and are never exported into SQLite or backups. On-device privacy is further protected by the fail-closed app lock (biometrics/PIN), the automatic dark privacy curtain in the app switcher and silenced release logs.",
      "faq6.q": "Can the optional local AI (e.g. Qwen 2.5) call home?",
      "faq6.a": "No. The on-device small language model is not an AI agent and has no network, terminal or tool access. After the optional one-time model download, text processing runs completely isolated inside the local app sandbox with zero outgoing connections.",
      "faq7.q": "How is the Finances tab structured – and what is tag analytics good for?",
      "faq7.a": "The streamlined Finances tab is organized into 3 sections (Overview, Budgets & Recurring, Analytics) with fast period navigation. Using the tag filter and tag breakdown, you can analyze spending flexibly by your own tags – ideal e.g. by person, project or personal vs. business.",
      "faq8.q": "How do OCR and bank statement parsing work – and what if a layout differs?",
      "faq8.a": "OCR and statement parsing run 100% locally on your device without any cloud servers. Because receipts and bank statements can vary widely in layout across providers, any recognised amounts or transactions can be corrected directly with a single tap.",
      "faq9.q": "Is CuraVault really completely free – and how does the Tip Jar work?",
      "faq9.a": "Yes. All features of CuraVault are and remain 100% free and ad-free – with no subscription or paywall. If you want, you can optionally support independent development with a voluntary tip (Tip Jar via Google Play Billing). Payments are handled exclusively by Google Play Billing; CuraVault never receives any payment data.",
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
     Feature voting & Roadmap (v1.0.5 released + v1.1 planned + GitHub live)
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
      id: "rm-security-backup",
      status: "released",
      titleKey: "rm.security.title",
      bodyKey: "rm.security.body",
      statusTextKey: "status.released.v105",
      metaKey: "roadmap.label.v105",
      votable: false,
      match: /cvbackup|aes-?256-?gcm|ftpes|privacy-?curtain|keystore/i
    },
    {
      id: "rm-formats-fts5",
      status: "released",
      titleKey: "rm.formats.title",
      bodyKey: "rm.formats.body",
      statusTextKey: "status.released.v105",
      metaKey: "roadmap.label.v105",
      votable: false,
      match: /fts5|heic|heif|camt\.?053|passwort-?pdf/i
    },
    {
      id: "rm-currencies-docmode",
      status: "released",
      titleKey: "rm.currencies.title",
      bodyKey: "rm.currencies.body",
      statusTextKey: "status.released.v105",
      metaKey: "roadmap.label.v105",
      votable: false,
      match: /10\s*(haupt)?w[aä]hrung|nur-?dokumente-?modus|documents-?only/i
    },
    {
      id: "rm-finance-tags",
      status: "released",
      titleKey: "rm.finance.title",
      bodyKey: "rm.finance.body",
      statusTextKey: "status.released.v105",
      metaKey: "roadmap.label.v105",
      votable: false,
      match: /finanzen-?tab|tag-?auswertung|tag-?filter|tag\s*analytics/i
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
     Hero app preview image + interactive CSS mockup tabs (CSP-safe)
     ------------------------------------------------------------------------ */
  function initAppPreview() {
    var img = document.getElementById("app-preview-img");
    var tabs = document.getElementById("mock-tabs");
    if (!img) return;
    function show() {
      if (img.naturalWidth > 0) {
        img.classList.add("is-loaded");
        if (tabs) tabs.setAttribute("hidden", "");
      }
    }
    function hide() {
      img.classList.remove("is-loaded");
      img.setAttribute("hidden", "");
    }
    if (img.complete) {
      if (img.naturalWidth > 0) show();
      else hide();
    } else {
      img.addEventListener("load", show, { once: true });
      img.addEventListener("error", hide, { once: true });
    }
  }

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
    initAppPreview();
    initMockTabs();
    initReveal();
    initVoting();
    applyLang(detectLang(), false);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
