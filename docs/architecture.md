# Architektur des HandwerkerERP-Systems

## Übersicht

Das System ist als modularer Web-Service aufgebaut:

- `src/backend`: REST-API mit Express und TypeScript
- `database`: SQL-Schema und Seed-Daten für Masterdaten und Produktdaten
- `data`: JSON-Dateien zur manuellen Bearbeitung von Masterdaten und Produktkatalogen
- `docs`: Projekt- und Benutzerhandbücher

## Module

- `invoices`: Rechnungen erstellen, speichern und buchen
- `deliveryNotes`: Lieferscheine verwalten
- `products`: Produktdatenbank inklusive Großhändler und Baumärkte
- `stock`: Bestandsverwaltung und Einlagerung
- `tours`: Tourenplanung und Mitarbeiterdisposition
- `timesheets`: Stundenzettel mit Material, Arbeitszeit sowie An- und Abfahrtszeit
- `masterData`: Stammdatenpflege für Kunden, Lieferanten, Adressen und Konten

## Datenfluss

1. Masterdaten werden in `data/master-data/` gepflegt.
2. Produktdaten werden aus `data/product-catalog/` geladen.
3. Die API stellt Endpunkte für alle Geschäftsprozesse bereit.
4. Eine Benutzeroberfläche kann gegen die API arbeiten und Daten erfassen oder anzeigen.
