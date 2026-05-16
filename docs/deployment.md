# Deployment und Betrieb

## Lokaler Betrieb

Dieses System kann lokal ohne Container betrieben werden:

1. `cd src/backend`
2. `npm install`
3. `npm run dev`
4. Frontend öffnen: `src/frontend/dashboard.html` oder `http://localhost:51390/`

## Betrieb als Docker-Container

Docker ist sinnvoll, wenn du das System:

- zuverlässig auf einem Server oder in einer anderen Umgebung betreiben möchtest
- auf mehreren Computern mit derselben Konfiguration laufen lassen möchtest
- von lokalen Abhängigkeiten und Node-Versionen entkoppeln willst

### Vorteile von Docker

- konsistente Umgebung
- einfachere Verteilung und Updates
- reduzierte Einrichtung für neue Maschinen

### Nachteil

- höherer initialer Einrichtungsaufwand als lokale Entwicklungsnutzung
- Docker muss auf dem Zielsystem installiert sein

## Empfehlung

Für die initiale Entwicklung und Nutzung in deinem Büro ist der lokale Start mit Node.js und der statischen Weboberfläche ausreichend.

Für den produktiven Betrieb oder eine spätere Veröffentlichung empfehle ich Docker, weil es die Bereitstellung und Wartung deutlich vereinfacht.

## Starten mit Docker

Im Projektverzeichnis:

```bash
cd Projects/Software/HandwerkerERP
docker compose up --build
```

Dann ist das Backend unter `http://localhost:4000` erreichbar und die statische Weboberfläche wird ebenfalls vom Backend ausgeliefert.
