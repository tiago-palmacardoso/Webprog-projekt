from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
from charts import build_fokus_chart, build_exploration_chart

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

df = pd.read_csv("hystreet_fussgaengerfrequenzen_seit2021.csv")
df["timestamp"] = pd.to_datetime(df["timestamp"], utc=True)


def parse_locations(locations: str | None) -> list[str] | None:
    if not locations:
        return None
    cleaned = [item.strip() for item in locations.split(",") if item.strip()]
    return cleaned or None


@app.get("/api/test")
def test():
    return {
        "message": "Backend is active!",
        "total_rows": len(df),
        "stations": df["location_name"].unique().tolist(),
    }


@app.get("/api/fokusfrage")
def fokusfrage(
    locations: str | None = None,
    year: str | None = None,
    month: str | None = None,
):
    return build_fokus_chart(
        df,
        locations=parse_locations(locations),
        year=year,
        month=month,
    )


@app.get("/api/exploration")
def exploration(
    locations: str | None = None,
    year: str | None = None,
    month: str | None = None,
    hour_from: int = 0,
    hour_to: int = 23,
):
    return build_exploration_chart(
        df,
        locations=parse_locations(locations),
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
    filtered_df = df[df["timestamp"] >= "2022-03-03"].copy()
    filtered_df["ts_local"] = filtered_df["timestamp"].dt.tz_convert("Europe/Zurich")

    years = sorted(filtered_df["ts_local"].dt.year.unique().astype(str).tolist())
    year_df = (
        filtered_df
        if not year or year == "all"
        else filtered_df[filtered_df["ts_local"].dt.year == int(year)]
    )
    months = sorted(f"{m:02d}" for m in year_df["ts_local"].dt.month.unique().tolist())

    loc_list = parse_locations(locations)
    if loc_list:
        filtered_df = filtered_df[filtered_df["location_name"].isin(loc_list)]
    if year and year != "all":
        filtered_df = filtered_df[filtered_df["ts_local"].dt.year == int(year)]
    if month and month != "all":
        filtered_df = filtered_df[filtered_df["ts_local"].dt.month == int(month)]

    return {
        "years": years,
        "months": months,
        "total": int(filtered_df["pedestrians_count"].sum()),
        "adults": int(filtered_df["adult_pedestrians_count"].sum()),
        "children": int(filtered_df["child_pedestrians_count"].sum()),
        "ltr": int(filtered_df["ltr_pedestrians_count"].sum()),
        "rtl": int(filtered_df["rtl_pedestrians_count"].sum()),
        "ltr_label": filtered_df["ltr_label"].iloc[0]
        if not filtered_df.empty
        else "Direction LTR",
        "rtl_label": filtered_df["rtl_label"].iloc[0]
        if not filtered_df.empty
        else "Direction RTL",
    }
