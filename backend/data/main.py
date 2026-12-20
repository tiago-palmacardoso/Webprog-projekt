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
