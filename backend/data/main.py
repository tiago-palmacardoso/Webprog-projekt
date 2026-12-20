from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
from charts import build_fokus_chart, build_exploration_chart

app = FastAPI()

# Permette al frontend React (es. localhost:5173) di chiamare questo server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Carica il dataset completo una sola volta all'avvio
df = pd.read_csv("hystreet_fussgaengerfrequenzen_seit2021.csv")
df["timestamp"] = pd.to_datetime(df["timestamp"], utc=True)


@app.get("/api/test")
def test():
    return {
        "messaggio": "Backend attivo!",
        "righe_totali": len(df),
        "stazioni": df["location_name"].unique().tolist(),
    }


@app.get("/api/fokusfrage")
def fokusfrage(
    locations: str | None = None,
    year: str | None = None,
    month: str | None = None,
):
    loc_list = locations.split(",") if locations else None
    return build_fokus_chart(df, locations=loc_list, year=year, month=month)


@app.get("/api/exploration")
def exploration(
    locations: str | None = None,
    year: str | None = None,
    month: str | None = None,
    hour_from: int = 0,
    hour_to: int = 23,
):
    loc_list = locations.split(",") if locations else None
    return build_exploration_chart(
        df,
        locations=loc_list,
        year=year,
        month=month,
        hour_from=hour_from,
        hour_to=hour_to,
    )


@app.get("/api/summary")
def summary(
    locations: str | None = None,
    year: str | None = None,
    month: str | None = None,
):
    # Stessa pulizia di charts.py: esclude il periodo di test pre-03.03.2022 e converte in ora locale
    sub = df[df["timestamp"] >= "2022-03-03"].copy()
    sub["ts_local"] = sub["timestamp"].dt.tz_convert("Europe/Zurich")

    # Anni e mesi disponibili (per riempire le tendine della Sidebar)
    years = sorted(sub["ts_local"].dt.year.unique().astype(str).tolist())
    year_sub = (
        sub if not year or year == "all" else sub[sub["ts_local"].dt.year == int(year)]
    )
    months = sorted(f"{m:02d}" for m in year_sub["ts_local"].dt.month.unique().tolist())

    # Filtra per zone, anno e mese
    loc_list = (
        [x.strip() for x in locations.split(",") if x.strip()] if locations else None
    )
    if loc_list:
        sub = sub[sub["location_name"].isin(loc_list)]
    if year and year != "all":
        sub = sub[sub["ts_local"].dt.year == int(year)]
    if month and month != "all":
        sub = sub[sub["ts_local"].dt.month == int(month)]

    return {
        "years": years,
        "months": months,
        "total": int(sub["pedestrians_count"].sum()),
        "adults": int(sub["adult_pedestrians_count"].sum()),
        "children": int(sub["child_pedestrians_count"].sum()),
        "ltr": int(sub["ltr_pedestrians_count"].sum()),
        "rtl": int(sub["rtl_pedestrians_count"].sum()),
        "ltr_label": sub["ltr_label"].iloc[0] if not sub.empty else "Richtung LTR",
        "rtl_label": sub["rtl_label"].iloc[0] if not sub.empty else "Richtung RTL",
    }
