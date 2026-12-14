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
      "meta.description": "CuraVault (v1.0.4) auf Google Play: Dein privater Dokumenten-, Vertrags- & Beleg-Tresor – optional mit Finanzen, Kreditkarten-Doppelzählungsschutz & DACH-Anbieter-Erkennung. AES-256 lokal, 100 % offline.",
      "a11y.skip": "Zum Inhalt springen",
      "a11y.menu": "Menü öffnen",
      "a11y.lang": "Sprache wählen",
      "nav.features": "Funktionen",
      "nav.storage": "Speicher & Sync",
      "nav.voting": "Roadmap & Voting",
      "nav.privacy": "Datenschutz",
      "nav.contact": "Kontakt",
      "hero.eyebrow": "v1.0.4 · Jetzt auf Google Play · Offline-First",
      "hero.title": "Dein privater Dokumenten- & Finanztresor – <span class=\"accent\">100 % offline.</span>",
      "hero.lead": "Dein privater Dokumenten-, Vertrags- & Beleg-Tresor – optional mit Finanz- & Budgetübersicht. Frei wählbare Hauptwährung (EUR, CHF, USD, GBP, …) mit lokalen Offline-Wechselkursen, komplett verschlüsselt auf deinem Gerät.",
      "badge.aes": "AES-256 lokal",
      "badge.docmode": "Optionaler Dokumenten-Modus",
      "badge.currency": "EUR, CHF, USD & mehr · Offline-Kurse",
      "badge.privacy": "Kein Cloud-Zwang · Kein Tracking",
      "cta.play": "Bei Google Play laden",
      "cta.feature": "Roadmap & Feature-Voting",
      "features.kicker": "Funktionen · v1.0.4",
      "features.title": "Alles, was du brauchst. Nichts, was dich ausspioniert.",
      "features.lead": "Nutze CuraVault rein als privaten Dokumenten-, Vertrags- und Beleg-Tresor – oder aktiviere zusätzlich die volle Finanz- & Budgetübersicht. 100 % lokal.",
      "f1.title": "Verschlüsselter Tresor",
      "f1.text": "Alle Dokumente, Verträge und Finanzdaten werden mit AES-256 lokal verschlüsselt und per Biometrie oder PIN geschützt.",
      "f2.title": "Sauberer Erststart & Dokumenten-Modus",
      "f2.text": "Wähle bereits beim Erststart Währung, Modus („Komplett“ oder „Nur Dokumenten-Tresor“) und deine tägliche Sync-Uhrzeit – Finanzen & Budgets bleiben jederzeit per Schalter ausblendbar.",
      "f3.title": "Freie Hauptwährung & Offline-Kurse",
      "f3.text": "Für DACH & international: Frei wählbare Hauptwährung (EUR, CHF, USD, GBP, …) mit automatischer Länder-Voreinstellung und 100 % lokalen Offline-Wechselkursen für Fremdwährungs-Belege.",
      "f4.title": "Mehrfach-PDF-Import, OCR & Swiss-QR",
      "f4.text": "Importiere mehrere PDFs gleichzeitig mit automatischem SHA-256-Duplikatschutz. On-Device OCR und Swiss-QR-Rechnungsscanner laufen komplett offline auf deinem Gerät.",
      "f5.title": "Archiv-Mehrfachbearbeitung & offene Rechnungen",
      "f5.text": "Sammel-Bearbeitung im Archiv, Rechts-Wischen zum Bezahlen offener Rechnungen und automatische Kundennummer-Erkennung – ergänzt durch lokales Lernen und Absender-Zusammenführung.",
      "f6.title": "Finanzen, Kreditkarten & DACH-Anbieter",
      "f6.text": "Bank- & Kreditkartenabrechnungen mit Saldo-Prüfung, CH/DACH-Anbieter-Erkennung und automatischem Doppelzählungs-Schutz zwischen Bankkonto und Kreditkarte – plus Fixkosten-Erkennung und Live-Suche.",
      "f7.title": "Voll-Backup (ZIP) & Sync-Ziele",
      "f7.text": "Komplettes ZIP-Backup inkl. Datenbank, PDFs, eigener Kategorien & Einstellungen – direkt speicherbar (Lokal / Google Drive), teilbar (OneDrive) oder auf NAS / Sync-Ziel zu frei wählbarer täglicher Sync-Uhrzeit.",
      "f8.title": "Steuer-ZIP- & Notfall-Export",
      "f8.text": "Exportiere alle steuerrelevanten Unterlagen oder wichtige Dokumente für den Notfall mit einem Klick als offenes ZIP – ohne Vendor-Lock-in.",
      "f9.title": "Lokale KI",
      "f9.text": "Optionales On-Device-Sprachmodell (SLM) für smarte Zusammenfassungen – komplett isoliert, ohne dass Daten das Gerät verlassen.",
      "beta": "BETA",
      "mock.alt": "CuraVault App-Vorschau",
      "mock.offline": "100 % Offline",
      "mock.search": "Belege, Verträge & Volltext …",
      "mock.overview": "Übersicht · EUR (frei wählbar)",
      "mock.checked": "Offline-Kurse ✓",
      "mock.sub": "CHF 310.00 · USD 84.20 · 100 % lokal",
      "mock.recent": "Letzte Belege & Verträge",
      "mock.item1": "Krankenkasse · Offen",
      "mock.meta1": "Kunden-Nr. · Wischen = Bezahlt",
      "mock.item2": "Garantie · Laptop Pro",
      "mock.meta2": "Elektronik · 24M Garantie",
      "mock.item3": "Voll-Backup (ZIP)",
      "mock.meta3": "DB, PDFs & Kategorien · Lokal / NAS",
      "mock.tabs.label": "App-Ansicht wählen",
      "mock.tab.overview": "Übersicht",
      "mock.tab.statement": "Kontoauszug",
      "mock.tab.vault": "Tresor",
      "mock.st.title": "Finanzen & Kreditkarte · EUR / CHF",
      "mock.st.verified": "Doppelschutz ✓",
      "mock.st.sub": "CH/DACH-Anbieter · Live-Suche · Fixkosten",
      "mock.st.tx": "Transaktionen & Fixkosten",
      "mock.st.m1": "Miete & Nebenkosten",
      "mock.st.c1": "Fixkosten · Laufend erkannt",
      "mock.st.m2": "SBB / Bahn · Swiss-QR",
      "mock.st.c2": "Mobilität · Offline-Kurs CHF→EUR",
      "mock.st.m3": "Streaming-Abo",
      "mock.st.c3": "Fixkosten · Beendet erkannt",
      "mock.v.title": "Nur Dokumenten-Tresor",
      "mock.v.bio": "Finanzen aus ✓",
      "mock.v.count": "148 Dokumente",
      "mock.v.backup": "Mehrfach-PDF · SHA-256-Duplikatschutz",
      "mock.v.folders": "Tresor & Voll-Backup",
      "mock.v.f1": "Verträge & Versicherungen",
      "mock.v.f1m": "Sammel-Bearbeitung · Volltext-OCR",
      "mock.v.f2": "Steuern 2026",
      "mock.v.f2m": "42 Belege · Steuer-ZIP bereit",
      "mock.v.f3": "Voll-Backup (ZIP)",
      "mock.v.f3m": "Lokal, Drive, OneDrive oder NAS",
      "why.kicker": "Warum CuraVault?",
      "storage.kicker": "Speicher & Sync",
      "storage.title": "Du entscheidest, wo deine Daten liegen",
      "storage.lead": "Vom komplett isolierten Smartphone-Tresor über Voll-Backup (ZIP) bis zum direkten Synology- & QNAP-NAS-Sync – immer ohne CuraVault-Server.",
      "st1.badge": "Standard",
      "st1.title": "100 % Lokal",
      "st1.text": "Alle Daten und Belege bleiben ausschliesslich AES-256-verschlüsselt auf deinem Smartphone. Keine Internetverbindung nötig.",
      "st2.badge": "Voll-Backup ZIP",
      "st2.title": "Voll-Backup (ZIP) & Notfall-Export",
      "st2.text": "Komplettes ZIP-Backup inkl. Datenbank, PDFs, eigener Kategorien & Einstellungen – direkt speicherbar (Lokal / Google Drive), teilbar (z. B. OneDrive) oder als offenes Steuer-/Notfall-ZIP ohne Lock-in.",
      "st3.badge": "SMB & WebDAV",
      "st3.title": "Eigenes NAS / Private Cloud (Synology, QNAP, Nextcloud)",
      "st3.text": "Direkte Dokumenten-Synchronisation zu deiner frei wählbaren täglichen Sync-Uhrzeit und Voll-Backups direkt auf dein eigenes NAS (z. B. QNAP, Synology, Nextcloud) über SMB oder WebDAV – ohne Drittanbieter-Cloud.",
      "st4.badge": "Optional",
      "st4.title": "Eigene öffentliche Cloud (Google Drive & OneDrive)",
      "st4.text": "Speichere Voll-Backups direkt in Google Drive, teile sie z. B. über OneDrive oder synchronisiere verschlüsselt mit deinem eigenen Cloud-Konto – ohne CuraVault-Zwischenserver.",
      "why.lead": "Entwickelt für alle im DACH-Raum und international, die Ordnung in Dokumenten und optional in ihren Finanzen wollen – ohne IT-Bastelei und ohne fremde Cloud.",
      "why1.tag": "Dokumenten-Modus · Kein Server",
      "why1.title": "Die Paperless-Alternative für Android – auf Wunsch rein als Dokumenten-Tresor",
      "why1.text": "Du suchst ein privates Dokumenten-, Vertrags- und Beleg-Archiv ohne NAS, Docker oder Finanz-Ballast? Wähle direkt beim Erststart (oder jederzeit in den Einstellungen) den Modus „Nur Dokumenten-Tresor“.",
      "why1.b1": "Direkt beim Erststart wählbar: „Komplett“ oder „Nur Dokumenten-Tresor“",
      "why1.b2": "Kein Heimserver, kein Docker, kein VPN – On-Device OCR & AES-256 lokal",
      "why1.b3": "Voll-Backup (ZIP) & frei wählbare tägliche Sync-Uhrzeit (Drive, OneDrive, NAS)",
      "why2.tag": "100 % Offline-Import",
      "why2.title": "Mehrfach-PDF-Import & Offline-Scan ohne Cloud-Zwang (Alternative zu Adobe Scan)",
      "why2.text": "Importiere beliebig viele PDFs auf einmal mit SHA-256-Duplikatschutz oder scanne Belege direkt ab. Archiv-Mehrfachbearbeitung, Rechts-Wischen zum Bezahlen offener Rechnungen, Kundennummer-Erkennung und Swiss-QR laufen komplett offline.",
      "why2.b1": "Mehrfach-PDF-Import (SHA-256) & Sammel-Bearbeitung im Archiv",
      "why2.b2": "On-Device OCR, Swiss-QR, Kundennummer-Erkennung & Rechts-Wischen zum Bezahlen",
      "why2.b3": "Keine Anmeldung, kein Zwangs-Abo, keine Cloud-Speicherung",
      "why3.tag": "DACH & International",
      "why3.title": "EUR, CHF, USD & mehr – Verträge, Steuern & optionale Finanzen im Griff",
      "why3.text": "Wähle deine Hauptwährung frei (EUR, CHF, USD, GBP, …) mit 100 % lokalen Offline-Wechselkursen. Bei aktiviertem Finanzbereich helfen CH/DACH-Anbieter-Erkennung, Kreditkartenabrechnungen mit Doppelzählungs-Schutz und Fixkosten-Erkennung.",
      "why3.b1": "Frei wählbare Hauptwährung & 100 % lokale Offline-Wechselkurse",
      "why3.b2": "CH/DACH-Anbieter-Erkennung & Doppelzählungs-Schutz (Bankkonto & Kreditkarte)",
      "why3.b3": "1-Klick-Steuer-ZIP- & Notfall-Export ohne Vendor-Lock-in",
      "voting.kicker": "Roadmap & Community",
      "voting.title": "Roadmap & Live-Feature-Voting",
      "voting.lead": "Sieh dir an, was in v1.0.4 bereits umgesetzt ist, was für v1.1 geplant ist – und stimme mit 👍 auf GitHub über kommende Features ab.",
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
      "status.released.v104": "Umgesetzt (v1.0.4)",
      "roadmap.label.v11": "Roadmap · v1.1",
      "roadmap.label.v104": "Release · v1.0.4",
      "rm.subcat.title": "Unterkategorien (2 Ebenen)",
      "rm.subcat.body": "Eigene Hauptkategorien mit feineren Unterkategorien (2 Ebenen) für noch präzisere Dokumenten-, Vertrags- und Finanzablage – geplant für v1.1.",
      "rm.cards.title": "CH/DACH-Anbieter-Erkennung & Kreditkartenabrechnungen",
      "rm.cards.body": "Erkennung typischer CH/DACH-Anbieter sowie Import von Kreditkartenabrechnungen mit automatischem Doppelzählungs-Schutz zwischen Bankkonto und Kreditkarte.",
      "rm.archive.title": "Archiv-Mehrfachbearbeitung & offene Rechnungen",
      "rm.archive.body": "Sammel-Bearbeitung im Archiv, Rechts-Wischen zum Bezahlen offener Rechnungen sowie automatische Kundennummer-Erkennung – komplett offline.",
      "rm.onboarding.title": "Sauberer Erststart, Dokumenten-Modus & tägliche Sync-Uhrzeit",
      "rm.onboarding.body": "Direkt beim Erststart Währung, Modus („Komplett“ oder „Nur Dokumenten-Tresor“) und frei wählbare tägliche Sync-Uhrzeit festlegen – inkl. Voll-Backup (ZIP).",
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
      "p1.title": "Alles bleibt auf deinem Gerät",
      "p1.text": "Dokumente, OCR-Texte und Kontoauszüge werden lokal mit AES-256 verschlüsselt gespeichert.",
      "p2.title": "Keine Server, volle Backup-Freiheit",
      "p2.text": "Keine Registrierung, keine CuraVault-Server. Erstelle jederzeit ein Voll-Backup (ZIP) inkl. Datenbank, PDFs, Kategorien & Einstellungen – lokal, in Google Drive, teilbar (z. B. OneDrive) oder direkt auf dein NAS (SMB/WebDAV).",
      "p3.title": "Kein Tracking, keine Werbung",
      "p3.text": "Keine Analyse-SDKs, keine Werbe-IDs, keine Cookies – weder in der App noch auf dieser Website.",
      "p4.title": "Lokale KI ohne „Nach-Hause-Telefonieren“",
      "p4.text": "Die optionale On-Device-KI (z. B. Qwen 2.5) ist kein KI-Agent und hat weder Netzwerk-, Terminal- noch Tool-Zugriff. Nach dem einmaligen Download läuft sie komplett isoliert in der lokalen Sandbox.",
      "faq.title": "Häufige Fragen zu Währungen, Dokumenten-Modus, Backups & lokaler KI",
      "faq1.q": "Funktioniert CuraVault auch in Deutschland, Österreich und international – oder nur mit CHF?",
      "faq1.a": "CuraVault ist für den gesamten DACH-Raum und international ausgelegt. Du wählst deine Hauptwährung frei (EUR, CHF, USD, GBP, …) mit automatischer Länder-Voreinstellung. Fremdwährungs-Belege werden mit 100 % lokalen Offline-Wechselkursen umgerechnet. Schweizer Stärken wie Swiss-QR-Rechnungen und Bankauszugs-Importe sind zusätzlich integriert.",
      "faq2.q": "Kann ich CuraVault auch rein als Dokumenten-Tresor ohne Finanz- & Budgetbereich nutzen?",
      "faq2.a": "Ja. Bereits beim Erststart oder jederzeit mit einem Schalter in den Einstellungen wählst du zwischen „Komplett“ und „Nur Dokumenten-Tresor“. So nutzt du CuraVault pur als privaten, AES-256-verschlüsselten Dokumenten-, Vertrags- und Beleg-Tresor (Paperless-Alternative für Android) – inklusive Mehrfach-PDF-Import mit SHA-256-Duplikatschutz, Archiv-Mehrfachbearbeitung und On-Device OCR.",
      "faq3.q": "Wie sichere ich meine Daten bei Geräteverlust (Voll-Backup, NAS, Cloud)?",
      "faq3.a": "Du bist nicht an ein einzelnes Gerät gebunden: Erstelle jederzeit ein Voll-Backup (ZIP) inklusive Datenbank, PDFs, eigener Kategorien und Einstellungen – direkt speicherbar (lokal oder Google Drive), teilbar (z. B. OneDrive) oder mit frei wählbarer täglicher Sync-Uhrzeit direkt auf dein NAS / Sync-Ziel (Synology, QNAP, Nextcloud über SMB/WebDAV), ganz ohne CuraVault-Zwischenserver.",
      "faq4.q": "Funktioniert CuraVault mit Synology- & QNAP-NAS (SMB / WebDAV)?",
      "faq4.a": "Ja. Du kannst deine verschlüsselten Dokumente und Voll-Backups direkt über SMB im Heimnetzwerk oder über WebDAV mit deinem eigenen NAS (z. B. Synology, QNAP oder Nextcloud) synchronisieren – ganz ohne Docker-Container und ohne fremde Cloud.",
      "faq5.q": "Kann die optionale lokale KI (z. B. Qwen 2.5) nach Hause telefonieren?",
      "faq5.a": "Nein. Das On-Device-Sprachmodell ist kein KI-Agent und besitzt weder Netzwerk-, Terminal- noch Tool-Zugriff. Nach dem optionalen, einmaligen Modell-Download läuft die Textverarbeitung vollständig isoliert in der lokalen App-Sandbox ohne ausgehende Verbindungen – ein „Nach-Hause-Telefonieren“ ist technisch ausgeschlossen.",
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
      "meta.description": "CuraVault (v1.0.4) sur Google Play : ton coffre-fort privé pour documents, contrats & justificatifs – avec finances, cartes de crédit anti-double comptage & fournisseurs DACH en option. AES-256 en local, 100 % hors ligne.",
      "a11y.skip": "Aller au contenu",
      "a11y.menu": "Ouvrir le menu",
      "a11y.lang": "Choisir la langue",
      "nav.features": "Fonctions",
      "nav.storage": "Stockage & Sync",
      "nav.voting": "Roadmap & Vote",
      "nav.privacy": "Confidentialité",
      "nav.contact": "Contact",
      "hero.eyebrow": "v1.0.4 · Disponible sur Google Play · Offline-First",
      "hero.title": "Ton coffre-fort privé pour documents & finances – <span class=\"accent\">100 % hors ligne.</span>",
      "hero.lead": "Ton coffre-fort privé pour documents, contrats & justificatifs – avec vue finances & budgets en option. Devise principale au choix (EUR, CHF, USD, GBP, …) avec taux de change 100 % locaux hors ligne, chiffré sur ton appareil.",
      "badge.aes": "AES-256 en local",
      "badge.docmode": "Mode documents optionnel",
      "badge.currency": "EUR, CHF, USD & plus · Taux hors ligne",
      "badge.privacy": "Sans cloud forcé · Aucun pistage",
      "cta.play": "Télécharger sur Google Play",
      "cta.feature": "Roadmap & vote des idées",
      "features.kicker": "Fonctions · v1.0.4",
      "features.title": "Tout ce dont tu as besoin. Rien qui t'espionne.",
      "features.lead": "Utilise CuraVault comme pur coffre-fort privé de documents, contrats et justificatifs – ou active en plus la gestion complète des finances et budgets. 100 % en local.",
      "f1.title": "Coffre-fort chiffré",
      "f1.text": "Tous les documents, contrats et données financières sont chiffrés localement en AES-256 et protégés par biométrie ou code PIN.",
      "f2.title": "Premier démarrage soigné & mode documents",
      "f2.text": "Choisis dès le premier démarrage ta devise, le mode (« Complet » ou « Coffre-fort documents uniquement ») et l'heure de sync quotidienne – finances & budgets restent masquables à tout moment.",
      "f3.title": "Devise principale libre & taux hors ligne",
      "f3.text": "Pour l'espace DACH et l'international : devise principale libre (EUR, CHF, USD, GBP, …) avec préréglage automatique par pays et taux de change 100 % locaux hors ligne pour tes pièces en devises étrangères.",
      "f4.title": "Import multi-PDF, OCR & QR suisse",
      "f4.text": "Importe plusieurs PDF à la fois avec protection automatique contre les doublons SHA-256. L'OCR sur l'appareil et le lecteur de QR-facture suisse fonctionnent entièrement hors ligne.",
      "f5.title": "Édition multiple d'archives & factures ouvertes",
      "f5.text": "Modification groupée dans les archives, glissement vers la droite pour marquer une facture payée et détection du numéro client – complétés par l'apprentissage local et la fusion d'expéditeurs.",
      "f6.title": "Finances, cartes de crédit & fournisseurs DACH",
      "f6.text": "Relevés bancaires & de cartes de crédit avec contrôle du solde, détection des fournisseurs CH/DACH et protection anti-double comptage entre compte bancaire et carte – plus frais fixes et recherche en direct.",
      "f7.title": "Sauvegarde complète (ZIP) & cibles Sync",
      "f7.text": "Sauvegarde ZIP complète incluant base de données, PDF, catégories personnalisées & réglages – enregistrable directement (Local / Google Drive), partageable (OneDrive) ou vers NAS / cible Sync à l'heure quotidienne de ton choix.",
      "f8.title": "Export ZIP fiscal & d'urgence",
      "f8.text": "Rassemble en un clic tes justificatifs fiscaux ou tes documents importants en cas d'urgence dans un ZIP ouvert – sans verrouillage propriétaire.",
      "f9.title": "IA locale",
      "f9.text": "Modèle de langage optionnel sur l'appareil (SLM) pour des résumés intelligents – totalement isolé, sans que tes données ne quittent l'appareil.",
      "beta": "BÊTA",
      "mock.alt": "Aperçu de l'application CuraVault",
      "mock.offline": "100 % Hors ligne",
      "mock.search": "Rechercher justificatifs, contrats …",
      "mock.overview": "Aperçu · EUR (libre choix)",
      "mock.checked": "Taux hors ligne ✓",
      "mock.sub": "CHF 310.00 · USD 84.20 · 100 % local",
      "mock.recent": "Derniers justificatifs & contrats",
      "mock.item1": "Assurance maladie · Ouverte",
      "mock.meta1": "N° client · Glisser = Payée",
      "mock.item2": "Garantie · Laptop Pro",
      "mock.meta2": "Électronique · Garantie 24M",
      "mock.item3": "Sauvegarde complète (ZIP)",
      "mock.meta3": "BDD, PDF & catégories · Local / NAS",
      "mock.tabs.label": "Choisir la vue de l'app",
      "mock.tab.overview": "Aperçu",
      "mock.tab.statement": "Relevé",
      "mock.tab.vault": "Coffre",
      "mock.st.title": "Finances & carte · EUR / CHF",
      "mock.st.verified": "Anti-doublon ✓",
      "mock.st.sub": "Fournisseurs CH/DACH · Live · Frais fixes",
      "mock.st.tx": "Transactions & frais fixes",
      "mock.st.m1": "Loyer & charges",
      "mock.st.c1": "Frais fixes · Actif détecté",
      "mock.st.m2": "CFF / Train · QR suisse",
      "mock.st.c2": "Mobilité · Taux hors ligne CHF→EUR",
      "mock.st.m3": "Abonnement streaming",
      "mock.st.c3": "Frais fixes · Terminé détecté",
      "mock.v.title": "Coffre documents seul",
      "mock.v.bio": "Finances masquées ✓",
      "mock.v.count": "148 documents",
      "mock.v.backup": "Multi-PDF · Anti-doublon SHA-256",
      "mock.v.folders": "Coffre & sauvegarde complète",
      "mock.v.f1": "Contrats & assurances",
      "mock.v.f1m": "Édition groupée · OCR",
      "mock.v.f2": "Impôts 2026",
      "mock.v.f2m": "42 pièces · ZIP fiscal prêt",
      "mock.v.f3": "Sauvegarde complète (ZIP)",
      "mock.v.f3m": "Local, Drive, OneDrive ou NAS",
      "why.kicker": "Pourquoi CuraVault ?",
      "storage.kicker": "Stockage & Sync",
      "storage.title": "Tu décides où sont stockées tes données",
      "storage.lead": "Du coffre-fort 100 % isolé sur smartphone à la sauvegarde complète (ZIP) et à la sync directe sur NAS Synology ou QNAP – toujours sans serveur CuraVault.",
      "st1.badge": "Par défaut",
      "st1.title": "100 % Local",
      "st1.text": "Toutes tes données et pièces justificatives restent chiffrées en AES-256 uniquement sur ton smartphone. Aucune connexion Internet requise.",
      "st2.badge": "Backup ZIP complet",
      "st2.title": "Sauvegarde complète (ZIP) & export d'urgence",
      "st2.text": "Archive ZIP complète incluant base de données, PDF, catégories personnalisées et réglages – enregistrable directement (Local / Google Drive), partageable (p. ex. OneDrive) ou exportable en ZIP fiscal/d'urgence ouvert.",
      "st3.badge": "SMB & WebDAV",
      "st3.title": "Ton propre NAS / Cloud privé (Synology, QNAP, Nextcloud)",
      "st3.text": "Synchronisation directe à l'heure quotidienne de ton choix et sauvegardes complètes directement vers ton NAS (QNAP, Synology, Nextcloud) via SMB ou WebDAV – sans cloud tiers.",
      "st4.badge": "Optionnel",
      "st4.title": "Ton propre cloud public (Google Drive & OneDrive)",
      "st4.text": "Enregistre tes sauvegardes complètes directement sur Google Drive, partage-les via OneDrive ou synchronise de façon chiffrée avec ton propre compte cloud – sans serveur intermédiaire CuraVault.",
      "why.lead": "Pensé pour l'espace DACH et l'international : des documents parfaitement classés et des finances en option – sans serveur domestique ni cloud tiers.",
      "why1.tag": "Mode documents · Sans serveur",
      "why1.title": "L'alternative à Paperless pour Android – utilisable en pur coffre-fort de documents",
      "why1.text": "Tu cherches une archive privée de documents, contrats et justificatifs sans NAS, Docker ni fonctions financières ? Choisis dès le premier démarrage (ou à tout moment dans les réglages) le mode « Coffre-fort documents uniquement ».",
      "why1.b1": "Au choix dès le démarrage : « Complet » ou « Coffre-fort documents uniquement »",
      "why1.b2": "Aucun serveur, aucun Docker, aucun VPN – OCR local & AES-256",
      "why1.b3": "Sauvegarde complète (ZIP) & heure de sync quotidienne au choix (Drive, OneDrive, NAS)",
      "why2.tag": "Import 100 % hors ligne",
      "why2.title": "Import multi-PDF & scan hors ligne sans cloud (alternative à Adobe Scan)",
      "why2.text": "Importe autant de PDF que tu veux avec anti-doublon SHA-256 ou scanne tes pièces. Édition groupée dans les archives, glissement vers la droite pour payer une facture, détection du numéro client et QR-facture suisse travaillent 100 % hors ligne.",
      "why2.b1": "Import multi-PDF (SHA-256) & édition groupée dans les archives",
      "why2.b2": "OCR local, QR suisse, détection du numéro client & glisser pour payer",
      "why2.b3": "Aucune inscription, aucun abonnement forcé, aucun stockage cloud",
      "why3.tag": "DACH & International",
      "why3.title": "EUR, CHF, USD & plus – contrats, impôts & finances optionnelles sous contrôle",
      "why3.text": "Choisis librement ta devise principale (EUR, CHF, USD, GBP, …) avec taux de change 100 % locaux hors ligne. En mode finances, profite de la détection des fournisseurs CH/DACH, des cartes de crédit anti-double comptage et du suivi des frais fixes.",
      "why3.b1": "Devise principale au choix & taux de change 100 % locaux hors ligne",
      "why3.b2": "Fournisseurs CH/DACH & protection anti-double comptage (compte & carte)",
      "why3.b3": "Export ZIP fiscal en 1 clic & export d'urgence sans verrouillage",
      "voting.kicker": "Feuille de route & Communauté",
      "voting.title": "Feuille de route & vote des idées",
      "voting.lead": "Découvre ce qui est déjà livré dans la v1.0.4, ce qui est prévu pour la v1.1 – et vote avec 👍 sur GitHub pour les prochaines fonctions.",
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
      "status.released.v104": "Réalisée (v1.0.4)",
      "roadmap.label.v11": "Roadmap · v1.1",
      "roadmap.label.v104": "Version · v1.0.4",
      "rm.subcat.title": "Sous-catégories (2 niveaux)",
      "rm.subcat.body": "Catégories principales complétées par des sous-catégories (2 niveaux) pour un classement encore plus fin des documents, contrats et finances – prévu pour v1.1.",
      "rm.cards.title": "Fournisseurs CH/DACH & relevés de cartes de crédit",
      "rm.cards.body": "Reconnaissance des fournisseurs CH/DACH et import de relevés de cartes de crédit avec protection anti-double comptage entre compte bancaire et carte.",
      "rm.archive.title": "Édition multiple d'archives & factures ouvertes",
      "rm.archive.body": "Modification groupée dans les archives, glissement vers la droite pour marquer une facture payée et détection automatique du numéro client – 100 % hors ligne.",
      "rm.onboarding.title": "Premier démarrage soigné, mode documents & heure de sync",
      "rm.onboarding.body": "Choix dès le premier démarrage de la devise, du mode (« Complet » ou « Coffre-fort documents uniquement ») et de l'heure quotidienne de sync – avec sauvegarde ZIP complète.",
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
      "p1.title": "Tout reste sur ton appareil",
      "p1.text": "Documents, textes OCR et relevés sont stockés localement et chiffrés en AES-256.",
      "p2.title": "Aucun serveur, sauvegarde libre",
      "p2.text": "Aucune inscription, aucun serveur CuraVault. Crée à tout moment une sauvegarde complète (ZIP) avec base de données, PDF, catégories & réglages – en local, sur Google Drive, partageable (OneDrive) ou directement sur ton NAS (SMB/WebDAV).",
      "p3.title": "Aucun pistage, aucune publicité",
      "p3.text": "Aucun SDK d'analyse, aucun identifiant publicitaire, aucun cookie – ni dans l'app ni sur ce site.",
      "p4.title": "IA locale sans « appel à la maison »",
      "p4.text": "L'IA locale optionnelle (p. ex. Qwen 2.5) n'est pas un agent IA et n'a aucun accès réseau, terminal ou outil. Après le téléchargement unique, elle fonctionne totalement isolée dans la sandbox locale.",
      "faq.title": "Questions fréquentes : devises, mode documents, sauvegardes & IA locale",
      "faq1.q": "CuraVault fonctionne-t-il en Allemagne, en Autriche, en France et à l'international – ou uniquement en CHF ?",
      "faq1.a": "CuraVault est conçu pour l'espace DACH et l'international. Tu choisis librement ta devise principale (EUR, CHF, USD, GBP, …) avec préréglage automatique par pays. Les justificatifs en devises étrangères sont convertis avec des taux de change 100 % locaux hors ligne. Les atouts suisses comme les QR-factures et l'import de relevés bancaires sont intégrés en plus.",
      "faq2.q": "Puis-je utiliser CuraVault uniquement comme coffre-fort de documents sans finances ni budgets ?",
      "faq2.a": "Oui. Dès le premier démarrage ou à tout moment d'un seul interrupteur dans les réglages, tu choisis entre « Complet » et « Coffre-fort documents uniquement ». CuraVault devient un coffre-fort privé chiffré AES-256 dédié aux documents, contrats et justificatifs (alternative à Paperless pour Android), avec import multi-PDF SHA-256, édition groupée et OCR local.",
      "faq3.q": "Comment sauvegarder mes données en cas de perte du smartphone (sauvegarde complète, NAS, cloud) ?",
      "faq3.a": "Tu n'es jamais bloqué sur un seul appareil : crée à tout moment une sauvegarde complète (ZIP) incluant base de données, PDF, catégories personnalisées et réglages – enregistrable directement (local ou Google Drive), partageable (p. ex. OneDrive) ou synchronisée à l'heure quotidienne de ton choix vers ton NAS / cible Sync (Synology, QNAP, Nextcloud via SMB/WebDAV), sans serveur CuraVault.",
      "faq4.q": "CuraVault fonctionne-t-il avec un NAS Synology ou QNAP (SMB / WebDAV) ?",
      "faq4.a": "Oui. Tu peux synchroniser tes documents chiffrés et tes sauvegardes complètes directement via SMB sur ton réseau domestique ou via WebDAV avec ton propre NAS (Synology, QNAP, Nextcloud) – sans Docker et sans cloud tiers.",
      "faq5.q": "L'IA locale optionnelle (p. ex. Qwen 2.5) peut-elle envoyer des données à distance ?",
      "faq5.a": "Non. Le modèle de langage sur l'appareil n'est pas un agent IA et ne dispose d'aucun accès réseau, terminal ou outil. Après le téléchargement unique et facultatif du modèle, le traitement s'exécute totalement isolé dans la sandbox locale sans connexion sortante.",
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
      "meta.description": "CuraVault (v1.0.4) su Google Play: la tua cassaforte privata per documenti, contratti & ricevute – con finanze, carte di credito anti-doppio conteggio & fornitori DACH opzionali. AES-256 in locale, 100 % offline.",
      "a11y.skip": "Vai al contenuto",
      "a11y.menu": "Apri il menu",
      "a11y.lang": "Scegli la lingua",
      "nav.features": "Funzioni",
      "nav.storage": "Archiviazione & Sync",
      "nav.voting": "Roadmap & Voti",
      "nav.privacy": "Privacy",
      "nav.contact": "Contatto",
      "hero.eyebrow": "v1.0.4 · Ora su Google Play · Offline-First",
      "hero.title": "La tua cassaforte privata per documenti & finanze – <span class=\"accent\">100 % offline.</span>",
      "hero.lead": "La tua cassaforte privata per documenti, contratti & ricevute – con sezione finanze & budget opzionale. Valuta principale libera (EUR, CHF, USD, GBP, …) con tassi di cambio 100 % locali offline, crittografata sul tuo dispositivo.",
      "badge.aes": "AES-256 in locale",
      "badge.docmode": "Modalità documenti opzionale",
      "badge.currency": "EUR, CHF, USD & altro · Tassi offline",
      "badge.privacy": "Nessun cloud forzato · Nessun tracciamento",
      "cta.play": "Scarica su Google Play",
      "cta.feature": "Roadmap & votazione idee",
      "features.kicker": "Funzioni · v1.0.4",
      "features.title": "Tutto ciò che ti serve. Niente che ti spii.",
      "features.lead": "Usa CuraVault come puro archivio privato per documenti, contratti e ricevute – oppure attiva anche la gestione completa di finanze e budget. 100 % in locale.",
      "f1.title": "Cassaforte crittografata",
      "f1.text": "Tutti i documenti, i contratti e i dati finanziari sono crittografati localmente con AES-256 e protetti da biometria o PIN.",
      "f2.title": "Primo avvio pulito & modalità documenti",
      "f2.text": "Scegli già al primo avvio valuta, modalità (« Completo » o « Solo cassaforte documenti ») e orario di sync giornaliero – finanze & budget restano nascondibili in ogni momento.",
      "f3.title": "Valuta principale libera & tassi offline",
      "f3.text": "Per l'area DACH e internazionale: valuta principale a scelta (EUR, CHF, USD, GBP, …) con preimpostazione automatica per paese e tassi di cambio 100 % locali offline per i documenti in valuta estera.",
      "f4.title": "Import multi-PDF, OCR & QR svizzero",
      "f4.text": "Importa più PDF contemporaneamente con protezione automatica anti-duplicati SHA-256. OCR sul dispositivo e scanner QR-fattura svizzera funzionano completamente offline.",
      "f5.title": "Modifica multipla archivio & fatture aperte",
      "f5.text": "Modifica multipla in archivio, scorrimento a destra per segnare una fattura pagata e riconoscimento del numero cliente – con apprendimento locale e unione mittenti.",
      "f6.title": "Finanze, carte di credito & fornitori DACH",
      "f6.text": "Estratti conto bancari e di carte di credito con controllo del saldo, riconoscimento fornitori CH/DACH e protezione anti-doppio conteggio tra conto e carta – più costi fissi e ricerca live.",
      "f7.title": "Backup completo (ZIP) & destinazioni Sync",
      "f7.text": "Backup ZIP completo con database, PDF, categorie personalizzate e impostazioni – salvabile direttamente (Locale / Google Drive), condivisibile (OneDrive) o su NAS / destinazione Sync all'orario giornaliero scelto.",
      "f8.title": "Export ZIP fiscale & di emergenza",
      "f8.text": "Esporta in un clic tutti i documenti fiscali o importanti per le emergenze come archivio ZIP aperto – senza vendor lock-in.",
      "f9.title": "IA locale",
      "f9.text": "Modello linguistico opzionale sul dispositivo (SLM) per riassunti intelligenti – completamente isolato, senza che i dati lascino il dispositivo.",
      "beta": "BETA",
      "mock.alt": "Anteprima dell'app CuraVault",
      "mock.offline": "100 % Offline",
      "mock.search": "Cerca ricevute, contratti e testo …",
      "mock.overview": "Panoramica · EUR (libera scelta)",
      "mock.checked": "Tassi offline ✓",
      "mock.sub": "CHF 310.00 · USD 84.20 · 100 % locale",
      "mock.recent": "Ultime ricevute & contratti",
      "mock.item1": "Cassa malati · Aperta",
      "mock.meta1": "N° cliente · Scorri = Pagata",
      "mock.item2": "Garanzia · Laptop Pro",
      "mock.meta2": "Elettronica · Garanzia 24M",
      "mock.item3": "Backup completo (ZIP)",
      "mock.meta3": "DB, PDF & categorie · Locale / NAS",
      "mock.tabs.label": "Scegli vista app",
      "mock.tab.overview": "Panoramica",
      "mock.tab.statement": "Estratto conto",
      "mock.tab.vault": "Cassaforte",
      "mock.st.title": "Finanze & carta · EUR / CHF",
      "mock.st.verified": "Anti-doppio ✓",
      "mock.st.sub": "Fornitori CH/DACH · Live · Costi fissi",
      "mock.st.tx": "Transazioni & costi fissi",
      "mock.st.m1": "Affitto & spese",
      "mock.st.c1": "Costi fissi · Attivo rilevato",
      "mock.st.m2": "FFS / Treno · QR svizzero",
      "mock.st.c2": "Mobilità · Tasso offline CHF→EUR",
      "mock.st.m3": "Abbonamento streaming",
      "mock.st.c3": "Costi fissi · Concluso rilevato",
      "mock.v.title": "Solo cassaforte documenti",
      "mock.v.bio": "Finanze nascoste ✓",
      "mock.v.count": "148 documenti",
      "mock.v.backup": "Multi-PDF · Anti-duplicati SHA-256",
      "mock.v.folders": "Cassaforte & backup completo",
      "mock.v.f1": "Contratti & assicurazioni",
      "mock.v.f1m": "Modifica multipla · OCR full-text",
      "mock.v.f2": "Tasse 2026",
      "mock.v.f2m": "42 ricevute · ZIP fiscale pronto",
      "mock.v.f3": "Backup completo (ZIP)",
      "mock.v.f3m": "Locale, Drive, OneDrive o NAS",
      "why.kicker": "Perché CuraVault?",
      "storage.kicker": "Archiviazione & Sync",
      "storage.title": "Decidi tu dove risiedono i tuoi dati",
      "storage.lead": "Dalla cassaforte 100 % isolata sullo smartphone al backup completo (ZIP) fino alla sincronizzazione diretta con NAS Synology & QNAP – sempre senza server CuraVault.",
      "st1.badge": "Predefinito",
      "st1.title": "100 % Locale",
      "st1.text": "Tutti i dati e le ricevute restano crittografati con AES-256 esclusivamente sul tuo smartphone. Nessuna connessione Internet richiesta.",
      "st2.badge": "Backup ZIP completo",
      "st2.title": "Backup completo (ZIP) & export di emergenza",
      "st2.text": "Backup ZIP completo con database, PDF, categorie personalizzate e impostazioni – salvabile direttamente (Locale / Google Drive), condivisibile (es. OneDrive) o esportabile come ZIP fiscale/di emergenza aperto.",
      "st3.badge": "SMB & WebDAV",
      "st3.title": "NAS personale / Cloud privato (Synology, QNAP, Nextcloud)",
      "st3.text": "Sincronizzazione diretta all'orario giornaliero scelto e backup completi direttamente sul tuo NAS (QNAP, Synology, Nextcloud) via SMB o WebDAV – senza cloud di terzi.",
      "st4.badge": "Opzionale",
      "st4.title": "Il tuo cloud pubblico (Google Drive & OneDrive)",
      "st4.text": "Salva i backup completi direttamente su Google Drive, condividili via OneDrive o sincronizza in modo crittografato con il tuo account cloud – senza alcun server intermedio CuraVault.",
      "why.lead": "Progettata per l'area DACH e internazionale: ordine tra documenti e finanze opzionali – senza gestione server e senza cloud esterni.",
      "why1.tag": "Modalità documenti · Nessun server",
      "why1.title": "L'alternativa a Paperless per Android – utilizzabile anche solo come cassaforte documenti",
      "why1.text": "Vuoi un archivio privato per documenti, contratti e ricevute senza NAS, Docker né sezione finanziaria? Scegli già al primo avvio (o in ogni momento nelle impostazioni) la modalità « Solo cassaforte documenti ».",
      "why1.b1": "Scelta già al primo avvio: « Completo » o « Solo cassaforte documenti »",
      "why1.b2": "Nessun server domestico, nessun Docker, nessun VPN – OCR locale & AES-256",
      "why1.b3": "Backup completo (ZIP) & orario sync giornaliero a scelta (Drive, OneDrive, NAS)",
      "why2.tag": "Import 100 % offline",
      "why2.title": "Import multi-PDF & scansione offline senza cloud (alternativa ad Adobe Scan)",
      "why2.text": "Importa quanti PDF vuoi con anti-duplicati SHA-256 o scansiona le ricevute. Modifica multipla in archivio, scorrimento a destra per segnare pagate le fatture aperte, riconoscimento numero cliente e QR-fattura svizzera funzionano 100 % offline.",
      "why2.b1": "Import multi-PDF (SHA-256) & modifica multipla in archivio",
      "why2.b2": "OCR locale, QR svizzero, numero cliente & scorrimento a destra per pagare",
      "why2.b3": "Nessuna registrazione, nessun abbonamento forzato, nessun cloud",
      "why3.tag": "DACH & Internazionale",
      "why3.title": "EUR, CHF, USD & altro – contratti, tasse & finanze opzionali sotto controllo",
      "why3.text": "Scegli liberamente la tua valuta principale (EUR, CHF, USD, GBP, …) con tassi di cambio 100 % locali offline. Con la sezione finanze attiva hai riconoscimento fornitori CH/DACH, carte di credito anti-doppio conteggio e costi fissi.",
      "why3.b1": "Valuta principale libera & tassi di cambio 100 % locali offline",
      "why3.b2": "Fornitori CH/DACH & protezione anti-doppio conteggio (conto & carta)",
      "why3.b3": "Export ZIP fiscale in 1 clic & export di emergenza senza lock-in",
      "voting.kicker": "Roadmap & Community",
      "voting.title": "Roadmap & votazione idee",
      "voting.lead": "Scopri cosa è già stato realizzato nella v1.0.4, cosa è pianificato per la v1.1 – e vota con 👍 su GitHub le prossime funzioni.",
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
      "status.released.v104": "Realizzata (v1.0.4)",
      "roadmap.label.v11": "Roadmap · v1.1",
      "roadmap.label.v104": "Release · v1.0.4",
      "rm.subcat.title": "Sottocategorie (2 livelli)",
      "rm.subcat.body": "Categorie principali con sottocategorie dedicate (2 livelli) per un'organizzazione ancora più precisa di documenti, contratti e finanze – pianificato per v1.1.",
      "rm.cards.title": "Fornitori CH/DACH & estratti conto carte di credito",
      "rm.cards.body": "Riconoscimento automatico dei fornitori CH/DACH e import di estratti conto di carte di credito con protezione anti-doppio conteggio tra conto bancario e carta.",
      "rm.archive.title": "Modifica multipla archivio & fatture aperte",
      "rm.archive.body": "Modifica multipla in archivio, scorrimento a destra per segnare pagate le fatture aperte e riconoscimento automatico del numero cliente – 100 % offline.",
      "rm.onboarding.title": "Primo avvio pulito, modalità documenti & orario sync",
      "rm.onboarding.body": "Scelta già al primo avvio di valuta, modalità (« Completo » o « Solo cassaforte documenti ») e orario di sync giornaliero – con backup completo (ZIP).",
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
      "p1.title": "Tutto resta sul tuo dispositivo",
      "p1.text": "Documenti, testi OCR ed estratti conto sono salvati localmente e crittografati con AES-256.",
      "p2.title": "Nessun server, backup libero",
      "p2.text": "Nessuna registrazione, nessun server CuraVault. Crea in qualsiasi momento un backup completo (ZIP) con database, PDF, categorie & impostazioni – in locale, su Google Drive, condivisibile (OneDrive) o direttamente sul tuo NAS (SMB/WebDAV).",
      "p3.title": "Nessun tracciamento, nessuna pubblicità",
      "p3.text": "Nessun SDK di analisi, nessun ID pubblicitario, nessun cookie – né nell'app né su questo sito.",
      "p4.title": "IA locale senza invio di dati",
      "p4.text": "L'IA locale opzionale (es. Qwen 2.5) non è un agente IA e non ha alcun accesso a rete, terminale o strumenti. Dopo il download unico opera completamente isolata nella sandbox locale.",
      "faq.title": "Domande frequenti su valute, modalità documenti, backup & IA locale",
      "faq1.q": "CuraVault funziona anche in Italia, Germania, Austria e a livello internazionale – o solo con CHF?",
      "faq1.a": "CuraVault è progettata per l'intera area DACH e per l'uso internazionale. Scegli liberamente la tua valuta principale (EUR, CHF, USD, GBP, …) con preimpostazione automatica per paese. I documenti in valuta estera vengono convertiti con tassi di cambio 100 % locali offline. Punti di forza svizzeri come le QR-fatture e l'import di estratti conto restano integrati.",
      "faq2.q": "Posso usare CuraVault solo come cassaforte di documenti senza l'area finanze & budget?",
      "faq2.a": "Sì. Già al primo avvio o in qualsiasi momento con un interruttore nelle impostazioni scegli tra « Completo » e « Solo cassaforte documenti ». Così usi CuraVault come pura cassaforte privata crittografata AES-256 per documenti, contratti e ricevute (alternativa a Paperless per Android), con import multi-PDF SHA-256, modifica multipla e OCR locale.",
      "faq3.q": "Come metto al sicuro i miei dati in caso di smarrimento (backup completo, NAS, cloud)?",
      "faq3.a": "Non dipendi da un solo dispositivo: crea in qualsiasi momento un backup completo (ZIP) con database, PDF, categorie personalizzate e impostazioni – salvabile direttamente (locale o Google Drive), condivisibile (es. OneDrive) o sincronizzato all'orario giornaliero scelto sul tuo NAS / destinazione Sync (Synology, QNAP, Nextcloud via SMB/WebDAV), senza server CuraVault.",
      "faq4.q": "CuraVault funziona con NAS Synology & QNAP (SMB / WebDAV)?",
      "faq4.a": "Sì. Puoi sincronizzare i tuoi documenti crittografati e i backup completi direttamente via SMB nella rete domestica o via WebDAV con il tuo NAS (Synology, QNAP o Nextcloud) – senza Docker e senza cloud di terze parti.",
      "faq5.q": "L'IA locale opzionale (es. Qwen 2.5) può trasmettere dati all'esterno?",
      "faq5.a": "No. Il modello linguistico sul dispositivo non è un agente IA e non possiede accesso alla rete, al terminale né a strumenti esterni. Dopo il download unico e facoltativo del modello, l'elaborazione avviene interamente isolata nella sandbox locale senza connessioni in uscita.",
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
      "meta.description": "CuraVault (v1.0.4) on Google Play: your private document, contract & receipt vault – with optional finances, credit card double-count protection & CH/DACH provider recognition. AES-256 on device, 100% offline.",
      "a11y.skip": "Skip to content",
      "a11y.menu": "Open menu",
      "a11y.lang": "Choose language",
      "nav.features": "Features",
      "nav.storage": "Storage & Sync",
      "nav.voting": "Roadmap & Voting",
      "nav.privacy": "Privacy",
      "nav.contact": "Contact",
      "hero.eyebrow": "v1.0.4 · Now on Google Play · Offline-First",
      "hero.title": "Your private document & finance vault – <span class=\"accent\">100% offline.</span>",
      "hero.lead": "Your private document, contract & receipt vault – with optional finance & budget tracking. Freely selectable primary currency (EUR, CHF, USD, GBP, …) with 100% local offline exchange rates, encrypted on your device.",
      "badge.aes": "AES-256 on device",
      "badge.docmode": "Optional Document Mode",
      "badge.currency": "EUR, CHF, USD & more · Offline rates",
      "badge.privacy": "No forced cloud · No tracking",
      "cta.play": "Get it on Google Play",
      "cta.feature": "Roadmap & feature voting",
      "features.kicker": "Features · v1.0.4",
      "features.title": "Everything you need. Nothing that spies on you.",
      "features.lead": "Use CuraVault purely as a private document, contract and receipt vault – or turn on full finance & budget tracking whenever you want. 100% local.",
      "f1.title": "Encrypted vault",
      "f1.text": "All documents, contracts and financial data are encrypted locally with AES-256 and protected by biometrics or PIN.",
      "f2.title": "Clean first launch & Document Mode",
      "f2.text": "Pick your currency, mode (“Complete” or “Document Vault only”) and daily sync time right on first launch – finances & budgets stay toggleable anytime in settings.",
      "f3.title": "Custom primary currency & offline rates",
      "f3.text": "Built for DACH & worldwide use: choose your primary currency freely (EUR, CHF, USD, GBP, …) with automatic country defaults and 100% local offline exchange rates for foreign-currency receipts.",
      "f4.title": "Multi-PDF import, OCR & Swiss QR",
      "f4.text": "Import multiple PDFs at once with automatic SHA-256 duplicate protection. On-device OCR and Swiss QR bill scanning run completely offline on your phone.",
      "f5.title": "Archive batch editing & open bills",
      "f5.text": "Batch editing in the archive, swipe right to mark open bills as paid and automatic customer-number detection – backed by local learning and sender merging.",
      "f6.title": "Finances, credit cards & DACH providers",
      "f6.text": "Bank & credit card statements with balance checks, CH/DACH provider recognition and automatic double-count protection between bank account and credit card – plus recurring costs and live search.",
      "f7.title": "Full backup (ZIP) & sync targets",
      "f7.text": "Complete ZIP backup including database, PDFs, custom categories & settings – save directly (Local / Google Drive), share (OneDrive) or sync to your NAS / target at a freely chosen daily sync time.",
      "f8.title": "Tax ZIP & emergency export",
      "f8.text": "Bundle tax-relevant receipts or essential documents for emergencies in one click as an open ZIP – zero vendor lock-in.",
      "f9.title": "Local AI",
      "f9.text": "Optional on-device small language model (SLM) for smart summaries – completely isolated, without your data ever leaving the device.",
      "beta": "BETA",
      "mock.alt": "CuraVault app preview",
      "mock.offline": "100% Offline",
      "mock.search": "Search receipts, contracts & full text …",
      "mock.overview": "Overview · EUR (customizable)",
      "mock.checked": "Offline rates ✓",
      "mock.sub": "CHF 310.00 · USD 84.20 · 100% local",
      "mock.recent": "Recent receipts & contracts",
      "mock.item1": "Health insurance · Open",
      "mock.meta1": "Customer ID · Swipe = Paid",
      "mock.item2": "Warranty · Laptop Pro",
      "mock.meta2": "Electronics · 24M warranty",
      "mock.item3": "Full backup (ZIP)",
      "mock.meta3": "DB, PDFs & categories · Local / NAS",
      "mock.tabs.label": "Choose app view",
      "mock.tab.overview": "Overview",
      "mock.tab.statement": "Statement",
      "mock.tab.vault": "Vault",
      "mock.st.title": "Finances & card · EUR / CHF",
      "mock.st.verified": "No double-count ✓",
      "mock.st.sub": "CH/DACH providers · Live · Recurring",
      "mock.st.tx": "Transactions & recurring costs",
      "mock.st.m1": "Rent & utilities",
      "mock.st.c1": "Recurring · Active detected",
      "mock.st.m2": "SBB / Rail · Swiss QR",
      "mock.st.c2": "Mobility · Offline rate CHF→EUR",
      "mock.st.m3": "Streaming plan",
      "mock.st.c3": "Recurring · Ended detected",
      "mock.v.title": "Document Vault only",
      "mock.v.bio": "Finances hidden ✓",
      "mock.v.count": "148 documents",
      "mock.v.backup": "Multi-PDF · SHA-256 duplicate guard",
      "mock.v.folders": "Vault & full backup",
      "mock.v.f1": "Contracts & insurance",
      "mock.v.f1m": "Batch editing · Full-text OCR",
      "mock.v.f2": "Taxes 2026",
      "mock.v.f2m": "42 receipts · Tax ZIP ready",
      "mock.v.f3": "Full backup (ZIP)",
      "mock.v.f3m": "Local, Drive, OneDrive or NAS",
      "why.kicker": "Why CuraVault?",
      "storage.kicker": "Storage & Sync",
      "storage.title": "You decide where your data lives",
      "storage.lead": "From a 100% isolated phone vault and full ZIP backups to direct Synology & QNAP NAS sync – always without CuraVault servers.",
      "st1.badge": "Default",
      "st1.title": "100% Local",
      "st1.text": "All data and receipts remain AES-256 encrypted exclusively on your smartphone. No internet connection required.",
      "st2.badge": "Full ZIP Backup",
      "st2.title": "Full Backup (ZIP) & Emergency Export",
      "st2.text": "Complete ZIP backup including database, PDFs, custom categories & settings – save directly (Local / Google Drive), share (e.g. OneDrive) or export an open tax/emergency ZIP with zero lock-in.",
      "st3.badge": "SMB & WebDAV",
      "st3.title": "Own NAS / Private Cloud (Synology, QNAP, Nextcloud)",
      "st3.text": "Direct document sync at your freely chosen daily sync time and full backups straight to your own NAS (e.g. QNAP, Synology, Nextcloud) via SMB or WebDAV – no third-party cloud.",
      "st4.badge": "Optional",
      "st4.title": "Your Public Cloud (Google Drive & OneDrive)",
      "st4.text": "Save full backups directly to Google Drive, share them via OneDrive or sync encrypted with your own cloud account – without any CuraVault relay server.",
      "why.lead": "Built for DACH and international users who want tidy documents and optional finances – without server maintenance and without third-party clouds.",
      "why1.tag": "Document Mode · No server",
      "why1.title": "The Paperless alternative for Android – optionally as a pure document vault",
      "why1.text": "Want a private archive for documents, contracts and receipts without a NAS, Docker or finance clutter? Pick “Document Vault only” right on first launch (or anytime in settings) and run CuraVault purely as a local vault.",
      "why1.b1": "Choose on first launch: “Complete” or “Document Vault only”",
      "why1.b2": "No home server, no Docker, no VPN – on-device OCR & local AES-256",
      "why1.b3": "Full backup (ZIP) & custom daily sync time (Drive, OneDrive, NAS)",
      "why2.tag": "100% offline import",
      "why2.title": "Multi-PDF import & offline scan without forced cloud (Adobe Scan alternative)",
      "why2.text": "Import as many PDFs as you want with SHA-256 duplicate protection, or scan paper receipts directly. Archive batch editing, swipe right to pay open bills, customer-number detection and Swiss QR run completely offline.",
      "why2.b1": "Multi-PDF import (SHA-256) & batch editing in the archive",
      "why2.b2": "On-device OCR, Swiss QR, customer-ID detection & swipe right to pay",
      "why2.b3": "No sign-up, no forced subscription, no cloud storage",
      "why3.tag": "DACH & International",
      "why3.title": "EUR, CHF, USD & more – contracts, taxes & optional finances in one place",
      "why3.text": "Choose your primary currency freely (EUR, CHF, USD, GBP, …) with 100% local offline exchange rates. When finances are enabled, CH/DACH provider recognition, credit card double-count protection and recurring-cost detection keep everything clear.",
      "why3.b1": "Freely selectable primary currency & 100% local offline exchange rates",
      "why3.b2": "CH/DACH provider recognition & bank/credit-card double-count protection",
      "why3.b3": "1-click tax ZIP & emergency export with no vendor lock-in",
      "voting.kicker": "Roadmap & Community",
      "voting.title": "Roadmap & live feature voting",
      "voting.lead": "See what is already shipped in v1.0.4, what is planned for v1.1 – and vote with 👍 on GitHub for upcoming features.",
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
      "status.released.v104": "Released (v1.0.4)",
      "roadmap.label.v11": "Roadmap · v1.1",
      "roadmap.label.v104": "Release · v1.0.4",
      "rm.subcat.title": "Subcategories (2 levels)",
      "rm.subcat.body": "Custom top-level categories with nested subcategories (2 levels) for even finer document, contract and finance organization – planned for v1.1.",
      "rm.cards.title": "CH/DACH provider recognition & credit card statements",
      "rm.cards.body": "Automatic recognition of CH/DACH providers plus credit card statement imports with automatic double-count protection between bank account and credit card.",
      "rm.archive.title": "Archive batch editing & open bills",
      "rm.archive.body": "Batch editing in the archive, swipe right to mark open bills as paid and automatic customer-number detection – 100% offline.",
      "rm.onboarding.title": "Clean first launch, Document Mode & daily sync time",
      "rm.onboarding.body": "Choose your currency, mode (“Complete” or “Document Vault only”) and custom daily sync time right on first launch – including full ZIP backup.",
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
      "p1.title": "Everything stays on your device",
      "p1.text": "Documents, OCR text and bank statements are stored locally, encrypted with AES-256.",
      "p2.title": "No servers, full backup freedom",
      "p2.text": "No sign-up, no CuraVault servers. Create a full backup (ZIP) including database, PDFs, categories & settings anytime – locally, to Google Drive, shared (e.g. OneDrive) or directly to your NAS (SMB/WebDAV).",
      "p3.title": "No tracking, no ads",
      "p3.text": "No analytics SDKs, no advertising IDs, no cookies – neither in the app nor on this website.",
      "p4.title": "Local AI that never calls home",
      "p4.text": "The optional on-device AI (e.g. Qwen 2.5) is not an AI agent and has no network, terminal or tool access. After the one-time download it runs completely isolated in the local sandbox.",
      "faq.title": "FAQ: Currencies, document mode, backups & local AI",
      "faq1.q": "Does CuraVault work in Germany, Austria and internationally – or only with CHF?",
      "faq1.a": "CuraVault is designed for the entire DACH region and international users. You choose your primary currency freely (EUR, CHF, USD, GBP, …) with automatic country defaults. Foreign-currency receipts are converted using 100% local offline exchange rates. Swiss strengths such as Swiss QR bills and bank statement imports are included as an extra.",
      "faq2.q": "Can I use CuraVault purely as a document vault without the finance & budget section?",
      "faq2.a": "Yes. Right on first launch or anytime via a single toggle in settings, you can choose between “Complete” and “Document Vault only”. That turns CuraVault into a pure private, AES-256-encrypted document, contract and receipt vault (Paperless alternative for Android) – including multi-PDF import with SHA-256 duplicate protection, archive batch editing and on-device OCR.",
      "faq3.q": "How do I back up my data if my phone is lost or broken (Full Backup, NAS, Cloud)?",
      "faq3.a": "You are never locked to a single device: create a full backup (ZIP) including database, PDFs, custom categories and settings anytime – save it directly (locally or to Google Drive), share it (e.g. OneDrive) or sync at a freely chosen daily sync time directly to your NAS / sync target (Synology, QNAP, Nextcloud via SMB/WebDAV), without any CuraVault servers.",
      "faq4.q": "Does CuraVault work with Synology & QNAP NAS (SMB / WebDAV)?",
      "faq4.a": "Yes. You can sync your encrypted documents and full backups directly via SMB on your home network or via WebDAV with your own NAS (e.g. Synology, QNAP or Nextcloud) – with no Docker containers and no third-party cloud.",
      "faq5.q": "Can the optional local AI (e.g. Qwen 2.5) call home?",
      "faq5.a": "No. The on-device small language model is not an AI agent and has no network, terminal or tool access. After the optional one-time model download, text processing runs completely isolated inside the local app sandbox with zero outgoing connections.",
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

    // Language-specific content blocks (privacy.html)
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
     Feature voting & Roadmap (v1.0.4 released + v1.1 planned + GitHub live)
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
      id: "rm-cards-dach",
      status: "released",
      titleKey: "rm.cards.title",
      bodyKey: "rm.cards.body",
      statusTextKey: "status.released.v104",
      metaKey: "roadmap.label.v104",
      votable: false,
      match: /kreditkarte|credit\s*card|carte\s*de\s*cr[eé]dit|carta\s*di\s*credito|doppelz[aä]hl/i
    },
    {
      id: "rm-archive-bills",
      status: "released",
      titleKey: "rm.archive.title",
      bodyKey: "rm.archive.body",
      statusTextKey: "status.released.v104",
      metaKey: "roadmap.label.v104",
      votable: false,
      match: /mehrfachbearbeitung|sammel-?bearbeitung|batch\s*edit|offene\s*rechnungen|kundennummer/i
    },
    {
      id: "rm-onboarding-sync",
      status: "released",
      titleKey: "rm.onboarding.title",
      bodyKey: "rm.onboarding.body",
      statusTextKey: "status.released.v104",
      metaKey: "roadmap.label.v104",
      votable: false,
      match: /erststart|first\s*launch|sync-?uhrzeit|dokumenten-?tresor/i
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
