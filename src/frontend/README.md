# Frontend für HandwerkerERP

Dieses Frontend ist eine einfache Weboberfläche für die API des Backends.

## Nutzung

1. Starte das Backend:
   ```bash
   cd Projects/Software/HandwerkerERP/src/backend
   npm install
   npm run dev
   ```
2. Öffne `src/frontend/dashboard.html` im Browser.
3. Alternativ kannst du das Frontend über einen lokalen Server starten:
   ```bash
   cd Projects/Software/HandwerkerERP/src/frontend
   python3 -m http.server 8080
   ```
4. Die Anwendung verbindet sich mit dem Backend unter `http://localhost:4000/api`.

## Funktionen

- Produktkatalog laden
- Cordes & Graefe Katalog laden
- Baumärkte Katalog laden
- Lieferantenliste laden
- Lagerbestand laden
- Kundenstammdaten laden
- Rechnung anlegen

## Erweiterung

Später kann dieses Frontend auf ein Framework wie React, Vue oder Svelte umgestellt werden, wenn du mehr Interaktivität brauchst.
