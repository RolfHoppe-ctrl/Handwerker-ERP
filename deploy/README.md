# Handwerker ERP Service Deployment

Diese Dateien richten das Backend als systemd-Service ein, damit die App immer läuft und bei einem Neustart des Servers automatisch startet.

## Installieren

1. Baue das Backend:

```bash
cd /home/rolf@hoppe.home/Codebox/Projects/Software/HandwerkerERP/src/backend
npm install
npm run build
```

2. Installiere den Service mit Root-Rechten:

```bash
cd /home/rolf@hoppe.home/Codebox/Projects/Software/HandwerkerERP
sudo ./deploy/install-service.sh
```

3. Prüfe den Service-Status:

```bash
sudo systemctl status handwerker-erp.service
sudo systemctl status handwerker-erp-refresh.timer
```

## Automatische Aktualisierung

Der App-Service wird durch einen systemd-Timer ergänzt, der das Backend zweimal täglich um `05:00` und `12:00` ausführt und die Produktdaten aus den lokalen Quellen synchronisiert.

- `deploy/handwerker-erp-refresh.service`
- `deploy/handwerker-erp-refresh.timer`

Die Aktualisierung nutzt:

```bash
cd src/backend
npm run refresh-data
```

## Admin-Skript

Als Administrator kannst du nun auch dieses Script ausführen:

```bash
cd /home/rolf@hoppe.home/Codebox/Projects/Software/HandwerkerERP
sudo ./start-handwerker-erp-admin.sh
```

## Anpassen

- Wenn der Linux-Benutzer nicht `rolf` heißt, passe `User=` und `Group=` in `deploy/handwerker-erp.service` und `deploy/handwerker-erp-refresh.service` an.
- Der Dienst startet das Backend aus `src/backend` und verwendet `PORT=51390`.
