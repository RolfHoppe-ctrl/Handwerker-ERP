# Handwerker ERP

Ein Projekt für die Verwaltung von Handwerker-Rechnungen, Buchführung, Lieferscheinen, Lagerbestand, Tourenplanung und Masterdaten.

## Ziele

- Rechnungen erstellen und verwalten
- Lieferscheine erzeugen
- Lagerbestand und Einlagerung verwalten
- Produktdatenbank mit Anbietern wie Cordes & Graefe (https://www.gconlineplus.de) und namhaften Baumärkten
- APIs für `GET /api/catalog/cordes-graefe` und `GET /api/catalog/baumaerkte`
- Tourenplanung für Mitarbeiter inklusive automatischer Anfahrt-/Abfahrtzeitberechnung
- Stundenzettel mit Material-, Arbeits- und Fahrtzeiten
- Masterdatenpflege für Kunden, Lieferanten, Adressen, Konten und Artikel

## Struktur

- `docs/` - Projekt- und Benutzerdokumentation
- `src/backend/` - Backend-API mit Seed-Daten
- `database/` - Datenbankschema und SQL-Seed-Dateien
- `data/` - Masterdaten und Produktkataloge

## Erste Schritte

1. In das Projektverzeichnis wechseln:
   ```bash
   cd Projects/Software/Handwerker ERP
   ```
2. Backend-Abhängigkeiten installieren:
   ```bash
   cd src/backend
   npm install
   ```
3. Backend starten:
   ```bash
   npm run dev
   ```
4. Weboberfläche öffnen:
   - Direkt: `src/frontend/dashboard.html`
   - Oder öffne `http://localhost:51390/` nach dem Start des Backends

## Docker-Option

Dieses System kann als Docker-Container betrieben werden. Das ist besonders sinnvoll, wenn du das System auf einem Server oder in einer anderen Umgebung betreiben willst. Die Containerisierung sorgt für:

- konsistente Laufzeitumgebung
- einfache Bereitstellung
- weniger Abhängigkeitsprobleme

Für lokale Nutzung reicht aktuell auch der direkte Start mit `npm run dev` und das Öffnen der statischen Weboberfläche.

## Hinweise

Dieses Projekt ist als solide Grundlage gedacht. Die Struktur unterstützt die Erweiterung zur kompletten ERP-Lösung für ein kleines Handwerksunternehmen.
