# Benutzerhandbuch für HandwerkerERP

## Installation

```bash
cd Projects/Software/HandwerkerERP
cd src/backend
npm install
npm run dev
```

## Nutzung

- Masterdaten: `GET /api/master-data/:category`
- Produkte: `GET /api/products`
- Lagerbestand: `POST /api/stock/receive`
- Rechnungen: `POST /api/invoices`
- Lieferscheine: `POST /api/delivery-notes`
- Touren: `POST /api/tours`
- Stundenzettel: `POST /api/timesheets`

## Masterdaten bearbeiten

1. Öffnen Sie die Datei `data/master-data/<Kategorie>.json`.
2. Ändern oder ergänzen Sie Einträge direkt.
3. Starten Sie den Server neu, damit Änderungen wirksam werden.

## Produktdaten verwalten

Die Lieferantenprodukte sind in `data/product-catalog/` strukturiert. Es gibt bereits zwei Quellen:

- `grodes-graefe.json`
- `baumaerkte.json`

Für neue Baumärkte können Sie eine weitere Datei im gleichen Verzeichnis anlegen.
