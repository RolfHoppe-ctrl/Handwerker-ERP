# Masterdaten im HandwerkerERP

## Kategorien

- `customers` - Kundenstammdaten
- `suppliers` - Lieferanten und Handelskontakte
- `accounts` - Bank- und Kontodaten
- `addresses` - Adressen für Tourenplanung und Lieferscheine
- `articleCategories` - Produktkategorien

## Bearbeitung

Die Masterdaten sind im Ordner `data/master-data/` als JSON-Dateien abgelegt.

Jede Kategorie ist eine eigene Datei. Änderungen können direkt im Datei-Editor vorgenommen werden.

### Beispiel

```json
{
  "id": 1,
  "name": "Müller Bau GmbH",
  "street": "Hauptstr. 12",
  "zip": "12345",
  "city": "Musterstadt",
  "email": "info@muellerbau.de",
  "phone": "+49 123 456789"
}
```

## Neue Kategorien hinzufügen

1. Neue Datei in `data/master-data/` anlegen
2. Kategorie im Backend-Service ergänzen
3. Dokumentation anpassen
