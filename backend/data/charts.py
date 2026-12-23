import altair as alt

COLOR_DARK = "#1F3B32"
COLOR_ACCENT = "#C8663A"
COLOR_MUTED = "#556B63"
COLOR_GRID = "#E5DFD3"


def _filter_df(df, year=None, month=None):
    filtered_df = df[
        (df["timestamp"] >= "2022-03-03")
        & (df["weather_condition"].isin(["rain", "clear-day"]))
    ].copy()
    filtered_df["ts_local"] = filtered_df["timestamp"].dt.tz_convert("Europe/Zurich")

    if year and year != "all":
        filtered_df = filtered_df[filtered_df["ts_local"].dt.year == int(year)]
    if month and month != "all":
        filtered_df = filtered_df[filtered_df["ts_local"].dt.month == int(month)]

    return filtered_df


def _style_chart(chart, title, subtitle):
    return (
        chart.properties(
            width="container",
            height=260,
            title=alt.TitleParams(
                text=title,
                subtitle=subtitle,
                color=COLOR_DARK,
                subtitleColor=COLOR_MUTED,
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


def build_fokus_chart(df, locations=None, year=None, month=None):
    filtered_df = _filter_df(df, year, month)

    stats = (
        filtered_df.groupby(["location_name", "weather_condition"])["pedestrians_count"]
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
        predicate = alt.FieldOneOfPredicate(field="location_name", oneOf=locations)
        color_cond = alt.condition(
            predicate, alt.value(COLOR_DARK), alt.value(COLOR_ACCENT)
        )
        opacity_cond = alt.condition(predicate, alt.value(1.0), alt.value(0.45))
    else:
        best_zone = plot_df.loc[plot_df["pct_change"].idxmax(), "location_name"]
        color_cond = alt.condition(
            alt.datum.location_name == best_zone,
            alt.value(COLOR_DARK),
            alt.value(COLOR_ACCENT),
        )
        opacity_cond = alt.value(1.0)

    base = alt.Chart(plot_df).encode(
        y=alt.Y(
            "location_name:N",
            title=None,
            sort="-x",
            axis=alt.Axis(
                labelFontSize=13,
                labelColor=COLOR_DARK,
                labelFontWeight="bold",
                labelPadding=10,
            ),
        ),
        x=alt.X(
            "pct_change:Q",
            title="Prozentuale Veränderung bei Regen (%)",
            scale=alt.Scale(zero=True),
            axis=alt.Axis(
                labelColor=COLOR_DARK,
                titleColor=COLOR_DARK,
                gridColor=COLOR_GRID,
            ),
        ),
    )

    bars = base.mark_bar(
        size=36,
        cornerRadiusTopLeft=6,
        cornerRadiusBottomLeft=6,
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

    return _style_chart(
        bars + labels,
        title="Rückgang bei Regen",
        subtitle="Klicke auf einen Balken zum Auswählen",
    )


def build_exploration_chart(
    df, locations=None, year=None, month=None, hour_from=0, hour_to=23
):
    filtered_df = _filter_df(df, year, month)
    if locations:
        filtered_df = filtered_df[filtered_df["location_name"].isin(locations)]

    filtered_df["hour"] = filtered_df["ts_local"].dt.hour
    filtered_df = filtered_df[
        (filtered_df["hour"] >= hour_from) & (filtered_df["hour"] <= hour_to)
    ]

    hourly_df = (
        filtered_df.groupby(["hour", "weather_condition"])["pedestrians_count"]
        .agg(mean_count="mean", n_hours="count")
        .reset_index()
    )
    hourly_df["weather_label"] = hourly_df["weather_condition"].map(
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

    chart = (
        alt.Chart(hourly_df)
        .mark_line(point=True, strokeWidth=3)
        .encode(
            x=alt.X(
                "hour:O",
                title="Tageszeit (Stunde, Europe/Zurich)",
                axis=alt.Axis(
                    labelAngle=0,
                    labelColor=COLOR_DARK,
                    titleColor=COLOR_DARK,
                ),
            ),
            y=alt.Y(
                "mean_count:Q",
                title="Ø Passanten pro Stunde",
                axis=alt.Axis(
                    labelColor=COLOR_DARK,
                    titleColor=COLOR_DARK,
                    gridColor=COLOR_GRID,
                ),
            ),
            color=alt.Color(
                "weather_label:N",
                title=None,
                scale=alt.Scale(
                    domain=["Klares Wetter (clear-day)", "Regen (rain)"],
                    range=[COLOR_ACCENT, COLOR_DARK],
                ),
                legend=alt.Legend(
                    orient="top",
                    labelFontSize=12,
                    labelColor=COLOR_DARK,
                ),
            ),
            tooltip=[
                alt.Tooltip("hour:O", title="Stunde (CH)"),
                alt.Tooltip("weather_label:N", title="Wetter"),
                alt.Tooltip("mean_count:Q", title="Ø Passanten/h", format=".0f"),
                alt.Tooltip("n_hours:Q", title="Messstunden (n)", format=","),
            ],
        )
    )

    return _style_chart(
        chart,
        title=f"Tagesverlauf: {zone_text}",
        subtitle=f"Zeitfenster: {hour_from:02d}:00 – {hour_to:02d}:00 Uhr",
    )
