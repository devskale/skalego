---
title: "throway: Warum ich einen Wegwerf-Dateispeicher für KI-Agenten gebaut habe"
description: "Datei hochladen, kurze URL bekommen, nach 4 Stunden wieder weg. Wie throway ohne Datenbank und ohne Framework auf Python-stdlib gewachsen ist — mit 629 Tests, ETag-Schutz und einer API, die sich selbst erklärt."
date: 2026-12-31
author: johann
tags: [throway, ki-agenten, python, self-hosting, open-source]
image: "/logos/screenshot-throway.png"
draft: false
---

Wer regelmäßig mit KI-Agenten, Shell-Skripten oder mehreren Rechnern arbeitet,
kennt das banale Alltagsproblem: Ein Skript erzeugt einen Bericht, einen
Screenshot, eine Markdown-Datei oder ein kleines HTML-Artefakt — und irgendwer
(ein Mensch am Handy, ein anderer Agent oder eine Kollegin im Chat) soll es
jetzt schnell öffnen können.

In der Praxis endet das fast immer in Reibung: S3-Bucket mit IAM-Policy,
Google-Drive-Freigabe, Slack-Upload, oder ein Dateidienst mit Werbung,
Login-Zwang und unklarer Speicherdauer. Genau für diese Lücke ist
**[throway](https://skale.dev/throway/)** entstanden ([App-Übersicht](/apps/throway/) ·
[GitHub](https://github.com/devskale/throway)).

```bash
curl -s -X POST --data-binary @report.md "https://skale.dev/throway/?name=report.md"
```

Zurück kommt JSON mit `id`, `url` und `expires_at`. Kein API-Key, kein Konto,
keine Einrichtung. Standardmäßig verschwindet jede Datei nach **4 Stunden**
automatisch wieder.

## Gebaut für Menschen und KI-Agenten gleichzeitig

Die meisten Web-Apps behandeln Skripte als Nachgedanken: Irgendwo gibt es
vielleicht eine REST-API mit eigenem Token-Flow, während die Startseite eine
HTML-SPA ist. Bei throway war die Design-Entscheidung von Anfang an umgekehrt:
**Browser und Agent nutzen exakt dieselben URLs.**

- Ruft ein Browser `https://skale.dev/throway/` auf, bekommt er die
  Upload-Oberfläche mit Drag-and-Drop, Tabs für Text/Links/Galerien und
  QR-Code.
- Ruft `curl` oder ein KI-Agent dieselbe URL auf, bekommt er eine knappe
  Text-Anleitung mit fertigen Befehlen.
- Jede Antwort trägt den Header `Link: <https://skale.dev/throway/api>; rel="help"`.
  Unter [`/throway/api`](https://skale.dev/throway/api) liefert der Server seinen
  vollständigen Live-Vertrag als JSON — inklusive aktueller Limits, Endpunkte
  und Hilfethemen ([`/throway/help`](https://skale.dev/throway/help)).

Ein Agent muss also keine Doku auswendig kennen, die zwei Releases später
veraltet ist: Er liest `/api`, bekommt in jeder Antwort die Felder `editable`,
`writable` und `persistence` mitgeliefert und weiß sofort, was er mit einem
Objekt tun darf.

## Was über 80 Releases gewachsen ist

Begonnen hat throway als kleines Einzeldatei-Skript. Aus echten Workflows im
Alltag kamen nach und nach die Bausteine dazu, die man sonst aus vier
verschiedenen Diensten zusammenstückelt:

- **Ordner als Arbeitsfläche (`/d/<name>`):** Dateien hinzufügen, per `PUT`
  oder `PATCH` ergänzen, umbenennen, als ZIP laden und im Verlauf nachsehen.
  Ordner verlängern ihre Laufzeit bei jeder Aktivität um 7 Tage (mit
  kostenlosem Konto bis 14 Tage).
- **Markdown mit Review-Kommentaren:** Hochgeladene `.md`-Dateien rendern im
  Browser sauber mit Split-Editor (`e` zum Bearbeiten) und angepinnten
  Kommentaren — ideal, wenn ein KI-Agent einen Entwurf ablegt und ein Mensch
  direkt am Absatz Feedback gibt.
- **Bundles:** Zwei oder mehr Dateien in einem Multipart-Upload landen als
  zusammenhängendes Paket unter einer URL — inklusive `index.html`-Ansicht
  für kleine Berichte oder Demos.
- **Eigene Ringpuffer für Medien:** Videoclips (`video/*`) und Audiodateien
  bis **64 MB** (`audio/*`, z. B. `.mp3`, `.m4b`) spielen nativ per
  HTTP-`Range`/`206` im Browser und liegen in eigenen 2-GB-Ringpuffern, damit
  ein großes Hörbuch nie den 100-MB-Wegwerf-Pool für Textdateien verdrängt.
- **Event-Fotogalerien (`/pics`):** Handy-taugliche Fotoalben mit 90 Tagen
  Laufzeit, automatischer EXIF-/GPS-Entfernung (verlustfrei bei JPEG) und
  separatem Speicherbudget.

## Warum Python-stdlib, keine Datenbank und 629 Tests?

Die spannendste Architektur-Entscheidung war, **was wir nicht eingebaut haben**:
kein Web-Framework, kein ORM, keine Datenbank, kein Redis. Der Kern läuft auf
Pythons Standardbibliothek (`ThreadingHTTPServer`) und nutzt das Dateisystem
als alleinige Wahrheit — jede Datei liegt neben ihrem `.meta`-JSON.

Das zwingt zu sauberer Mechanik, weil man sich nicht hinter einer
Framework-Abstraktion verstecken kann:

1. **Atomare Schreibvorgänge:** Daten und Manifeste werden nie in-place
   überschrieben, sondern über `mkstemp` + `os.replace` getauscht
   (`throway/storage.py`). Ein paralleler Leser sieht immer entweder die alte
   oder die neue Version — nie eine halb geschriebene Datei.
2. **Kein stilles Überschreiben:** Jede Datei liefert einen starken `ETag`.
   Mit `If-Match` auf `PUT`, `PATCH` oder `DELETE` schützt man sich vor
   verlorenen Updates; veraltete Stände antworten sauber mit
   `412 precondition_failed` samt aktuellem Tag.
3. **Strikte Isolation für hochgeladenes HTML:** Hochgeladenes HTML läuft im
   Browser immer in einer Sandbox ohne `allow-same-origin` — auch mit Konto
   oder Token. Eigene Seiten nutzen Nonce-CSP, und der Inhaltsfilter scannt
   HTML in garantierter linearer Zeit (`throway/htmlscan.py`), damit kein
   präparierter Upload den Server ausbremst.
4. **Schnell ohne Datenbank (seit v1.87.0):** Ein leichtgewichtiger
   In-Memory-LRU-Cache validiert geparste `.meta`-Dateien gegen
   `(st_mtime_ns, st_size, st_ino)`, `evict()` räumt in einem einzigen
   `os.scandir`-Durchlauf auf (`O(N log N)`), und die Startseite cacht ihre
   Zähler über einen Generationszähler. Bei 500 Dateien sinkt der
   Startseiten-Scan von ~15 ms auf unter 0,01 ms — und bleibt bei jedem Upload
   und Löschen sofort aktuell.

Abgesichert wird das Ganze nicht durch Mocks, sondern durch **629
Verhaltenstests** gegen einen echten laufenden Server-Prozess — plus
Konkurrenz-Tests, Sicherheits-Tests und automatische Doku-Checks, die jedes
`curl`-Beispiel in `API.md` und `README.md` gegen die laufende `/api`-Spec
prüfen.

## Ehrliche Grenzen

throway ist bewusst **kein** Cloud-Speicher für vertrauliche Daten:

- **Jeder mit dem Link darf lesen** — und ohne Schreibschutz (`&write=1`) auch
  bearbeiten oder löschen. Passwörter, Kundendaten oder interne Geheimnisse
  gehören hier nicht hinein.
- **Vergänglichkeit ist das Feature:** Standardmäßig sind Dateien nach 4
  Stunden weg, und wenn der Pool voll läuft, fliegen die ältesten zuerst.
- **Open Source & selbst hostbar:** Wer denselben Komfort intern im eigenen
  Netz braucht, startet throway in Sekunden lokal mit Python oder per Docker
  (`docker compose up -d`).

## Direkt ausprobieren

- **Live-Instanz:** [skale.dev/throway](https://skale.dev/throway/)
- **Deutsche Übersicht & FAQ:** [/apps/throway/](/apps/throway/)
- **Für Agenten & Skripte:** [JSON-API (`/throway/api`)](https://skale.dev/throway/api) ·
  [Agent-Tools bei skale.dev](/agents/)
- **Quellcode & Docker-Setup:** [github.com/devskale/throway](https://github.com/devskale/throway)
