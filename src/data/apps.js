// Single source of truth for the skale.dev apps & tools.
// Used by /apps/ (cards + JSON-LD) and the home-page apps section,
// so links, copy and schema can never drift apart.
// Order = display order: the two most mature tools first.
//
// `page` (optional) = eigene Landing-Page unter /apps/<slug>/ —
// SEO-Content für Apps, deren Tool-URL selbst nur eine dünne JS-App ist
// oder (throway) keine deutsche Beschreibung hat.
// `page.kicker`, `page.ctaNote`, `page.links` sind optional; die Defaults im
// Template gelten für Apps ohne Server-Upload. `page.steps` (optional) = Kurzanleitung.

export const apps = [
  {
    name: 'Firmenindex Österreich',
    href: '/firmenindex/',
    shot: '/logos/screenshot-firmenindex.png',
    alt: 'Screenshot: Firmenindex Österreich',
    short: 'Über 330.000 Unternehmen, Suche in Echtzeit',
    desc: 'Firmensuche für Österreich mit über 330.000 Unternehmen. Suche nach Firma, Firmenbuchnummer (FN), Person oder Branche.',
  },
  {
    name: 'throway',
    href: '/throway/',
    shot: '/logos/screenshot-throway.png',
    alt: 'Screenshot: throway',
    short: 'Datei hochladen, kurze URL, läuft automatisch ab',
    desc: 'Wegwerf-Dateispeicher für Agenten und Programme. Datei hochladen, kurze URL bekommen, alles läuft nach 4 Stunden automatisch ab.',
    page: {
      slug: 'throway',
      title: 'throway (skale.dev): Datei hochladen ohne Anmeldung',
      h1: 'throway: Datei hochladen, Link teilen, läuft automatisch ab',
      intro: 'Dateien ohne Anmeldung hochladen und als kurze URL teilen, im Browser oder per curl. Standardmäßig wird jede Datei nach 4 Stunden automatisch gelöscht.',
      kicker: 'App · Kostenlos · Ohne Anmeldung',
      ctaNote: 'Kein Konto nötig. Datei hochladen, Link kopieren, fertig.',
      features: [
        { name: 'Kurze URL', desc: 'Eine Datei hochladen und sofort einen Link samt QR-Code zum Teilen erhalten.' },
        { name: 'Läuft automatisch ab', desc: 'Dateien verschwinden nach 4 Stunden, Ordner 7 Tage nach der letzten Änderung.' },
        { name: 'Ordner & Bundles', desc: 'Mehrere Dateien als Bundle unter einem Link oder als Ordner mit Editor und Verlauf.' },
        { name: 'Markdown & Review-Pins', desc: '.md-Dateien rendern im Browser inkl. Split-Editor und angepinnten Kommentaren.' },
        { name: 'Event-Fotogalerien', desc: 'Handy-taugliche Fotoalben (/pics) mit 90 Tagen Laufzeit, Likes und EXIF-Entfernung.' },
        { name: 'Für Skripte & KI-Agenten', desc: 'Upload mit einem curl-Aufruf, ohne API-Key, ETag/If-Match und Antworten als JSON.' },
      ],
      links: [
        { href: '/throway/help', label: 'Alle Hilfe-Themen' },
        { href: '/throway/help/files', label: 'Dateien hochladen' },
        { href: '/throway/help/bundles', label: 'Bundles' },
        { href: '/throway/help/dirs', label: 'Ordner' },
        { href: '/throway/help/markdown', label: 'Markdown-Seiten' },
        { href: '/throway/help/comments', label: 'Review-Kommentare' },
        { href: '/throway/help/pics', label: 'Event-Fotogalerien' },
        { href: '/throway/help/limits', label: 'Limits & Laufzeiten' },
        { href: '/throway/api', label: 'JSON-API-Vertrag' },
        { href: '/throway/write_for_agents', label: 'Guide für KI-Agenten' },
      ],
      faqs: [
        { q: 'Wie lange bleibt eine Datei gespeichert?', a: 'Standardmäßig 4 Stunden, danach wird sie automatisch gelöscht. Ist der Speicher voll, werden die ältesten Dateien früher entfernt. Mit einem kostenlosen Konto sind bis zu 14 Tage möglich.' },
        { q: 'Wie groß darf eine Datei sein?', a: 'Bis zu 5 MB pro Datei. Für einzelne Audiodateien gilt eine Grenze von 64 MB.' },
        { q: 'Wer kann die Dateien sehen?', a: 'Jeder, der den Link kennt. Uploads sind standardmäßig nicht gelistet, können über den Link aber auch bearbeitet oder gelöscht werden. Für vertrauliche Daten ist throway nicht geeignet.' },
        { q: 'Ist throway kostenlos?', a: 'Ja, kostenlos und ohne Anmeldung nutzbar. Ein Projekt von skale.dev.' },
      ],
    },
  },
  {
    name: 'PDF Annotator',
    href: '/pdf-editor/',
    shot: '/logos/screenshot-pdfeditor.png',
    alt: 'Screenshot: PDF Annotator',
    short: 'Text und Anmerkungen ins PDF setzen, ohne Upload',
    desc: 'Online PDF Annotator: Textfelder ins PDF setzen, z. B. „Bezahlt am 15.1.“ auf eine Rechnung, und als neue Datei speichern. Ohne Server-Upload.',
    page: {
      slug: 'pdf-annotator',
      hreflangEn: 'https://skale.dev/pdf-editor/',
      title: 'PDF Annotator online: kostenlos & ohne Upload | skale.dev',
      h1: 'PDF Annotator online: Text und Anmerkungen ins PDF setzen',
      intro: 'Kostenloser Online PDF Annotator: Anmerkungen wie „Bezahlt am 15.1.“ direkt ins PDF schreiben und speichern. Ohne Anmeldung, die Datei bleibt auf dem Gerät.',
      steps: [
        { name: 'PDF öffnen', desc: 'Die Datei, z. B. rechnung.pdf, ins Browserfenster ziehen oder auswählen.' },
        { name: 'Text platzieren', desc: '„Add text“ anklicken, dann die Stelle auf der Seite. Ein Doppelklick auf das Feld öffnet den Text zum Schreiben.' },
        { name: 'PDF speichern', desc: '„Save PDF“ lädt eine Kopie herunter, z. B. rechnung_annotated.pdf. Das Original bleibt unverändert.' },
      ],
      features: [
        { name: 'Textfelder frei platzieren', desc: 'Auf jeder Seite, verschiebbar und in der Größe anpassbar, z. B. „Freigegeben, 12.1.“ neben der Rechnungssumme.' },
        { name: 'Schrift & Farben', desc: 'Schriftart, Größe von 6 bis 32, Text- und Hintergrundfarbe: etwa rote Schrift auf gelbem Feld für offene Punkte im Vertrag.' },
        { name: 'Duplizieren & rückgängig', desc: 'Einen Vermerk wie „Entwurf“ kopieren statt neu tippen. Änderungen lassen sich zurücknehmen und wiederholen.' },
        { name: '100 % lokal', desc: 'Öffnen, Annotieren und Speichern laufen im Browser. Ein Arbeitsvertrag oder Befund wird nicht an einen Server übertragen.' },
      ],
      faqs: [
        { q: 'Werden PDF-Dateien hochgeladen?', a: 'Nein. Der PDF Annotator verarbeitet alles direkt im Browser. Die Datei wird nicht an einen Server übertragen und nach dem Schließen des Tabs nicht gespeichert. Deshalb vorher mit „Save PDF“ sichern.' },
        { q: 'Ist der PDF Annotator kostenlos?', a: 'Ja, kostenlos, ohne Anmeldung und werbefrei. Ein Projekt von skale.dev.' },
        { q: 'Lässt sich vorhandener Text im PDF ändern?', a: 'Nein. Der PDF Annotator ergänzt neue Textfelder, z. B. ein Datum oder einen Kommentar. Bestehende Absätze bleiben, wie sie sind. Ein Feld mit Hintergrundfarbe verdeckt Text nur optisch und eignet sich nicht zum Schwärzen.' },
        { q: 'Gibt es Textmarker, Freihandzeichnen oder Unterschriften?', a: 'Derzeit nicht. Der PDF Annotator ist auf Textfelder spezialisiert, etwa für Prüfvermerke, Kommentare oder das Ausfüllen von Formularen ohne Eingabefelder.' },
        { q: 'Wie lassen sich PDF-Seiten trennen oder zusammenfügen?', a: 'Dafür gibt es ChopDok, ebenfalls kostenlos auf skale.dev: z. B. drei Rechnungen zu einem PDF zusammenfügen oder Seite 2 löschen.' },
      ],
    },
  },
  {
    name: 'ChopDok',
    href: '/chopdok',
    shot: '/logos/screenshot-chopdok.png',
    alt: 'Screenshot: ChopDok',
    short: 'PDF-Seiten aufteilen und neu anordnen',
    desc: 'PDF-Seiten aufteilen, extrahieren und neu anordnen. Kostenlos, werbefrei, ohne Datenerfassung.',
    page: {
      slug: 'chopdok',
      title: 'PDF zusammenfügen, teilen, sortieren: kostenlos | ChopDok',
      h1: 'ChopDok: PDFs zusammenfügen, teilen und Seiten neu ordnen',
      intro: 'PDFs und Bilder zusammenfügen, Seiten trennen, neu sortieren und als neues PDF exportieren, alles lokal im Browser. Kostenlos, werbefrei, ohne Datenerfassung.',
      features: [
        { name: 'Seiten trennen', desc: 'Ein PDF in einzelne Seiten oder Bereiche aufsplitten.' },
        { name: 'Dokumente mergen', desc: 'Mehrere PDFs und Bilder zu einem Dokument zusammenfügen.' },
        { name: 'Sortieren & löschen', desc: 'Seiten per Drag-and-Drop neu anordnen oder entfernen.' },
        { name: 'Export als PDF', desc: 'Ergebnis direkt als neue PDF-Datei speichern.' },
      ],
      faqs: [
        { q: 'Werden Dokumente auf einem Server gespeichert?', a: 'Nein. ChopDok läuft vollständig im Browser. Es gibt keinen Upload und keine Datenerfassung, die Dokumente bleiben auf dem Gerät.' },
        { q: 'Kann ich Bilder in ein PDF umwandeln?', a: 'Ja. JPG- und PNG-Dateien lassen sich zusammen mit PDF-Seiten mischen und als ein PDF exportieren.' },
        { q: 'Ist ChopDok kostenlos?', a: 'Ja, kostenlos, ohne Anmeldung, werbefrei. Ein Projekt von skale.dev.' },
      ],
    },
  },
];

/** Canonical entry URL: the landing page if there is one, otherwise the tool itself. */
export const appUrl = (app) => (app.page ? `/apps/${app.page.slug}/` : app.href);
