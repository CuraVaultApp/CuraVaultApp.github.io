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
      "hero.eyebrow": "Neu: v1.0.8 · Jetzt bei Google Play · Ohne Konto",
      "hero.title": "Schluss mit Papierkram und <span class=\"accent\">Rechnungs-Chaos.</span>",
      "hero.lead": "Fotografiere Rechnungen, Kassenbons und Verträge einfach ab – CuraVault sortiert alles automatisch, erinnert dich an Fristen sowie Garantien und zeigt dir, wofür dein Geld draufgeht. Alles bleibt privat auf deinem Handy, ganz ohne Konto, Cloud-Zwang oder Werbung.",
      "badge.ocr": "Scannen & automatisch sortieren",
      "badge.aes": "Privat & ohne Tracking",
      "badge.currency": "4 Sprachen · 10 Währungen",
      "badge.privacy": "Ohne Konto & ohne Cloud-Zwang",
      "cta.play": "Bei Google Play laden",
      "cta.screenshots": "Screenshots ansehen",
      "shots.kicker": "Einblicke · v1.0.8",
      "shots.title": "So sieht CuraVault in der Praxis aus",
      "shots.lead": "7 echte Einblicke in die aktuelle Version v1.0.8 – vom Startbildschirm über schnelles Abscannen, Suche und Finanzen bis zu deinen Budgets und Backups. Tippe auf ein Bild zum Vergrössern.",
      "shots.hint": "Wischen oder Pfeile nutzen · Tippen für Vollbild",
      "shots.prev": "Vorheriger Screenshot",
      "shots.next": "Nächster Screenshot",
      "shots.close": "Schliessen",
      "shots.region": "App-Screenshots",
      "shots.dots": "Screenshot direkt wählen",
      "shot1.title": "Alles Wichtige auf einen Blick",
      "shot1.desc": "Offene Rechnungen, Ausgaben dieses Monats und deine neuesten Belege – direkt auf deinem Handy.",
      "shot1.alt": "CuraVault Startbildschirm: Offene Rechnungen, Ausgaben dieses Monats und neueste Belege direkt auf dem Handy",
      "shot2.title": "Scannen statt abtippen",
      "shot2.desc": "Abfotografieren oder Datei teilen – Betrag, Datum und Absender werden automatisch erkannt, inkl. QR- & E-Rechnungen.",
      "shot2.alt": "CuraVault Scan-Ansicht: Betrag, Datum und Absender werden automatisch aus Rechnungen und Belegen erkannt",
      "shot3.title": "Jeden Beleg in Sekunden finden",
      "shot3.desc": "Volltextsuche über alle Dokumente, praktische Filter und Garantie-Erinnerungen – auch komplett offline.",
      "shot3.alt": "CuraVault Archiv: Volltextsuche über alle Dokumente, praktische Filter und Garantie-Erinnerungen offline",
      "shot4.title": "Sehen, wofür dein Geld draufgeht",
      "shot4.desc": "Importiere Bank- und Kartenauszüge, erkenne deine Monatsbilanz und sieh deine Ausgaben klar nach Kategorien.",
      "shot4.alt": "CuraVault Finanzen: Bank- und Kartenauszüge, Monatsbilanz und Ausgaben klar nach Kategorien",
      "shot5.title": "Budgets & Fixkosten im Griff",
      "shot5.desc": "Behalte Miete, Abos, Lohn, Daueraufträge und Sparziele entspannt im Blick – ohne komplizierte Tabellen.",
      "shot5.alt": "CuraVault Budgets und Fixkosten: Miete, Abos, Lohn, Daueraufträge und Sparziele entspannt im Blick",
      "shot6.title": "Privatsphäre & sichere Backups",
      "shot6.desc": "Schütze die App per Fingerabdruck oder PIN und sichere deine Daten verschlüsselt – lokal, aufs NAS oder deine Cloud.",
      "shot6.alt": "CuraVault Einstellungen: App-Sperre per Fingerabdruck oder PIN und verschlüsselte Backups lokal, auf NAS oder Cloud",
      "shot7.title": "Kurz prüfen, fertig sortiert",
      "shot7.desc": "Ist ein Foto einmal unscharf, fragt CuraVault kurz nach. Deine Korrektur merkt sich die App automatisch fürs nächste Mal.",
      "shot7.alt": "CuraVault Prüfansicht: Bei unscharfen Belegen kurz bestätigen, die App merkt sich deine Korrektur automatisch",
      "features.kicker": "Funktionen · v1.0.8",
      "features.title": "Alles, was du brauchst. Nichts, was dich ausspioniert.",
      "features.lead": "Egal ob du einfach nur Ordnung in deinen Papieren willst oder auch deine Finanzen im Blick behalten möchtest – CuraVault passt sich dir an.",
      "f1.title": "Wissen, welche Rechnungen noch offen sind",
      "f1.text": "Fotografiere Rechnungen und Belege einfach ab – Betrag, Datum und Absender werden direkt auf deinem Handy erkannt (inkl. QR- & E-Rechnungen), und mit einem Tipp hakst du sie als bezahlt ab.",
      "f2.title": "Automatisch vorsortiert statt Ordner-Chaos",
      "f2.text": "CuraVault erkennt über 260 bekannte Anbieter von selbst. Ist ein Scan einmal unklar, bestätigst du kurz – und die App merkt sich deine Korrektur direkt auf dem Handy fürs nächste Mal.",
      "f3.title": "Nie wieder einen Garantie-Beleg suchen",
      "f3.text": "Finde jeden Vertrag oder Kassenbon in Sekunden per Volltextsuche, behalte ablaufende Garantien im Blick und vermeide doppelte Ablagen automatisch – auch komplett offline.",
      "f4.title": "Budget & Fixkosten einfach im Blick",
      "f4.text": "Importiere Bank- und Kartenauszüge, verfolge deine Monatsbilanz und plane Budgets, Miete, Abos, Lohn sowie Daueraufträge ganz entspannt – ohne doppelte Zählungen.",
      "f5.title": "Zuhause in 4 Sprachen & 10 Währungen",
      "f5.text": "Ob Franken, Euro, Dollar oder Pfund: Wähle deine Hauptwährung frei aus, nutze anpassbare Offline-Kurse auf Reisen und bediene die App auf Deutsch, Französisch, Italienisch oder Englisch.",
      "f6.title": "Nur Dokumente? Kein Problem.",
      "f6.text": "Du brauchst keine Finanzübersicht? Blende Budgets und Ausgaben mit einem Schalter komplett aus. Öffne alle gängigen Belege – sogar passwortgeschützte PDFs – direkt in der App.",
      "f7.title": "Sicher geschützt – nur für deine Augen",
      "f7.text": "Sperre die App per Fingerabdruck, Gesichtserkennung oder PIN. Beim App-Wechsel wird der Bildschirm automatisch abgedunkelt, und deine Zugangsdaten bleiben sicher im Geräteschutz.",
      "f8.title": "Deine Backups, deine Regeln",
      "f8.text": "Erstelle passwortgeschützte Sicherungen direkt auf deinem Handy, auf deinem eigenen Heimserver (NAS) oder optional in deiner eigenen Cloud – ganz ohne fremde Zwischenserver.",
      "f9.title": "Kostenlos, werbefrei & jederzeit exportierbar",
      "f9.text": "Alle Funktionen bleiben dauerhaft kostenlos, werbefrei und ohne Tracking (freiwilliges Tip Jar). Mit dem offenen Notfall-Export hast du deine Belege jederzeit auch ohne App.",
      "features.tech_link": "Für Technik-Fans: Alle unterstützten Standards & Sicherheitsdetails unten ↓",
      "mock.alt": "CuraVault App-Vorschau",
      "mock.offline": "Ohne Cloud",
      "mock.search": "Belege, Rechnungen & Garantien …",
      "mock.overview": "Monatsbilanz",
      "mock.checked": "Auf deinem Handy ✓",
      "mock.sub": "Einnahmen, Ausgaben & Budgets im Blick",
      "mock.recent": "Offene Rechnungen & Hinweise",
      "mock.item1": "Krankenkasse · Rechnung",
      "mock.meta1": "Offen · Mit 1 Tipp als bezahlt",
      "mock.item2": "Stromrechnung prüfen",
      "mock.meta2": "Kurz bestätigen · Lernt mit",
      "mock.tag2": "Prüfen",
      "mock.item3": "Garantie · Laptop Pro",
      "mock.meta3": "18M Garantie · Beleg bereit",
      "mock.tabs.label": "App-Ansicht wählen",
      "mock.tab.overview": "Cockpit",
      "mock.tab.statement": "Finanzen",
      "mock.tab.vault": "Tresor",
      "mock.st.title": "Ausgaben & Kontoauszüge",
      "mock.st.verified": "Nichts doppelt ✓",
      "mock.st.sub": "Bank- & Kartenauszüge einfach importiert",
      "mock.st.tx": "Budgets & Fixkosten",
      "mock.st.m1": "Wohnen & Energie",
      "mock.st.c1": "Fixkosten · 92 % vom Monatsbudget",
      "mock.st.m2": "Lebensmittel & Alltag",
      "mock.st.c2": "Automatisch sortiert",
      "mock.st.m3": "Mobilität & ÖV",
      "mock.st.c3": "Inkl. Fremdwährungen",
      "mock.v.title": "Privatsphäre & Sicherheit",
      "mock.v.bio": "App-Sperre ✓",
      "mock.v.count": "Sicher verschlüsselt",
      "mock.v.backup": "Kein Konto · Keine Werbung · Kein Tracking",
      "mock.v.folders": "Sicherung & Export",
      "mock.v.f1": "Passwortgeschütztes Backup",
      "mock.v.f1m": "Lokal, aufs NAS oder eigene Cloud",
      "mock.v.t1": "Sicher",
      "mock.v.f2": "Notfall-Export für später",
      "mock.v.f2m": "Alle Dokumente lesbar ohne App",
      "mock.v.f3": "Unverbindlich ausprobieren",
      "mock.v.f3m": "Beispieldaten mit 1 Tipp löschen",
      "mock.v.t3": "Demo",
      "why.kicker": "Warum CuraVault?",
      "storage.kicker": "Speicher & Sync",
      "storage.title": "Du entscheidest, wo deine Daten liegen",
      "storage.lead": "Vom reinen Handy-Tresor ohne Internet bis zur automatischen Sicherung auf deinen eigenen Heimserver oder deine Cloud – immer direkt, ohne CuraVault-Server.",
      "st1.badge": "Standard",
      "st1.title": "Nur auf deinem Handy",
      "st1.text": "Alle Dokumente, Texte und Daten bleiben standardmässig ausschliesslich im geschützten Speicher deines Smartphones. Passwörter und Zugangsdaten werden im Sicherheitsbereich deines Geräts geschützt.",
      "st2.badge": "Backup & Export",
      "st2.title": "Verschlüsseltes Backup & offener Notfall-Export",
      "st2.text": "Erstelle auf Wunsch ein passwortgeschütztes Voll-Backup oder ein normales ZIP-Archiv. Für den Ernstfall oder die Steuererklärung exportierst du alle Dateien lesbar und ganz ohne App-Zwang.",
      "st3.badge": "Heimserver / NAS",
      "st3.title": "Eigenes NAS / Heimserver (Synology, QNAP, Nextcloud)",
      "st3.text": "Sichere deine Daten automatisch zu deiner Wunschzeit direkt auf dein eigenes NAS zu Hause – verschlüsselt übertragen und ganz ohne fremde Cloud.",
      "st4.badge": "Optional",
      "st4.title": "Eigene Cloud (Google Drive & OneDrive)",
      "st4.text": "Wenn du möchtest, speicherst du deine passwortgeschützten Backups direkt in deinem eigenen Google Drive oder OneDrive – ohne Zwischenserver von uns.",
      "why.lead": "Gemacht für alle, die endlich Ordnung in Rechnungen, Verträgen und Finanzen wollen – ohne Technik-Studium und ohne ihre Daten an fremde Clouds abzugeben.",
      "why1.tag": "Hilfreich im Alltag",
      "why1.title": "Weniger tippen, schneller fertig",
      "why1.text": "CuraVault erkennt bekannte Absender, QR-Rechnungen und E-Rechnungen direkt auf deinem Handy. Bei unklaren Belegen fragt die App kurz nach und merkt sich deine Korrektur fürs nächste Mal.",
      "why1.b1": "Klare Rückfrage bei unklaren Scans – in Sekunden erledigt",
      "why1.b2": "Merkt sich deine Absender & Kategorien direkt auf dem Handy",
      "why1.b3": "Alles bleibt lokal – kein Beleg wird hochgeladen",
      "why2.tag": "Ordnung & Schutz",
      "why2.title": "Dein digitales Archiv für die Hosentasche",
      "why2.text": "Verträge, Rechnungen und Kassenbons sind sofort wieder auffindbar – auch im Nur-Dokumente-Modus ganz ohne Finanzbereich. Doppelte Dateien werden abgefangen, und zum Testen gibt es fertige Beispieldaten.",
      "why2.b1": "Verarbeitet Fotos, PDFs (auch passwortgeschützt) & E-Rechnungen",
      "why2.b2": "Garantie-Tracker & automatischer Schutz vor doppelten Belegen",
      "why2.b3": "Unverbindlich testen – Beispieldaten mit 1 Tipp wieder löschen",
      "why3.tag": "Finanzen & Kontrolle",
      "why3.title": "Voller Durchblick statt böser Überraschungen",
      "why3.text": "Importiere deine Kontoauszüge, behalte Fixkosten, Einnahmen und Budgets in 10 Währungen im Griff – und behalte dank verschlüsselter Backups und offenem Export immer die volle Kontrolle.",
      "why3.b1": "Monatsbilanz, Budgets, Fixkosten, Lohn & Daueraufträge",
      "why3.b2": "10 Währungen (auch offline) & 4 Sprachen",
      "why3.b3": "Dauerhaft kostenlos, werbefrei & ohne Tracking",
      "tech.kicker": "Für Technik-Fans",
      "tech.title": "Standards & Sicherheit im Detail",
      "tech.lead": "Im Alltag musst du dich um nichts davon kümmern. Falls du genau wissen willst, welche Formate, Standards und Schutzmechanismen unter der Haube stecken, klappe die Bereiche einfach auf.",
      "tech1.title": "Unterstützte Rechnungs- & QR-Standards",
      "tech1.sub": "Swiss-QR, EPC-QR/GiroCode, E-Rechnungen, RKSV, pagoPA & 262+ Anbieter",
      "tech1.p1": "QR-Zahlungsstandards: Swiss-QR, EPC-QR / GiroCode (DE/AT/EU), österreichische RKSV-Kassenbon-QRs und italienische pagoPA-QRs.",
      "tech1.p2": "Strukturierte E-Rechnungen (eingebettet & standalone): ZUGFeRD, Factur-X, UBL 2.1 / Peppol und FatturaPA-XML.",
      "tech1.p3": "Anbieter-Erkennung: Über 262 hinterlegte Anbieter aus CH, DE, AT, FR, IT, GB und US – inkl. Fusionen wie Credit Suisse → UBS.",
      "tech1.p4": "Weitere Dateiformate: PDF (inkl. Passwort-Dialog direkt im Viewer), XML, JPG, PNG sowie HEIC/HEIF.",
      "tech2.title": "Bankauszüge, Währungen & Export",
      "tech2.sub": "PDF, CSV, ISO-20022 CAMT.053, OFX/QFX, 10 Währungen & offenes ZIP",
      "tech2.p1": "Kontoauszugs-Import: Bank- und Kreditkartenauszüge per PDF-Layout-Analyse, CSV, ISO-20022 CAMT.053 sowie OFX & QFX (v1 & v2, ideal auch für US/UK-Banken) mit Doppelzählungs-Schutz.",
      "tech2.p2": "Währungen & Sprachen: 10 frei wählbare Hauptwährungen (CHF, EUR, USD, GBP, CAD, AUD, SEK, NOK, DKK, PLN) mit anpassbaren Offline-Richtkursen; komplett lokalisiert in DE, FR, IT und EN.",
      "tech2.p3": "Offener Notfall- & Steuer-Export: Bewusst unverschlüsseltes Standard-ZIP mit Original-Belegen sowie CSV/JSON-Daten als langfristiger Zugang ohne App-Zwang; temporäre Dateien werden sofort und beim App-Start bereinigt.",
      "tech3.title": "Lokale Verarbeitung & Verschlüsselung",
      "tech3.sub": "On-Device-OCR, SQLite/FTS5, SHA-256-Duplikat-Schutz, AES-256-GCM & Keystore",
      "tech3.p1": "On-Device-Verarbeitung: Lokale OCR mit visueller Zeilenrekonstruktion, SQLite/FTS5-Volltextsuche, lokales Absender-/IBAN-Gedächtnis und Klärungs-Ansicht mit transparentem Konfidenz-Wert.",
      "tech3.p2": "Duplikat-Schutz & Performance: Zweistufiger Duplikat-Schutz (SHA-256-Datei-Hash & Metadaten-Prüfung vor dem Speichern) sowie flüssiges Background-Isolate-Streaming für grosse Archive.",
      "tech3.p3": "Verschlüsselung & Geräteschutz: AES-256-GCM-Voll-Backups (.cvbackup mit PBKDF2-HMAC-SHA256) oder Standard-ZIP, Hardware-Keystore für Zugangsdaten, OAuth-Tokens & PIN-Hash, Fail-Closed App-Sperre, Privacy-Curtain und stummgeschaltete Release-Logs.",
      "tech3.p4": "Zero-Tracking & optionale lokale KI: Null Tracking, null Telemetrie, keine Analyse-SDKs. Die optionale On-Device-KI (z. B. Qwen 2.5) läuft vollständig isoliert in der lokalen Sandbox ohne Netzwerk-, Terminal- oder Tool-Zugriff.",
      "tech4.title": "Optionale Backup- & Sync-Protokolle",
      "tech4.sub": "NAS/SMB, WebDAV-TLS, SFTP/FTPES sowie optional Google Drive & OneDrive",
      "tech4.p1": "NAS & Heimserver: Direkter Sync (z. B. Synology, QNAP, Nextcloud) zu frei wählbarer Uhrzeit über SMB, WebDAV-TLS (strenge Zertifikatsprüfung für öffentliche Server; selbstsignierte Zertifikate nur im lokalen Netz oder per explizitem Opt-in) sowie SFTP/FTPES (kein Klartext-FTP).",
      "tech4.p2": "Eigene Cloud: Optional Google Drive oder OneDrive für passwortgeschützte Voll-Backups – OAuth-Tokens bleiben im Hardware-Keystore, ganz ohne CuraVault-Zwischenserver.",
      "tech4.p3": "Komplett optional: Alle Sync- und Cloud-Verbindungen sind standardmässig deaktiviert – CuraVault lässt sich dauerhaft zu 100 % offline nutzen.",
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
      "p1.title": "Bleibt sicher auf deinem Handy",
      "p1.text": "Alle Dokumente, Texte und Notizen bleiben im privaten Speicher deines Smartphones. Passwörter und Zugangsdaten werden im Geräteschutz gesichert, und die App-Sperre schützt vor neugierigen Blicken.",
      "p2.title": "Keine Server, volle Kontrolle über Backups",
      "p2.text": "Keine Registrierung, keine CuraVault-Server. Sichere deine Daten passwortgeschützt oder als offenes ZIP-Archiv – temporäre Export-Dateien werden automatisch wieder aufgeräumt.",
      "p3.title": "100 % kostenlos, werbefrei & ohne Tracking",
      "p3.text": "Alle Funktionen von CuraVault sind und bleiben zu 100 % kostenlos und werbefrei – ohne Analyse-Tools, Werbe-IDs oder Cookies. Wer möchte, kann die Entwicklung freiwillig über das Tip Jar unterstützen.",
      "p4.title": "Smarte Erkennung, die nie nach Hause telefoniert",
      "p4.text": "Texterkennung, Absender-Gedächtnis und die optionale lokale KI arbeiten komplett offline direkt auf deinem Handy – ohne Daten an fremde Server zu senden.",
      "faq.title": "Häufige Fragen – kurz & verständlich erklärt",
      "faq1.q": "Welche Sprachen, Währungen und Rechnungsarten unterstützt CuraVault?",
      "faq1.a": "CuraVault gibt es auf Deutsch, Französisch, Italienisch und Englisch – mit 10 frei wählbaren Hauptwährungen (u. a. CHF, EUR, USD, GBP) und anpassbaren Offline-Kursen. Die App erkennt automatisch über 260 bekannte Anbieter sowie QR-Rechnungen, E-Rechnungen und Bankauszüge (alle Standards findest du im Technik-Bereich oben).",
      "faq2.q": "Kann ich CuraVault auch nur für Dokumente nutzen – und zuerst risikofrei testen?",
      "faq2.a": "Ja. Mit dem Nur-Dokumente-Modus blendest du Budgets und Finanzen mit einem Schalter komplett aus und nutzt CuraVault rein als digitales Archiv mit Volltextsuche, Garantie-Tracker und Duplikat-Schutz. Zum Ausprobieren sind klar markierte Beispieldaten dabei, die du jederzeit mit 1 Tipp restlos entfernst.",
      "faq3.q": "Wie funktioniert das automatische Scannen – und was passiert bei unscharfen Belegen?",
      "faq3.a": "Die Erkennung von Text, QR-Codes und E-Rechnungen läuft komplett direkt auf deinem Handy, ohne dass ein Beleg hochgeladen wird. Ist ein Scan einmal nicht eindeutig, zeigt ihn dir die App zum kurzen Bestätigen – und merkt sich deine Korrektur automatisch fürs nächste Mal.",
      "faq4.q": "Wie behalte ich Kontoauszüge, Budgets und Fixkosten im Blick?",
      "faq4.a": "Du importierst deine Bank- und Kreditkartenauszüge einfach als Datei – CuraVault verhindert automatisch doppelte Buchungen und rechnet fremde Währungen um. Im Finanzen-Bereich siehst du deine Monatsbilanz, Budgets, wiederkehrende Fixkosten, Einnahmen wie Lohn sowie Daueraufträge auf einen Blick (unterstützte Bankformate siehe Technik-Bereich oben).",
      "faq5.q": "Wie sichere ich meine Daten – und komme ich im Notfall auch ohne App an alles ran?",
      "faq5.a": "Für Backups wählst du frei zwischen einer passwortgeschützten, verschlüsselten Sicherung oder einer normalen ZIP-Datei. Zusätzlich gibt es einen offenen Notfall- und Steuer-Export als normales ZIP mit allen PDFs und Tabellen, sodass deine Unterlagen dauerhaft ohne App lesbar bleiben.",
      "faq6.q": "Kann ich meine Backups automatisch auf mein NAS oder meine Cloud sichern?",
      "faq6.a": "Ja, komplett optional und immer direkt – ohne Umweg über unsere Server. CuraVault verbindet sich verschlüsselt mit deinem Heimserver (z. B. Synology, QNAP, Nextcloud) oder deinem eigenen Google Drive bzw. OneDrive (unterstützte Protokolle siehe Technik-Bereich oben).",
      "faq7.q": "Wie sind meine Dokumente, Passwörter und die App selbst geschützt?",
      "faq7.a": "Du kannst CuraVault per Fingerabdruck, Gesichtserkennung oder PIN sperren, und beim App-Wechsel schützt ein dunkler Sichtschutz vor neugierigen Blicken. Zugangsdaten und PIN werden sicher im Geräteschutz verschlüsselt und niemals in normale Backups exportiert (mehr dazu im Technik-Bereich oben).",
      "faq8.q": "Sendet die optionale lokale KI Daten ins Internet?",
      "faq8.a": "Nein. Wenn du das optionale Sprachmodell (z. B. Qwen 2.5) einmalig herunterlädst, arbeitet es danach komplett offline und isoliert auf deinem Handy – ohne Internetzugriff und ohne Daten nach aussen zu senden.",
      "faq9.q": "Ist CuraVault wirklich komplett kostenlos – und was ist das Tip Jar?",
      "faq9.a": "Ja. Alle Funktionen sind und bleiben zu 100 % kostenlos, werbefrei und ohne Tracking – ganz ohne Abo oder Paywall. Wer die unabhängige Entwicklung unterstützen möchte, kann über das freiwillige Tip Jar (via Google Play Billing) ein kleines Trinkgeld geben; CuraVault erhält dabei keine Zahlungsdaten.",
      "faq.tech_link": "Alle technischen Standards & Sicherheitsdetails ansehen ↑",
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
      "hero.eyebrow": "Nouveau : v1.0.8 · Sur Google Play · Sans compte",
      "hero.title": "Fini la paperasse et le <span class=\"accent\">chaos des factures.</span>",
      "hero.lead": "Prends simplement tes factures, tickets et contrats en photo – CuraVault classe tout automatiquement, te rappelle tes échéances et garanties, et te montre où passe ton argent. Tout reste privé sur ton téléphone, sans compte, sans cloud imposé et sans pub.",
      "badge.ocr": "Scanner & classer automatiquement",
      "badge.aes": "Privé & sans pistage",
      "badge.currency": "4 langues · 10 devises",
      "badge.privacy": "Sans compte & sans cloud imposé",
      "cta.play": "Télécharger sur Google Play",
      "cta.screenshots": "Voir les captures d'écran",
      "shots.kicker": "Aperçu · v1.0.8",
      "shots.title": "Découvre CuraVault en pratique",
      "shots.lead": "7 vrais aperçus de la version v1.0.8 – de l'écran d'accueil au scan rapide, à la recherche et aux finances jusqu'aux budgets et sauvegardes. Touche une image pour l'agrandir.",
      "shots.hint": "Glisse ou utilise les flèches · Touche pour le plein écran",
      "shots.prev": "Capture précédente",
      "shots.next": "Capture suivante",
      "shots.close": "Fermer",
      "shots.region": "Captures d'écran de l'application",
      "shots.dots": "Choisir une capture",
      "shot1.title": "L'essentiel en un coup d'œil",
      "shot1.desc": "Factures ouvertes, dépenses du mois et derniers justificatifs – directement sur ton téléphone.",
      "shot1.alt": "Écran d'accueil CuraVault : factures ouvertes, dépenses du mois et derniers justificatifs sur ton téléphone",
      "shot2.title": "Scanner au lieu de recopier",
      "shot2.desc": "Prends une photo ou partage un fichier – montant, date et expéditeur sont reconnus automatiquement, QR et e-factures inclus.",
      "shot2.alt": "Scan CuraVault : montant, date et expéditeur reconnus automatiquement sur tes factures et justificatifs",
      "shot3.title": "Retrouver chaque justificatif en un instant",
      "shot3.desc": "Recherche dans tout le texte de tes documents, filtres pratiques et suivi des garanties – même hors ligne.",
      "shot3.alt": "Archive CuraVault : recherche plein texte, filtres pratiques et suivi des garanties hors ligne",
      "shot4.title": "Voir où passe ton argent",
      "shot4.desc": "Importe tes relevés bancaires et de cartes, suis ton bilan mensuel et visualise tes dépenses par catégorie.",
      "shot4.alt": "Finances CuraVault : relevés bancaires et de cartes, bilan mensuel et dépenses par catégorie",
      "shot5.title": "Budgets & frais fixes maîtrisés",
      "shot5.desc": "Garde loyer, abonnements, salaire, ordres permanents et objectifs d'épargne sous les yeux – sans tableurs.",
      "shot5.alt": "Budgets et frais fixes CuraVault : loyer, abonnements, salaire, ordres permanents et objectifs d'épargne",
      "shot6.title": "Vie privée & sauvegardes sûres",
      "shot6.desc": "Protège l'app par empreinte ou code PIN et sauvegarde tes données chiffrées – en local, sur ton NAS ou ton cloud.",
      "shot6.alt": "Paramètres CuraVault : verrouillage biométrique ou PIN et sauvegardes chiffrées en local, NAS ou cloud",
      "shot7.title": "Un rapide coup d'œil, c'est classé",
      "shot7.desc": "Si une photo est floue, CuraVault te demande de confirmer une fois – et retient ta correction pour la prochaine fois.",
      "shot7.alt": "Vérification CuraVault : confirmation rapide pour les justificatifs flous, mémorisée automatiquement",
      "features.kicker": "Fonctions · v1.0.8",
      "features.title": "Tout ce dont tu as besoin. Rien qui t'espionne.",
      "features.lead": "Que tu veuilles simplement ranger tes papiers ou aussi garder un œil sur tes finances – CuraVault s'adapte à toi.",
      "f1.title": "Savoir quelles factures restent ouvertes",
      "f1.text": "Prends simplement tes factures et reçus en photo – montant, date et expéditeur sont reconnus sur ton téléphone (QR-factures et e-factures inclus), et tu les marques payées en 1 geste.",
      "f2.title": "Classé tout seul, sans chaos de dossiers",
      "f2.text": "CuraVault reconnaît plus de 260 fournisseurs connus. Si un scan est incertain, tu confirmes en un instant – et l'app retient ta correction sur ton téléphone pour la suite.",
      "f3.title": "Ne cherche plus jamais un ticket de garantie",
      "f3.text": "Retrouve n'importe quel contrat ou reçu en quelques secondes grâce à la recherche texte, surveille tes garanties et évite les doublons automatiquement – même hors ligne.",
      "f4.title": "Budgets & frais fixes en un clin d'œil",
      "f4.text": "Importe tes relevés bancaires et de cartes, suis ton bilan mensuel et planifie budgets, loyer, abonnements, salaire et ordres permanents – sans double comptage.",
      "f5.title": "Chez toi en 4 langues & 10 devises",
      "f5.text": "Francs, euros, dollars ou livres : choisis librement ta devise principale, utilise des taux hors ligne modifiables en voyage et profite de l'app en français, allemand, italien ou anglais.",
      "f6.title": "Uniquement des documents ? Aucun souci.",
      "f6.text": "Pas besoin de suivi financier ? Masque budgets et dépenses d'un seul geste. Ouvre tous tes documents courants – même les PDF protégés par mot de passe – directement dans l'app.",
      "f7.title": "Bien protégé – rien que pour tes yeux",
      "f7.text": "Verrouille l'app par empreinte, reconnaissance faciale ou code PIN. L'écran se masque automatiquement lorsque tu changes d'app, et tes accès restent dans le stockage sécurisé de l'appareil.",
      "f8.title": "Tes sauvegardes, tes règles",
      "f8.text": "Crée des sauvegardes protégées par mot de passe sur ton téléphone, sur ton propre serveur domestique (NAS) ou en option sur ton propre cloud – sans serveur intermédiaire.",
      "f9.title": "Gratuit, sans pub & exportable à tout moment",
      "f9.text": "Toutes les fonctions restent gratuites à vie, sans publicité et sans pistage (pourboire facultatif). Grâce à l'export d'urgence ouvert, tes documents restent lisibles sans app.",
      "features.tech_link": "Pour les technophiles : tous les standards & détails de sécurité ci-dessous ↓",
      "mock.alt": "Aperçu de l'application CuraVault",
      "mock.offline": "Sans cloud",
      "mock.search": "Factures, tickets & garanties …",
      "mock.overview": "Bilan mensuel",
      "mock.checked": "Sur ton téléphone ✓",
      "mock.sub": "Revenus, dépenses & budgets d'un coup d'œil",
      "mock.recent": "Factures ouvertes & vérifications",
      "mock.item1": "Assurance maladie · Facture",
      "mock.meta1": "Ouverte · Payée en 1 geste",
      "mock.item2": "Vérifier facture d'électricité",
      "mock.meta2": "Confirmation rapide · Apprend seul",
      "mock.tag2": "Vérifier",
      "mock.item3": "Garantie · Laptop Pro",
      "mock.meta3": "18M restants · Ticket prêt",
      "mock.tabs.label": "Choisir la vue de l'app",
      "mock.tab.overview": "Cockpit",
      "mock.tab.statement": "Finances",
      "mock.tab.vault": "Coffre",
      "mock.st.title": "Dépenses & relevés bancaires",
      "mock.st.verified": "Aucun doublon ✓",
      "mock.st.sub": "Relevés bancaires & cartes importés",
      "mock.st.tx": "Budgets & frais fixes",
      "mock.st.m1": "Logement & énergie",
      "mock.st.c1": "Frais fixes · 92 % du budget mensuel",
      "mock.st.m2": "Alimentation & quotidien",
      "mock.st.c2": "Classé automatiquement",
      "mock.st.m3": "Mobilité & transports",
      "mock.st.c3": "Devises étrangères incluses",
      "mock.v.title": "Vie privée & Sécurité",
      "mock.v.bio": "Verrouillage ✓",
      "mock.v.count": "Chiffré en sécurité",
      "mock.v.backup": "Sans compte · Sans pub · Sans pistage",
      "mock.v.folders": "Sauvegarde & Export",
      "mock.v.f1": "Sauvegarde protégée",
      "mock.v.f1m": "Local, sur ton NAS ou ton cloud",
      "mock.v.t1": "Sûr",
      "mock.v.f2": "Export d'urgence",
      "mock.v.f2m": "Tous tes fichiers lisibles sans app",
      "mock.v.f3": "Essayer sans risque",
      "mock.v.f3m": "Effacer les exemples en 1 geste",
      "mock.v.t3": "Démo",
      "why.kicker": "Pourquoi CuraVault ?",
      "storage.kicker": "Stockage & Sync",
      "storage.title": "Tu décides où sont stockées tes données",
      "storage.lead": "Du coffre-fort 100 % sur téléphone sans Internet jusqu'à la sauvegarde automatique sur ton serveur domestique ou ton propre cloud – toujours en direct, sans serveur CuraVault.",
      "st1.badge": "Par défaut",
      "st1.title": "Uniquement sur ton téléphone",
      "st1.text": "Par défaut, tous tes documents et données restent uniquement dans l'espace protégé de ton smartphone. Tes mots de passe et accès sont protégés par la sécurité matérielle de l'appareil.",
      "st2.badge": "Sauvegarde & Export",
      "st2.title": "Sauvegarde chiffrée & export d'urgence ouvert",
      "st2.text": "Crée au choix une sauvegarde complète protégée par mot de passe ou un ZIP standard. En cas d'urgence ou pour les impôts, exporte tous tes fichiers lisibles sans dépendre de l'app.",
      "st3.badge": "Serveur / NAS",
      "st3.title": "Ton propre NAS / Serveur maison (Synology, QNAP, Nextcloud)",
      "st3.text": "Sauvegarde automatiquement tes données à l'heure de ton choix directement sur ton propre NAS – transfert sécurisé, sans cloud tiers.",
      "st4.badge": "Optionnel",
      "st4.title": "Ton propre cloud (Google Drive & OneDrive)",
      "st4.text": "Si tu préfères, enregistre tes sauvegardes protégées par mot de passe directement sur ton propre Google Drive ou OneDrive – sans aucun serveur intermédiaire.",
      "why.lead": "Conçu pour toutes celles et ceux qui veulent enfin de l'ordre dans leurs factures, contrats et finances – sans bricolage informatique ni cloud tiers.",
      "why1.tag": "Utile au quotidien",
      "why1.title": "Moins de saisie, plus vite rangé",
      "why1.text": "CuraVault reconnaît tes fournisseurs habituels, QR-factures et e-factures directement sur ton téléphone. En cas de doute, l'app te demande une confirmation rapide et retient ta correction.",
      "why1.b1": "Confirmation claire pour les scans flous – réglé en quelques secondes",
      "why1.b2": "Retient tes expéditeurs & catégories directement sur ton téléphone",
      "why1.b3": "Tout reste local – aucun document n'est envoyé en ligne",
      "why2.tag": "Ordre & sérénité",
      "why2.title": "Ton archive sans papier dans la poche",
      "why2.text": "Contrats, factures et reçus sont retrouvés instantanément – même en mode documents uniquement sans espace finances. Les doublons sont bloqués et des données d'exemple permettent de tester.",
      "why2.b1": "Gère photos, PDF (même protégés par mot de passe) & e-factures",
      "why2.b2": "Suivi des garanties & protection automatique contre les doublons",
      "why2.b3": "Essai sans engagement – supprime les exemples en 1 geste",
      "why3.tag": "Finances & maîtrise",
      "why3.title": "Une vue claire, sans mauvaises surprises",
      "why3.text": "Importe tes relevés bancaires, maîtrise frais fixes, revenus et budgets en 10 devises – et garde toujours le contrôle total grâce aux sauvegardes chiffrées et à l'export ouvert.",
      "why3.b1": "Bilan mensuel, budgets, frais fixes, salaire & ordres permanents",
      "why3.b2": "10 devises (même hors ligne) & 4 langues",
      "why3.b3": "Gratuit à vie, sans publicité & sans pistage",
      "tech.kicker": "Pour les technophiles",
      "tech.title": "Standards & sécurité en détail",
      "tech.lead": "Au quotidien, tu n'as à te soucier de rien. Si tu veux savoir précisément quels formats, standards et protections tournent sous le capot, déplie simplement les sections.",
      "tech1.title": "Standards de factures & QR pris en charge",
      "tech1.sub": "QR suisse, EPC-QR/GiroCode, e-factures, RKSV, pagoPA & 262+ fournisseurs",
      "tech1.p1": "Standards QR de paiement : QR suisse, EPC-QR / GiroCode (DE/AT/UE), QR de tickets autrichiens RKSV et QR italiens pagoPA.",
      "tech1.p2": "E-factures structurées (intégrées et autonomes) : ZUGFeRD, Factur-X, UBL 2.1 / Peppol et FatturaPA-XML.",
      "tech1.p3": "Reconnaissance des fournisseurs : plus de 262 fournisseurs référencés (CH, DE, AT, FR, IT, GB, US), dont les fusions comme Credit Suisse → UBS.",
      "tech1.p4": "Autres formats : PDF (avec saisie du mot de passe dans la visionneuse), XML, JPG, PNG et HEIC/HEIF.",
      "tech2.title": "Relevés bancaires, devises & export",
      "tech2.sub": "PDF, CSV, ISO-20022 CAMT.053, OFX/QFX, 10 devises & ZIP ouvert",
      "tech2.p1": "Import de relevés : relevés bancaires et de cartes par analyse de mise en page PDF, CSV, ISO-20022 CAMT.053 ainsi que OFX & QFX (v1 & v2, idéal aussi pour les banques US/UK) avec anti-double comptage.",
      "tech2.p2": "Devises & langues : 10 devises principales au choix (CHF, EUR, USD, GBP, CAD, AUD, SEK, NOK, DKK, PLN) avec taux indicatifs hors ligne personnalisables ; entièrement traduit en DE, FR, IT et EN.",
      "tech2.p3": "Export d'urgence & fiscal ouvert : ZIP standard volontairement non chiffré contenant les justificatifs originaux ainsi que des fichiers CSV/JSON, lisible durablement sans app ; nettoyage automatique des fichiers temporaires.",
      "tech3.title": "Traitement local & chiffrement",
      "tech3.sub": "OCR local, SQLite/FTS5, anti-doublon SHA-256, AES-256-GCM & Keystore",
      "tech3.p1": "Traitement sur l'appareil : OCR local avec reconstruction visuelle des lignes, recherche plein texte SQLite/FTS5, mémoire locale des expéditeurs/IBAN et vue de vérification avec indice de confiance.",
      "tech3.p2": "Anti-doublon & performances : protection à deux niveaux (hash SHA-256 & métadonnées avant enregistrement) et streaming fluide en arrière-plan pour les grandes archives.",
      "tech3.p3": "Chiffrement & protection : sauvegardes complètes AES-256-GCM (.cvbackup avec PBKDF2-HMAC-SHA256) ou ZIP standard, keystore matériel pour identifiants, jetons OAuth & hash PIN, verrouillage fail-closed, Privacy-Curtain et logs silencieux.",
      "tech3.p4": "Zéro pistage & IA locale optionnelle : aucun pistage, aucune télémétrie, aucun SDK d'analyse. L'IA locale facultative (p. ex. Qwen 2.5) tourne isolée dans la sandbox locale sans accès réseau, terminal ni outil.",
      "tech4.title": "Protocoles de sauvegarde & sync optionnels",
      "tech4.sub": "NAS/SMB, WebDAV-TLS, SFTP/FTPES ainsi que Google Drive & OneDrive en option",
      "tech4.p1": "NAS & serveur maison : sync directe (Synology, QNAP, Nextcloud) à l'heure de ton choix via SMB, WebDAV-TLS (vérification stricte des certificats publics ; auto-signés uniquement en réseau local ou par opt-in) et SFTP/FTPES (jamais de FTP en clair).",
      "tech4.p2": "Ton propre cloud : Google Drive ou OneDrive en option pour tes sauvegardes chiffrées – les jetons OAuth restent dans le keystore matériel, sans aucun serveur CuraVault.",
      "tech4.p3": "100 % optionnel : toutes les fonctions de sync et cloud sont désactivées par défaut – CuraVault fonctionne durablement 100 % hors ligne.",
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
      "p1.title": "Reste en sécurité sur ton téléphone",
      "p1.text": "Tous tes documents, textes et notes restent dans l'espace privé de ton smartphone. Tes mots de passe et accès sont protégés par la sécurité de l'appareil, et le verrouillage protège des regards curieux.",
      "p2.title": "Aucun serveur, contrôle total des sauvegardes",
      "p2.text": "Aucune inscription, aucun serveur CuraVault. Sauvegarde tes données avec mot de passe ou en archive ZIP ouverte – les fichiers temporaires sont nettoyés automatiquement.",
      "p3.title": "100 % gratuit, sans pub & sans pistage",
      "p3.text": "Toutes les fonctions de CuraVault sont et restent 100 % gratuites et sans publicité – sans outil d'analyse, identifiant publicitaire ni cookie. Si tu veux, tu peux soutenir le projet via le Tip Jar facultatif.",
      "p4.title": "Reconnaissance intelligente, sans jamais appeler dehors",
      "p4.text": "La lecture de texte, la mémoire des expéditeurs et l'IA locale optionnelle fonctionnent entièrement hors ligne sur ton téléphone – sans envoyer de données vers un serveur.",
      "faq.title": "Questions fréquentes – simplement expliquées",
      "faq1.q": "Quelles langues, devises et factures CuraVault prend-il en charge ?",
      "faq1.a": "CuraVault est disponible en français, allemand, italien et anglais, avec 10 devises principales au choix (dont CHF, EUR, USD, GBP) et des taux hors ligne modifiables. L'app reconnaît plus de 260 fournisseurs ainsi que les QR-factures, e-factures et relevés bancaires (liste complète des standards dans la section technique ci-dessus).",
      "faq2.q": "Puis-je utiliser CuraVault uniquement pour mes documents – et essayer sans risque ?",
      "faq2.a": "Oui. En mode documents uniquement, tu masques totalement les budgets et finances d'un geste pour utiliser CuraVault comme simple archive numérique avec recherche plein texte, suivi des garanties et anti-doublon. Des données d'exemple bien marquées te permettent d'essayer et de tout effacer en 1 geste.",
      "faq3.q": "Comment fonctionne le scan automatique – et que se passe-t-il si une photo est floue ?",
      "faq3.a": "La lecture du texte, des QR-codes et des e-factures s'exécute entièrement sur ton téléphone, sans rien envoyer en ligne. Si un scan est incertain, l'app te propose une confirmation rapide – et retient automatiquement ta correction pour la prochaine fois.",
      "faq4.q": "Comment suivre mes relevés bancaires, budgets et frais fixes ?",
      "faq4.a": "Importe simplement tes relevés bancaires et de cartes – CuraVault évite les doubles comptages et convertit les devises étrangères. L'onglet Finances affiche ton bilan mensuel, tes budgets, frais fixes, revenus comme le salaire et ordres permanents en un coup d'œil (formats bancaires détaillés dans la section technique ci-dessus).",
      "faq5.q": "Comment sauvegarder mes données – et y accéder en urgence sans l'application ?",
      "faq5.a": "Pour tes sauvegardes, tu choisis entre une archive chiffrée par mot de passe ou un fichier ZIP standard. Un export d'urgence et un ZIP fiscal ouverts te donnent en plus tous tes PDF et tableaux lisibles durablement sans l'app.",
      "faq6.q": "Puis-je sauvegarder automatiquement sur mon NAS ou mon propre cloud ?",
      "faq6.a": "Oui, de façon totalement optionnelle et directe – sans passer par nos serveurs. CuraVault se connecte de manière sécurisée à ton NAS (Synology, QNAP, Nextcloud) ou à ton propre Google Drive ou OneDrive (protocoles détaillés dans la section technique ci-dessus).",
      "faq7.q": "Comment mes documents, mots de passe et l'application sont-ils protégés ?",
      "faq7.a": "Tu peux verrouiller CuraVault par empreinte, reconnaissance faciale ou code PIN, et un voile sombre masque l'écran dans le sélecteur d'apps. Tes accès et ton PIN sont chiffrés dans la sécurité matérielle de l'appareil et jamais exportés dans les sauvegardes standard (détails dans la section technique ci-dessus).",
      "faq8.q": "L'IA locale optionnelle envoie-t-elle des données sur Internet ?",
      "faq8.a": "Non. Si tu télécharges une fois le modèle facultatif (p. ex. Qwen 2.5), il fonctionne ensuite entièrement hors ligne et isolé sur ton téléphone – sans accès Internet ni envoi de données.",
      "faq9.q": "CuraVault est-il vraiment 100 % gratuit – et à quoi sert le Tip Jar ?",
      "faq9.a": "Oui. Toutes les fonctions sont et restent 100 % gratuites, sans publicité et sans pistage – sans abonnement ni paywall. Si tu souhaites soutenir le développement indépendant, tu peux laisser un pourboire facultatif via le Tip Jar (Google Play Billing) ; CuraVault ne reçoit aucune donnée bancaire.",
      "faq.tech_link": "Voir tous les standards techniques & détails de sécurité ↑",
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
      "hero.eyebrow": "Novità: v1.0.8 · Su Google Play · Senza account",
      "hero.title": "Basta scartoffie e <span class=\"accent\">caos di fatture.</span>",
      "hero.lead": "Fotografa fatture, scontrini e contratti – CuraVault archivia tutto in automatico, ti ricorda scadenze e garanzie e ti mostra dove vanno i tuoi soldi. Tutto resta privato sul tuo telefono, senza account, senza cloud obbligatorio e senza pubblicità.",
      "badge.ocr": "Scansiona e ordina in automatico",
      "badge.aes": "Privato e senza tracciamento",
      "badge.currency": "4 lingue · 10 valute",
      "badge.privacy": "Senza account e senza cloud",
      "cta.play": "Scarica su Google Play",
      "cta.screenshots": "Guarda gli screenshot",
      "shots.kicker": "Anteprima · v1.0.8",
      "shots.title": "Ecco CuraVault nella pratica",
      "shots.lead": "7 schermate reali della versione v1.0.8 – dalla panoramica iniziale alla scansione veloce, ricerca e spese fino a budget e backup. Tocca un'immagine per ingrandirla.",
      "shots.hint": "Scorri o usa le frecce · Tocca per lo schermo intero",
      "shots.prev": "Screenshot precedente",
      "shots.next": "Screenshot successivo",
      "shots.close": "Chiudi",
      "shots.region": "Screenshot dell'app",
      "shots.dots": "Scegli uno screenshot",
      "shot1.title": "Tutto l'essenziale a colpo d'occhio",
      "shot1.desc": "Fatture aperte, spese del mese e ultimi documenti – direttamente sul tuo telefono.",
      "shot1.alt": "Schermata iniziale CuraVault: fatture aperte, spese del mese e ultimi documenti sul tuo telefono",
      "shot2.title": "Scansiona invece di ricopiare",
      "shot2.desc": "Scatta una foto o condividi un file – importo, data e mittente vengono riconosciuti in automatico, inclusi QR e fatture elettroniche.",
      "shot2.alt": "Scansione CuraVault: importo, data e mittente riconosciuti automaticamente da fatture e scontrini",
      "shot3.title": "Trova ogni documento in pochi secondi",
      "shot3.desc": "Ricerca nel testo di tutti i documenti, filtri rapidi e promemoria garanzie – anche completamente offline.",
      "shot3.alt": "Archivio CuraVault: ricerca nel testo dei documenti, filtri rapidi e promemoria garanzie offline",
      "shot4.title": "Scopri dove vanno i tuoi soldi",
      "shot4.desc": "Importa estratti conto e carte, controlla il saldo mensile e guarda le spese divise per categoria.",
      "shot4.alt": "Finanze CuraVault: estratti conto e carte, saldo mensile e spese per categoria",
      "shot5.title": "Budget e costi fissi sotto controllo",
      "shot5.desc": "Tieni d'occhio affitto, abbonamenti, stipendio, ordini permanenti e risparmi – senza fogli di calcolo.",
      "shot5.alt": "Budget e costi fissi CuraVault: affitto, abbonamenti, stipendio, ordini permanenti e obiettivi di risparmio",
      "shot6.title": "Privacy e backup sicuri",
      "shot6.desc": "Proteggi l'app con impronta o PIN e salva backup crittografati – in locale, sul tuo NAS o sul tuo cloud.",
      "shot6.alt": "Impostazioni CuraVault: blocco con impronta o PIN e backup crittografati in locale, NAS o cloud",
      "shot7.title": "Un controllo veloce ed è archiviato",
      "shot7.desc": "Se una foto non è nitida, CuraVault ti chiede una rapida conferma – e ricorda la correzione per la prossima volta.",
      "shot7.alt": "Verifica CuraVault: conferma rapida per ricevute sfocate, memorizzata automaticamente",
      "features.kicker": "Funzioni · v1.0.8",
      "features.title": "Tutto ciò che ti serve. Niente che ti spii.",
      "features.lead": "Che tu voglia solo mettere ordine tra i tuoi documenti o tenere d'occhio anche le finanze – CuraVault si adatta a te.",
      "f1.title": "Sapere quali fatture devi ancora pagare",
      "f1.text": "Fotografa fatture e ricevute – importo, data e mittente vengono letti sul tuo telefono (incluse fatture QR ed elettroniche), e con un tocco le segni come pagate.",
      "f2.title": "Archiviato in automatico, addio caos",
      "f2.text": "CuraVault riconosce da solo oltre 260 fornitori noti. Se una scansione è poco chiara, confermi al volo – e l'app ricorda la correzione sul telefono per la prossima volta.",
      "f3.title": "Non cercare mai più uno scontrino di garanzia",
      "f3.text": "Trova subito qualsiasi contratto o ricevuta con la ricerca nel testo, tieni d'occhio le garanzie in scadenza ed evita doppioni automaticamente – anche offline.",
      "f4.title": "Budget e costi fissi sempre chiari",
      "f4.text": "Importa estratti conto e carte, controlla il saldo mensile e gestisci budget, affitto, abbonamenti, stipendio e ordini permanenti – senza doppi conteggi.",
      "f5.title": "A casa tua in 4 lingue e 10 valute",
      "f5.text": "Franchi, euro, dollari o sterline: scegli liberamente la tua valuta principale, usa tassi offline modificabili in viaggio e usa l'app in italiano, tedesco, francese o inglese.",
      "f6.title": "Solo documenti? Nessun problema.",
      "f6.text": "Non ti serve l'area finanze? Nascondi budget e spese con un solo interruttore. Apri tutti i documenti comuni – anche PDF protetti da password – direttamente nell'app.",
      "f7.title": "Protetto al sicuro – solo per i tuoi occhi",
      "f7.text": "Blocca l'app con impronta, riconoscimento facciale o PIN. Quando cambi app lo schermo si oscura automaticamente e le credenziali restano nell'area protetta del telefono.",
      "f8.title": "I tuoi backup, le tue regole",
      "f8.text": "Crea copie di sicurezza protette da password sul telefono, sul tuo server di casa (NAS) oppure sul tuo cloud personale – senza server intermedi esterni.",
      "f9.title": "Gratis, senza pubblicità e sempre esportabile",
      "f9.text": "Tutte le funzioni restano gratuite per sempre, senza pubblicità né tracciamento (mancia facoltativa). Con l'export d'emergenza aperto hai i tuoi file leggibili anche senza app.",
      "features.tech_link": "Per gli appassionati di tecnologia: standard e dettagli di sicurezza qui sotto ↓",
      "mock.alt": "Anteprima dell'app CuraVault",
      "mock.offline": "Senza cloud",
      "mock.search": "Ricevute, fatture e garanzie …",
      "mock.overview": "Saldo mensile",
      "mock.checked": "Sul tuo telefono ✓",
      "mock.sub": "Entrate, spese e budget a colpo d'occhio",
      "mock.recent": "Fatture aperte e controlli",
      "mock.item1": "Assicurazione sanitaria · Fattura",
      "mock.meta1": "Da pagare · Segna pagata in 1 tocco",
      "mock.item2": "Verifica bolletta luce",
      "mock.meta2": "Conferma rapida · Impara da solo",
      "mock.tag2": "Verifica",
      "mock.item3": "Garanzia · Laptop Pro",
      "mock.meta3": "18M residui · Scontrino pronto",
      "mock.tabs.label": "Scegli vista app",
      "mock.tab.overview": "Cockpit",
      "mock.tab.statement": "Finanze",
      "mock.tab.vault": "Cassaforte",
      "mock.st.title": "Spese ed estratti conto",
      "mock.st.verified": "Nessun doppione ✓",
      "mock.st.sub": "Estratti conto e carte importati",
      "mock.st.tx": "Budget e costi fissi",
      "mock.st.m1": "Casa ed energia",
      "mock.st.c1": "Costi fissi · 92 % del budget mensile",
      "mock.st.m2": "Spesa e vita quotidiana",
      "mock.st.c2": "Ordinato in automatico",
      "mock.st.m3": "Mobilità e trasporti",
      "mock.st.c3": "Valute estere incluse",
      "mock.v.title": "Privacy e Sicurezza",
      "mock.v.bio": "Blocco app ✓",
      "mock.v.count": "Crittografato al sicuro",
      "mock.v.backup": "Senza account · Senza pub · Senza tracciamento",
      "mock.v.folders": "Backup ed Esportazione",
      "mock.v.f1": "Backup protetto",
      "mock.v.f1m": "Locale, sul tuo NAS o cloud",
      "mock.v.t1": "Sicuro",
      "mock.v.f2": "Export d'emergenza",
      "mock.v.f2m": "Tutti i file leggibili senza app",
      "mock.v.f3": "Prova senza impegno",
      "mock.v.f3m": "Rimuovi esempi con 1 tocco",
      "mock.v.t3": "Demo",
      "why.kicker": "Perché CuraVault?",
      "storage.kicker": "Archiviazione & Sync",
      "storage.title": "Decidi tu dove risiedono i tuoi dati",
      "storage.lead": "Dalla cassaforte solo su telefono senza Internet fino al backup automatico sul tuo server di casa o cloud personale – sempre diretto, senza server CuraVault.",
      "st1.badge": "Predefinito",
      "st1.title": "Solo sul tuo telefono",
      "st1.text": "Di default tutti i documenti e i dati restano esclusivamente nello spazio protetto del tuo smartphone. Password e credenziali sono protette nell'area sicura del dispositivo.",
      "st2.badge": "Backup & Export",
      "st2.title": "Backup crittografato ed export d'emergenza aperto",
      "st2.text": "Crea quando vuoi un backup completo protetto da password o un normale ZIP. Per emergenze o tasse esporti tutti i file in formato aperto, leggibili anche senza app.",
      "st3.badge": "Server / NAS",
      "st3.title": "Il tuo NAS / Server di casa (Synology, QNAP, Nextcloud)",
      "st3.text": "Salva i tuoi dati in automatico all'orario che preferisci direttamente sul tuo NAS di casa – trasferimento protetto, senza cloud esterni.",
      "st4.badge": "Opzionale",
      "st4.title": "Il tuo cloud (Google Drive e OneDrive)",
      "st4.text": "Se preferisci, salva i backup protetti da password direttamente sul tuo account Google Drive o OneDrive – senza alcun server intermedio.",
      "why.lead": "Pensata per chi vuole finalmente ordine tra fatture, contratti e finanze – senza complicazioni tecniche e senza affidare i propri file a cloud esterni.",
      "why1.tag": "Utile ogni giorno",
      "why1.title": "Meno dati da scrivere, più tempo libero",
      "why1.text": "CuraVault riconosce fornitori noti, fatture QR ed elettroniche sul tuo telefono. Per i documenti poco chiari chiede una rapida conferma e ricorda la tua correzione.",
      "why1.b1": "Conferma chiara per scansioni incerte – fatto in pochi secondi",
      "why1.b2": "Ricorda mittenti e categorie direttamente sul telefono",
      "why1.b3": "Tutto resta in locale – nessun documento viene caricato online",
      "why2.tag": "Ordine e sicurezza",
      "why2.title": "Il tuo archivio digitale sempre in tasca",
      "why2.text": "Contratti, fatture e scontrini si ritrovano subito – anche in modalità solo documenti senza sezione finanze. I file duplicati vengono bloccati e puoi provare con dati di esempio.",
      "why2.b1": "Gestisce foto, PDF (anche con password) e fatture elettroniche",
      "why2.b2": "Promemoria garanzie e blocco automatico dei doppioni",
      "why2.b3": "Prova senza impegno – rimuovi gli esempi con 1 tocco",
      "why3.tag": "Finanze e controllo",
      "why3.title": "Chiarezza totale, zero sorprese",
      "why3.text": "Importa i tuoi estratti conto, controlla costi fissi, entrate e budget in 10 valute – e mantieni sempre il pieno controllo grazie a backup crittografati ed export aperto.",
      "why3.b1": "Saldo mensile, budget, costi fissi, stipendio e ordini permanenti",
      "why3.b2": "10 valute (anche offline) e 4 lingue",
      "why3.b3": "Gratuita per sempre, senza pubblicità e senza tracciamento",
      "tech.kicker": "Per gli appassionati di tecnologia",
      "tech.title": "Standard e sicurezza nel dettaglio",
      "tech.lead": "Nell'uso quotidiano non devi preoccuparti di nulla. Se vuoi sapere esattamente quali formati, standard e protezioni lavorano sotto il cofano, apri le sezioni qui sotto.",
      "tech1.title": "Standard di fatture e QR supportati",
      "tech1.sub": "QR svizzero, EPC-QR/GiroCode, fatture elettroniche, RKSV, pagoPA & 262+ fornitori",
      "tech1.p1": "Standard QR di pagamento: QR svizzero, EPC-QR / GiroCode (DE/AT/UE), QR scontrini austriaci RKSV e QR italiani pagoPA.",
      "tech1.p2": "Fatture elettroniche strutturate (integrate e standalone): ZUGFeRD, Factur-X, UBL 2.1 / Peppol e FatturaPA-XML.",
      "tech1.p3": "Riconoscimento fornitori: oltre 262 fornitori mappati da CH, DE, AT, FR, IT, GB e US – incluse fusioni come Credit Suisse → UBS.",
      "tech1.p4": "Altri formati file: PDF (con finestra password integrata nel visualizzatore), XML, JPG, PNG e HEIC/HEIF.",
      "tech2.title": "Estratti conto, valute ed esportazione",
      "tech2.sub": "PDF, CSV, ISO-20022 CAMT.053, OFX/QFX, 10 valute & ZIP aperto",
      "tech2.p1": "Importazione estratti conto: estratti bancari e di carte tramite analisi layout PDF, CSV, ISO-20022 CAMT.053 oltre a OFX & QFX (v1 & v2, ideale anche per banche US/UK) con anti-doppio conteggio.",
      "tech2.p2": "Valute e lingue: 10 valute principali a scelta (CHF, EUR, USD, GBP, CAD, AUD, SEK, NOK, DKK, PLN) con tassi indicativi offline personalizzabili; localizzazione completa in DE, FR, IT e EN.",
      "tech2.p3": "Export d'emergenza e fiscale aperto: ZIP standard volutamente non crittografato con documenti originali e dati CSV/JSON per accesso duraturo senza app; pulizia immediata dei file temporanei.",
      "tech3.title": "Elaborazione locale e crittografia",
      "tech3.sub": "OCR locale, SQLite/FTS5, anti-duplicati SHA-256, AES-256-GCM & Keystore",
      "tech3.p1": "Elaborazione sul dispositivo: OCR locale con ricostruzione visiva delle righe, ricerca full-text SQLite/FTS5, memoria locale mittenti/IBAN e vista verifica con punteggio di confidenza.",
      "tech3.p2": "Anti-duplicati e prestazioni: protezione a due livelli (hash SHA-256 e controllo metadati prima del salvataggio) e streaming in background per grandi archivi.",
      "tech3.p3": "Crittografia e sicurezza dispositivo: backup completi AES-256-GCM (.cvbackup con PBKDF2-HMAC-SHA256) o ZIP standard, keystore hardware per credenziali, token OAuth e hash PIN, blocco fail-closed, Privacy-Curtain e log silenziati.",
      "tech3.p4": "Zero tracciamento e IA locale opzionale: nessun tracciamento, nessuna telemetria, nessun SDK di analisi. L'IA locale opzionale (es. Qwen 2.5) gira isolata nella sandbox locale senza accesso a rete, terminale né strumenti.",
      "tech4.title": "Protocolli opzionali di backup e sync",
      "tech4.sub": "NAS/SMB, WebDAV-TLS, SFTP/FTPES oltre a Google Drive e OneDrive opzionali",
      "tech4.p1": "NAS e server di casa: sync diretta (Synology, QNAP, Nextcloud) all'orario scelto tramite SMB, WebDAV-TLS (verifica rigorosa dei certificati pubblici; autofirmati solo in rete locale o con opt-in) e SFTP/FTPES (nessun FTP in chiaro).",
      "tech4.p2": "Cloud personale: Google Drive o OneDrive opzionali per i backup crittografati – i token OAuth restano nel keystore hardware, senza server CuraVault.",
      "tech4.p3": "Completamente opzionale: tutte le funzioni di sync e cloud sono disattivate di default – CuraVault può funzionare per sempre al 100 % offline.",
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
      "p1.title": "Resta al sicuro sul tuo telefono",
      "p1.text": "Tutti i documenti, i testi e gli appunti restano nello spazio privato del tuo smartphone. Password e credenziali sono protette dalla sicurezza del dispositivo e il blocco app tiene lontani gli sguardi indiscreti.",
      "p2.title": "Nessun server, pieno controllo sui backup",
      "p2.text": "Nessuna registrazione, nessun server CuraVault. Salva i tuoi dati protetti da password o in un archivio ZIP aperto – i file temporanei vengono ripuliti automaticamente.",
      "p3.title": "100 % gratuita, senza pubblicità e senza tracciamento",
      "p3.text": "Tutte le funzioni di CuraVault sono e restano gratuite e prive di pubblicità – senza strumenti di analisi, ID pubblicitari né cookie. Se vuoi, puoi sostenere lo sviluppo con una mancia facoltativa (Tip Jar).",
      "p4.title": "Riconoscimento smart che non invia nulla fuori",
      "p4.text": "Lettura del testo, memoria dei mittenti e IA locale opzionale lavorano completamente offline sul tuo telefono – senza inviare dati a server esterni.",
      "faq.title": "Domande frequenti – spiegate in modo chiaro",
      "faq1.q": "Quali lingue, valute e tipi di fattura supporta CuraVault?",
      "faq1.a": "CuraVault è disponibile in italiano, tedesco, francese e inglese, con 10 valute principali a scelta (tra cui CHF, EUR, USD, GBP) e tassi offline personalizzabili. L'app riconosce automaticamente oltre 260 fornitori, fatture QR, fatture elettroniche ed estratti conto (tutti gli standard nella sezione tecnica qui sopra).",
      "faq2.q": "Posso usare CuraVault solo per i documenti – e provarla senza rischi?",
      "faq2.a": "Sì. Con la modalità solo documenti nascondi budget e finanze con un interruttore e usi CuraVault come puro archivio digitale con ricerca nel testo, promemoria garanzie e anti-duplicati. I dati di esempio ben segnalati ti permettono di provare l'app e rimuoverli con 1 tocco.",
      "faq3.q": "Come funziona la scansione automatica – e cosa succede se una foto è sfocata?",
      "faq3.a": "Il riconoscimento di testo, codici QR e fatture elettroniche gira interamente sul tuo telefono, senza caricare nulla online. Se una scansione è incerta, l'app ti chiede una conferma rapida – e ricorda automaticamente la correzione per la volta successiva.",
      "faq4.q": "Come tengo sotto controllo estratti conto, budget e costi fissi?",
      "faq4.a": "Importi gli estratti bancari e di carte come file – CuraVault evita automaticamente doppi conteggi e converte le valute estere. Nell'area Finanze vedi saldo mensile, budget, costi fissi, entrate come lo stipendio e ordini permanenti a colpo d'occhio (formati bancari nella sezione tecnica qui sopra).",
      "faq5.q": "Come salvo i miei dati – e posso accedervi in emergenza anche senza l'app?",
      "faq5.a": "Per i backup scegli liberamente tra una copia crittografata con password o un normale file ZIP. In più c'è un export d'emergenza e fiscale in formato ZIP aperto con tutti i PDF e le tabelle, leggibili per sempre anche senza app.",
      "faq6.q": "Posso salvare i backup automaticamente sul mio NAS o sul mio cloud?",
      "faq6.a": "Sì, in modo del tutto facoltativo e diretto – senza passare dai nostri server. CuraVault si collega in modo protetto al tuo NAS (Synology, QNAP, Nextcloud) o al tuo account Google Drive o OneDrive (protocolli supportati nella sezione tecnica qui sopra).",
      "faq7.q": "Come sono protetti i miei documenti, le password e l'app stessa?",
      "faq7.a": "Puoi bloccare CuraVault con impronta, volto o PIN, e quando cambi app una schermata scura protegge da sguardi indiscreti. Credenziali e PIN restano crittografati nella sicurezza del dispositivo e non vengono mai esportati nei backup normali (dettagli nella sezione tecnica qui sopra).",
      "faq8.q": "L'IA locale opzionale invia dati su Internet?",
      "faq8.a": "No. Se scarichi una volta il modello linguistico opzionale (es. Qwen 2.5), dopo lavora completamente offline e isolato sul tuo telefono – senza accesso a Internet e senza inviare dati all'esterno.",
      "faq9.q": "CuraVault è davvero gratuita – e cos'è il Tip Jar?",
      "faq9.a": "Sì. Tutte le funzioni sono e restano 100 % gratuite, senza pubblicità e senza tracciamento – senza abbonamenti né paywall. Chi desidera sostenere lo sviluppo indipendente può lasciare una piccola mancia facoltativa tramite Tip Jar (Google Play Billing); CuraVault non riceve alcun dato di pagamento.",
      "faq.tech_link": "Vedi tutti gli standard tecnici e i dettagli di sicurezza ↑",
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
      "hero.eyebrow": "New: v1.0.8 · On Google Play · No account needed",
      "hero.title": "Done with paperwork and <span class=\"accent\">bill chaos.</span>",
      "hero.lead": "Snap bills, receipts, and contracts – CuraVault files everything automatically, reminds you of due dates and warranties, and shows where your money goes. Everything stays private on your phone with no account, no cloud lock-in, and no ads.",
      "badge.ocr": "Scan & auto-sort",
      "badge.aes": "Private & zero tracking",
      "badge.currency": "4 languages · 10 currencies",
      "badge.privacy": "No account · No cloud lock-in",
      "cta.play": "Get it on Google Play",
      "cta.screenshots": "View screenshots",
      "shots.kicker": "App Tour · v1.0.8",
      "shots.title": "See CuraVault in action",
      "shots.lead": "7 real screens from v1.0.8 – from your home overview, fast scanning, search, and spending to budgets and private backups. Tap any screen to enlarge.",
      "shots.hint": "Swipe or use arrows · Tap for fullscreen",
      "shots.prev": "Previous screenshot",
      "shots.next": "Next screenshot",
      "shots.close": "Close",
      "shots.region": "App screenshots",
      "shots.dots": "Select screenshot",
      "shot1.title": "Everything important at a glance",
      "shot1.desc": "Open bills, this month's spending, and your latest receipts – right on your phone.",
      "shot1.alt": "CuraVault home screen: open bills, this month's spending, and recent receipts right on your phone",
      "shot2.title": "Scan instead of typing",
      "shot2.desc": "Snap a photo or share a file – amount, date, and sender are filled in automatically, including QR & e-invoices.",
      "shot2.alt": "CuraVault scan view: amount, date, and sender recognized automatically from bills and receipts",
      "shot3.title": "Find any receipt in seconds",
      "shot3.desc": "Search across all your documents, filter quickly, and track warranties – even completely offline.",
      "shot3.alt": "CuraVault archive: full-text search across documents, quick filters, and warranty reminders offline",
      "shot4.title": "See where your money goes",
      "shot4.desc": "Import bank and card statements, see your monthly balance, and understand your spending by category.",
      "shot4.alt": "CuraVault finance overview: bank and card statements, monthly balance, and spending by category",
      "shot5.title": "Budgets & fixed costs under control",
      "shot5.desc": "Keep rent, subscriptions, salary, standing orders, and savings goals neatly in view – without spreadsheets.",
      "shot5.alt": "CuraVault budgets and fixed costs: rent, subscriptions, salary, standing orders, and savings goals",
      "shot6.title": "Privacy & safe backups",
      "shot6.desc": "Lock the app with biometrics or PIN and back up your vault encrypted – locally, to your NAS, or to your own cloud.",
      "shot6.alt": "CuraVault settings: biometric or PIN app lock and encrypted backups locally, to NAS, or to personal cloud",
      "shot7.title": "Quick check, neatly filed",
      "shot7.desc": "If a photo is ever unclear, CuraVault asks you to confirm once – and remembers your correction automatically next time.",
      "shot7.alt": "CuraVault review screen: quick confirmation for blurry receipts, remembered automatically next time",
      "features.kicker": "Features · v1.0.8",
      "features.title": "Everything you need. Nothing that spies on you.",
      "features.lead": "Whether you just want tidy paperwork or also want a clear view of your finances – CuraVault adapts to you.",
      "f1.title": "Know which bills are still unpaid",
      "f1.text": "Snap bills and receipts in seconds – amount, date, and sender are read right on your phone (including QR bills & e-invoices), and one tap marks them paid.",
      "f2.title": "Auto-sorted instead of folder chaos",
      "f2.text": "CuraVault recognizes over 260 common providers on its own. If a scan is unclear, confirm once – and the app remembers your correction on your phone next time.",
      "f3.title": "Never hunt for a warranty receipt again",
      "f3.text": "Find any contract or receipt in seconds with full-text search, stay ahead of expiring warranties, and stop duplicate uploads automatically – even offline.",
      "f4.title": "Budgets & fixed costs made simple",
      "f4.text": "Import bank and card statements, check your monthly balance, and plan budgets, rent, subscriptions, salary, and standing orders – with zero double-counting.",
      "f5.title": "At home in 4 languages & 10 currencies",
      "f5.text": "Francs, euros, dollars, or pounds: pick your primary currency freely, use editable offline rates while traveling, and use the app in English, German, French, or Italian.",
      "f6.title": "Documents only? No problem.",
      "f6.text": "Don't need finance tracking? Hide budgets and spending completely with one toggle. Open all common files – even password-protected PDFs – right inside the app.",
      "f7.title": "Locked tight – for your eyes only",
      "f7.text": "Protect the app with biometrics or PIN. The screen hides automatically when you switch apps, and sensitive credentials stay locked inside your phone's secure storage.",
      "f8.title": "Your backups, your rules",
      "f8.text": "Save password-protected backups on your phone, on your own home server (NAS), or optionally in your own cloud – with no middleman servers.",
      "f9.title": "Free, ad-free & always exportable",
      "f9.text": "Every feature stays 100% free, ad-free, and tracking-free forever (optional Tip Jar). With open emergency export, your documents stay readable anytime without the app.",
      "features.tech_link": "For tech enthusiasts: all supported standards & security details below ↓",
      "mock.alt": "CuraVault app preview",
      "mock.offline": "No Cloud",
      "mock.search": "Search bills, receipts & warranties …",
      "mock.overview": "Monthly balance",
      "mock.checked": "On your phone ✓",
      "mock.sub": "Income, spending & budgets at a glance",
      "mock.recent": "Open bills & quick checks",
      "mock.item1": "Health insurance · Bill",
      "mock.meta1": "Due soon · Mark paid in 1 tap",
      "mock.item2": "Review electricity bill",
      "mock.meta2": "Quick confirm · Learns automatically",
      "mock.tag2": "Check",
      "mock.item3": "Warranty · Laptop Pro",
      "mock.meta3": "18M left · Receipt ready",
      "mock.tabs.label": "Choose app view",
      "mock.tab.overview": "Cockpit",
      "mock.tab.statement": "Finance",
      "mock.tab.vault": "Vault",
      "mock.st.title": "Spending & bank statements",
      "mock.st.verified": "No duplicates ✓",
      "mock.st.sub": "Bank & card statements imported easily",
      "mock.st.tx": "Budgets & fixed costs",
      "mock.st.m1": "Housing & energy",
      "mock.st.c1": "Fixed costs · 92% of monthly budget",
      "mock.st.m2": "Groceries & everyday",
      "mock.st.c2": "Sorted automatically",
      "mock.st.m3": "Mobility & transit",
      "mock.st.c3": "Foreign currencies included",
      "mock.v.title": "Privacy & Security",
      "mock.v.bio": "App lock ✓",
      "mock.v.count": "Strongly encrypted",
      "mock.v.backup": "No account · No ads · No tracking",
      "mock.v.folders": "Backup & Export",
      "mock.v.f1": "Password-protected backup",
      "mock.v.f1m": "Local, on your NAS or own cloud",
      "mock.v.t1": "Safe",
      "mock.v.f2": "Emergency export",
      "mock.v.f2m": "All files readable without the app",
      "mock.v.f3": "Try risk-free",
      "mock.v.f3m": "Clear sample data in 1 tap",
      "mock.v.t3": "Demo",
      "why.kicker": "Why CuraVault?",
      "storage.kicker": "Storage & Sync",
      "storage.title": "You decide where your data lives",
      "storage.lead": "From a purely offline phone vault to automatic backups on your own home server or personal cloud – always direct, with no CuraVault servers in between.",
      "st1.badge": "Default",
      "st1.title": "Only on your phone",
      "st1.text": "By default, all documents, text, and data stay exclusively in your phone's protected storage. Passwords and credentials are kept safe in your device's secure storage.",
      "st2.badge": "Backup & Export",
      "st2.title": "Encrypted backup & open emergency export",
      "st2.text": "Create a password-protected full backup or a standard ZIP archive whenever you want. For emergencies or tax season, export all files in plain readable formats with no app lock-in.",
      "st3.badge": "Home Server / NAS",
      "st3.title": "Own NAS / Home Server (Synology, QNAP, Nextcloud)",
      "st3.text": "Back up your data automatically at your chosen time straight to your own NAS at home – transferred securely with no third-party cloud.",
      "st4.badge": "Optional",
      "st4.title": "Your Own Cloud (Google Drive & OneDrive)",
      "st4.text": "If you prefer, store your password-protected backups directly in your own Google Drive or OneDrive account – with no middleman servers.",
      "why.lead": "Built for anyone who wants tidy bills, contracts, and finances – without tech headaches and without handing private files to third-party clouds.",
      "why1.tag": "Helpful every day",
      "why1.title": "Less typing, faster filing",
      "why1.text": "CuraVault recognizes common providers, QR bills, and e-invoices right on your phone. For unclear receipts, it asks for a quick confirmation and remembers your correction next time.",
      "why1.b1": "Clear confirmation for blurry scans – done in seconds",
      "why1.b2": "Remembers your senders & categories right on your phone",
      "why1.b3": "Everything stays local – no receipt is ever uploaded",
      "why2.tag": "Tidy & protected",
      "why2.title": "Your pocket-sized paperless archive",
      "why2.text": "Contracts, bills, and receipts are always seconds away – even in Documents-Only mode without finance tools. Duplicate files are caught automatically, and sample data lets you try risk-free.",
      "why2.b1": "Handles photos, PDFs (even password-protected) & e-invoices",
      "why2.b2": "Warranty tracker & automatic duplicate protection",
      "why2.b3": "Try risk-free – clear sample data anytime in 1 tap",
      "why3.tag": "Finances & control",
      "why3.title": "Clear insight instead of surprises",
      "why3.text": "Import your bank statements, keep fixed costs, income, and budgets under control across 10 currencies – and stay in full control with encrypted backups and open export.",
      "why3.b1": "Monthly balance, budgets, fixed costs, salary & standing orders",
      "why3.b2": "10 currencies (offline too) & 4 languages",
      "why3.b3": "Free forever, ad-free & zero tracking",
      "tech.kicker": "For Tech Enthusiasts",
      "tech.title": "Standards & security in detail",
      "tech.lead": "You don't need to worry about any of this day to day. If you'd like to inspect the exact formats, standards, and security architecture under the hood, just expand the sections below.",
      "tech1.title": "Supported invoice & QR standards",
      "tech1.sub": "Swiss-QR, EPC-QR/GiroCode, e-invoices, RKSV, pagoPA & 262+ providers",
      "tech1.p1": "QR payment standards: Swiss-QR, EPC-QR / GiroCode (DE/AT/EU), Austrian RKSV receipt QRs, and Italian pagoPA QRs.",
      "tech1.p2": "Structured e-invoices (embedded & standalone): ZUGFeRD, Factur-X, UBL 2.1 / Peppol, and FatturaPA-XML.",
      "tech1.p3": "Provider recognition: Over 262 built-in providers across CH, DE, AT, FR, IT, GB, and US – including mergers like Credit Suisse → UBS.",
      "tech1.p4": "Additional file formats: PDF (including in-viewer password prompt), XML, JPG, PNG, and HEIC/HEIF.",
      "tech2.title": "Bank statements, currencies & export",
      "tech2.sub": "PDF, CSV, ISO-20022 CAMT.053, OFX/QFX, 10 currencies & open ZIP",
      "tech2.p1": "Statement import: Bank and credit card statements via PDF layout parsing, CSV, ISO-20022 CAMT.053, plus OFX & QFX (v1 & v2, great for US/UK banks too) with double-count protection.",
      "tech2.p2": "Currencies & languages: 10 freely selectable primary currencies (CHF, EUR, USD, GBP, CAD, AUD, SEK, NOK, DKK, PLN) with customizable offline reference rates; fully localized in DE, FR, IT, and EN.",
      "tech2.p3": "Open emergency & tax export: Intentionally unencrypted standard ZIP containing original documents plus CSV/JSON data for long-term access without app lock-in; temporary files are purged immediately and on startup.",
      "tech3.title": "Local processing & encryption",
      "tech3.sub": "On-device OCR, SQLite/FTS5, SHA-256 duplicate guard, AES-256-GCM & keystore",
      "tech3.p1": "On-device processing: Local OCR with visual line reconstruction, SQLite/FTS5 full-text search, local sender/IBAN memory, and Triage review view with transparent confidence score.",
      "tech3.p2": "Duplicate protection & performance: Two-stage duplicate guard (SHA-256 file hash & metadata check before saving) and smooth background-isolate streaming for large archives.",
      "tech3.p3": "Encryption & device protection: AES-256-GCM full backups (.cvbackup with PBKDF2-HMAC-SHA256) or standard ZIP, hardware keystore for credentials, OAuth tokens & PIN hash, fail-closed app lock, privacy curtain, and silenced release logs.",
      "tech3.p4": "Zero tracking & optional local AI: Zero tracking, zero telemetry, no analytics SDKs. Optional on-device AI (e.g. Qwen 2.5) runs completely isolated in the local sandbox with no network, terminal, or tool access.",
      "tech4.title": "Optional backup & sync protocols",
      "tech4.sub": "NAS/SMB, WebDAV-TLS, SFTP/FTPES plus optional Google Drive & OneDrive",
      "tech4.p1": "NAS & home server: Direct sync (e.g. Synology, QNAP, Nextcloud) on your chosen daily schedule over SMB, WebDAV-TLS (strict certificate validation for public servers; self-signed only on local networks or via explicit opt-in), and SFTP/FTPES (no plaintext FTP).",
      "tech4.p2": "Personal cloud: Optional Google Drive or OneDrive for password-protected full backups – OAuth tokens stay in the hardware keystore, with zero CuraVault relay servers.",
      "tech4.p3": "Completely optional: All sync and cloud features are off by default – CuraVault works 100% offline indefinitely.",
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
      "p1.title": "Stays safely on your phone",
      "p1.text": "All documents, text, and notes remain inside your phone's private storage. Passwords and credentials are kept in your device's secure storage, and app lock keeps prying eyes out.",
      "p2.title": "No servers, full backup control",
      "p2.text": "No sign-up, no CuraVault servers. Save password-protected backups or open ZIP archives – temporary export files are cleaned up automatically.",
      "p3.title": "100% free, ad-free & no tracking",
      "p3.text": "All CuraVault features are and remain 100% free and ad-free – with no analytics tools, ad IDs, or cookies. If you want, you can optionally support development via the Tip Jar.",
      "p4.title": "Smart recognition that never calls home",
      "p4.text": "Text reading, sender memory, and optional local AI all run completely offline on your phone – without sending any data to external servers.",
      "faq.title": "Frequently asked questions – plain & simple",
      "faq1.q": "Which languages, currencies, and bill types does CuraVault support?",
      "faq1.a": "CuraVault is available in English, German, French, and Italian, with 10 selectable primary currencies (including CHF, EUR, USD, GBP) and editable offline rates. It automatically recognizes over 260 common providers plus QR bills, e-invoices, and bank statements (see all supported standards in the technical section above).",
      "faq2.q": "Can I use CuraVault for documents only – and try it risk-free first?",
      "faq2.a": "Yes. Documents-Only mode hides budgets and finances completely with a single toggle, turning CuraVault into a pure digital archive with full-text search, warranty tracker, and duplicate protection. Clearly labeled sample data is included so you can try everything and clear it in 1 tap.",
      "faq3.q": "How does automatic scanning work – and what happens if a photo is blurry?",
      "faq3.a": "Text, QR code, and e-invoice recognition runs completely on your phone without uploading a single file. If a scan is ever uncertain, the app asks for a quick confirmation – and automatically remembers your correction next time.",
      "faq4.q": "How do I keep track of bank statements, budgets, and fixed costs?",
      "faq4.a": "Just import your bank and card statements as files – CuraVault automatically avoids double-counting and converts foreign currencies. The Finance tab gives you a clear view of your monthly balance, budgets, fixed costs, income like salary, and standing orders (supported bank formats are listed in the technical section above).",
      "faq5.q": "How do I back up my data – and can I reach it in an emergency without the app?",
      "faq5.a": "For backups, choose freely between a password-protected encrypted archive or a standard ZIP file. There's also an open emergency and tax export as a plain ZIP with all PDFs and tables, so your records stay readable forever without the app.",
      "faq6.q": "Can I back up automatically to my NAS or personal cloud?",
      "faq6.a": "Yes, completely optionally and always directly – never through our servers. CuraVault connects securely to your own home server (e.g. Synology, QNAP, Nextcloud) or your personal Google Drive or OneDrive (supported protocols are listed in the technical section above).",
      "faq7.q": "How are my documents, passwords, and the app itself protected?",
      "faq7.a": "You can lock CuraVault with biometrics or a PIN, and an automatic dark screen shields your vault when switching apps. Credentials and your PIN are encrypted in your device's secure storage and never exported into standard backups (see more in the technical section above).",
      "faq8.q": "Does the optional local AI send data over the internet?",
      "faq8.a": "No. If you download the optional on-device language model (e.g. Qwen 2.5) once, it runs completely offline and isolated on your phone afterwards – with no internet access and zero outgoing data.",
      "faq9.q": "Is CuraVault really completely free – and what is the Tip Jar?",
      "faq9.a": "Yes. All features are and remain 100% free, ad-free, and without tracking – with no subscription or paywall. If you'd like to support independent development, you can leave a voluntary tip via the Tip Jar (Google Play Billing); CuraVault never receives any payment data.",
      "faq.tech_link": "View all technical standards & security details ↑",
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
