# Passantenfrequenzen an der Zürcher Bahnhofstrasse

Interaktive Web-Applikation zur Analyse und Exploration der stündlichen Fussgängerfrequenzen an der Bahnhofstrasse in Zürich (Modul *3050 Webprogrammierung und interaktive Datenvisualisierung*, HS 26).

---

## Fokusfrage & Exploration

* **Fokusfrage:** *Wie stark verändert sich die durchschnittliche Passantenfrequenz bei Regen (`rain`) im Vergleich zu klarem Wetter (`clear-day`) an den verschiedenen Standorten entlang der Bahnhofstrasse?*
* **Exploration:** Freie Erkundung des Gesamtdatensatzes über:
  * eine interaktive **Webkarte** (`React-Leaflet` mit Swisstopo-Hintergrundkarte) zur Mehrfachauswahl der 4 Standorte,
  * eine **Sidebar** mit Kennzahlen (Passanten gesamt, Erwachsene, Kinder, Laufrichtungen) und Filtern für Jahr und Monat,
  * ein **Balkendiagramm** (Altair/Vega-Lite) zum prozentualen Rückgang bei Regen mit direkter Klick-Interaktion,
  * ein **Liniendiagramm** (Altair/Vega-Lite) zum stündlichen Tagesverlauf (`00:00 – 23:00 Uhr`) inkl. frei wählbarem Zeitfenster und Reset-Funktion.

---

## Datenbasis & Datenqualität

Die Daten stammen aus dem Open Data Portal der Stadt Zürich (*Passantenfrequenzen an der Bahnhofstrasse – Stundenwerte*, `hystreet_fussgaengerfrequenzen_seit2021.csv`).

* **Testbetrieb ausgeschlossen:** Aus Konsistenzgründen werden nur Messwerte ab dem **03.03.2022** verwendet (vorherige Daten sind als Testbetrieb markiert).
* **Zeitzone:** Alle Zeitstempel liegen im Rohdatensatz in `UTC` vor und werden im Backend nach `Europe/Zurich` konvertiert.
* **Bekannte Lücken & Startdaten:**
  * *Lintheschergasse:* Messwerte erst ab **13.03.2024**.
  * *Bahnhofstrasse (Nord):* Baulücken zwischen **14.09. – 23.12.2022** sowie **03.03. – 21.09.2023**.

---

## Verwendete Technologien

* **Frontend:** React, Vite, Material UI (MUI), CSS, React-Leaflet, `vega-embed`
* **Backend:** FastAPI, Pandas, Altair (der Gesamtdatensatz wird beim Serverstart einmalig in den Arbeitsspeicher geladen)

---

## Projektstruktur

```text
Webprog-projekt/
├── backend/
│   └── data/
│       ├── main.py                                   # FastAPI-Server & Endpunkte
│       ├── charts.py                                 # Altair/Vega-Lite-Diagramme
│       └── hystreet_fussgaengerfrequenzen_seit2021.csv  # Gesamtdatensatz (nicht im Repo)
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Charts.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   └── ZurichMap.jsx
│   │   ├── data/
│   │   │   └── zurich_bahnhof_polygons.json          # GeoJSON der 4 Standorte
│   │   └── App.jsx
│   └── package.json
└── README.md
```

---

## Lokale Installation & Start

### 1. Datensatz bereitstellen
Die CSV-Datei (`~26 MB`) ist über `.gitignore` vom Repository ausgeschlossen und muss vor dem Start manuell bereitgestellt werden:

- Quelle: Moodle (`Gesamtdatensatz.csv`) oder Open Data Portal der Stadt Zürich (*Passantenfrequenzen an der Bahnhofstrasse – Stundenwerte*)
- Datei umbenennen in `hystreet_fussgaengerfrequenzen_seit2021.csv` und ablegen unter:

```text
backend/data/hystreet_fussgaengerfrequenzen_seit2021.csv
```

### 2. Backend starten (FastAPI)
In einem ersten Terminal in das Verzeichnis `backend/data` wechseln, Abhängigkeiten installieren (falls noch nicht vorhanden) und den Server starten:

```bash
cd backend/data
pip install fastapi uvicorn pandas altair
uvicorn main:app --reload
```

> **Hinweis (conda / Miniforge):** Falls `pip` oder `uvicorn` nicht gefunden werden, die Pakete mit `conda install fastapi uvicorn pandas altair` installieren und den Server mit `python -m uvicorn main:app --reload` starten.

Das Backend läuft anschliessend unter: `http://127.0.0.1:8000` (API-Test: `http://127.0.0.1:8000/api/test`, interaktive API-Dokumentation: `http://127.0.0.1:8000/docs`).

### 3. Frontend starten (React / Vite)
In einem zweiten Terminal in das Verzeichnis `frontend` wechseln, Pakete installieren und den Entwicklungsserver starten:

```bash
cd frontend
npm install
npm run dev
```

Die Applikation ist anschliessend im Browser unter `http://localhost:5173` erreichbar.

---

## API-Endpunkte

| Endpunkt | Parameter | Beschreibung |
| --- | --- | --- |
| `GET /api/test` | – | Prüft, ob das Backend aktiv ist, und gibt Zeilenanzahl sowie Standorte zurück |
| `GET /api/summary` | `locations`, `year`, `month` | Aggregierte Kennzahlen sowie verfügbare Jahre/Monate für die Sidebar |
| `GET /api/fokusfrage` | `locations`, `year`, `month` | Vega-Lite-Spezifikation für das Balkendiagramm (Regen vs. klares Wetter) |
| `GET /api/exploration` | `locations`, `year`, `month`, `hour_from`, `hour_to` | Vega-Lite-Spezifikation für den stündlichen Tagesverlauf |