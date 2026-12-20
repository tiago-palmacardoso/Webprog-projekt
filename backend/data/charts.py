import altair as alt


def _filter_df(df, year=None, month=None):
    sub = df[
        (df["timestamp"] >= "2022-03-03")
        & (df["weather_condition"].isin(["rain", "clear-day"]))
    ].copy()
    sub["ts_local"] = sub["timestamp"].dt.tz_convert("Europe/Zurich")

    if year and year != "all":
        sub = sub[sub["ts_local"].dt.year == int(year)]
    if month and month != "all":
        sub = sub[sub["ts_local"].dt.month == int(month)]
    return sub


def build_fokus_chart(df, locations=None, year=None, month=None):
    sub = _filter_df(df, year, month)

    stats = (
        sub.groupby(["location_name", "weather_condition"])["pedestrians_count"]
        .agg(["mean", "count"])
        .unstack()
        .dropna()
    )
    plot_df = stats["mean"].copy()
    plot_df["n_clear"] = stats["count"]["clear-day"].astype(int)
    plot_df["n_rain"] = stats["count"]["rain"].astype(int)
    plot_df["abs_diff"] = plot_df["rain"] - plot_df["clear-day"]
    plot_df["pct_change"] = (plot_df["abs_diff"] / plot_df["clear-day"]) * 100
    plot_df = plot_df.reset_index()
    plot_df["label"] = plot_df["pct_change"].map(lambda v: f"{v:.1f}%")

    if locations:
        color_cond = alt.condition(
            alt.FieldOneOfPredicate(field="location_name", oneOf=locations),
            alt.value("#1F3B32"),
            alt.value("#C8663A"),
        )
        opacity_cond = alt.condition(
            alt.FieldOneOfPredicate(field="location_name", oneOf=locations),
            alt.value(1.0),
            alt.value(0.45),
        )
    else:
        best_zone = plot_df.loc[plot_df["pct_change"].idxmax(), "location_name"]
        color_cond = alt.condition(
            alt.datum.location_name == best_zone,
            alt.value("#1F3B32"),
            alt.value("#C8663A"),
        )
        opacity_cond = alt.value(1.0)

    base = alt.Chart(plot_df).encode(
        y=alt.Y(
            "location_name:N",
            title=None,
            sort="-x",
            axis=alt.Axis(
                labelFontSize=13,
                labelColor="#1F3B32",
                labelFontWeight="bold",
                labelPadding=10,
            ),
        ),
        x=alt.X(
            "pct_change:Q",
            title="Prozentuale Veränderung bei Regen (%)",
            scale=alt.Scale(zero=True),
            axis=alt.Axis(
                labelColor="#1F3B32", titleColor="#1F3B32", gridColor="#E5DFD3"
            ),
        ),
    )

    bars = base.mark_bar(
        size=36, cornerRadiusTopLeft=6, cornerRadiusBottomLeft=6
    ).encode(
        color=color_cond,
        opacity=opacity_cond,
        tooltip=[
            alt.Tooltip("location_name:N", title="Standort"),
            alt.Tooltip("clear-day:Q", title="Ø clear-day", format=".0f"),
            alt.Tooltip("rain:Q", title="Ø rain", format=".0f"),
            alt.Tooltip("pct_change:Q", title="Veränderung (%)", format=".1f"),
        ],
    )

    labels = base.mark_text(
        align="left",
        baseline="middle",
        dx=10,
        color="#FFFFFF",
        fontWeight="bold",
        fontSize=13,
    ).encode(text="label:N")

    return (
        (bars + labels)
        .properties(
            width="container",
            height=260,
            title=alt.TitleParams(
                text="Rückgang bei Regen",
                subtitle="Klicke auf einen Balken zum Auswählen",
                color="#1F3B32",
                subtitleColor="#556B63",
                fontSize=18,
                subtitleFontSize=12,
                anchor="start",
                offset=12,
            ),
            background="transparent",
        )
        .configure_view(strokeWidth=0)
        .to_dict()
    )


def build_exploration_chart(
    df, locations=None, year=None, month=None, hour_from=0, hour_to=23
):
    sub = _filter_df(df, year, month)
    if locations:
        sub = sub[sub["location_name"].isin(locations)]

    sub["hour"] = sub["ts_local"].dt.hour
    sub = sub[(sub["hour"] >= hour_from) & (sub["hour"] <= hour_to)]

    hourly = (
        sub.groupby(["hour", "weather_condition"])["pedestrians_count"]
        .agg(mean_count="mean", n_hours="count")
        .reset_index()
    )
    hourly["wetter_label"] = hourly["weather_condition"].map(
        {
            "clear-day": "Klares Wetter (clear-day)",
            "rain": "Regen (rain)",
        }
    )

    if not locations:
        zone_text = "Alle 4 Standorte"
    elif len(locations) == 1:
        zone_text = locations[0]
    else:
        zone_text = f"{len(locations)} Standorte ausgewählt"

    return (
        alt.Chart(hourly)
        .mark_line(point=True, strokeWidth=3)
        .encode(
            x=alt.X(
                "hour:O",
                title="Tageszeit (Stunde, Europe/Zurich)",
                axis=alt.Axis(labelAngle=0, labelColor="#1F3B32", titleColor="#1F3B32"),
            ),
            y=alt.Y(
                "mean_count:Q",
                title="Ø Passanten pro Stunde",
                axis=alt.Axis(
                    labelColor="#1F3B32", titleColor="#1F3B32", gridColor="#E5DFD3"
                ),
            ),
            color=alt.Color(
                "wetter_label:N",
                title=None,
                scale=alt.Scale(
                    domain=["Klares Wetter (clear-day)", "Regen (rain)"],
                    range=["#C8663A", "#1F3B32"],
                ),
                legend=alt.Legend(orient="top", labelFontSize=12, labelColor="#1F3B32"),
            ),
            tooltip=[
                alt.Tooltip("hour:O", title="Stunde (CH)"),
                alt.Tooltip("wetter_label:N", title="Wetter"),
                alt.Tooltip("mean_count:Q", title="Ø Passanten/h", format=".0f"),
                alt.Tooltip("n_hours:Q", title="Messstunden (n)", format=","),
            ],
        )
        .properties(
            width="container",
            height=260,
            title=alt.TitleParams(
                text=f"Tagesverlauf: {zone_text}",
                subtitle=f"Zeitfenster: {hour_from:02d}:00 – {hour_to:02d}:00 Uhr",
                color="#1F3B32",
                subtitleColor="#556B63",
                fontSize=18,
                subtitleFontSize=12,
                anchor="start",
                offset=12,
            ),
            background="transparent",
        )
        .configure_view(strokeWidth=0)
        .to_dict()
    )
