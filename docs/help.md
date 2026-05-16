# Hilfe und Unterstützung

Dieses Dokument beschreibt die wichtigste Funktionalität des Systems.

## Handwerker-Rechnungen

- `POST /api/invoices`: neue Rechnung erstellen
- `GET /api/invoices`: vorhandene Rechnungen abrufen

## Lieferscheine

- `POST /api/delivery-notes`: Lieferschein anlegen
- `GET /api/delivery-notes`: Lieferscheine anzeigen

## Lagerbestand

- `POST /api/stock/receive`: Artikel einlagern
- `GET /api/stock`: aktuellen Bestand sehen

## Tourenplanung

- `POST /api/tours`: Tour für Mitarbeiter planen
- `GET /api/tours`: geplante Touren abrufen

## Masterdaten

- `GET /api/master-data/:category`: Daten aus Kategorie laden
- `PUT /api/master-data/:category/:id`: Daten bearbeiten

## Produktdaten

- `GET /api/products`: Produktkatalog abrufen
- `GET /api/products?supplier=cordes+%26+graefe`: Lieferantenfilter nutzen
- `GET /api/catalog/cordes-graefe`: Cordes & Graefe Produktkatalog abrufen
- `GET /api/catalog/baumaerkte`: Produkte aus Baumärkten abrufen
- `GET /api/suppliers`: Lieferantenliste abrufen
- `GET /api/suppliers/:id`: Detaildaten eines Lieferanten abrufen

Wenn Sie neue Kategorien für Masterdaten hinzufügen, legen Sie dazu eine neue JSON-Datei in `data/master-data/` an und erweitern den API-Service entsprechend.
