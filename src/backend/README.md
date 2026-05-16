# HandwerkerERP Backend

Dieses Backend stellt die REST-API für die Handwerker-ERP-Lösung bereit.

## Installation

```bash
cd Projects/Software/HandwerkerERP/src/backend
npm install
```

## Entwicklung starten

```bash
npm run dev
```

## Verfügbare Endpunkte

- `GET /api/health`
- `GET /api/invoices`
- `POST /api/invoices`
- `GET /api/delivery-notes`
- `POST /api/delivery-notes`
- `GET /api/products`
- `GET /api/products?supplier=cordes+%26+graefe`
- `GET /api/catalog/cordes-graefe`
- `GET /api/catalog/baumaerkte`
- `GET /api/stock`
- `POST /api/stock/receive`
- `GET /api/tours`
- `POST /api/tours`
- `GET /api/timesheets`
- `POST /api/timesheets`
- `GET /api/master-data/:category`
- `PUT /api/master-data/:category/:id`
- `GET /api/suppliers`
- `GET /api/suppliers/:id`
