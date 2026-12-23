import { useEffect, useRef, useState } from "react";
import vegaEmbed from "vega-embed";
import "./Charts.css";

const API_BASE_URL = "http://127.0.0.1:8000/api";
const HOURS = Array.from({ length: 24 }, (_, hour) => hour);

function formatHour(hour) {
    return `${String(hour).padStart(2, "0")}:00`;
}

export default function Charts({
    selectedZones = [],
    year,
    month,
    onReset,
    onToggleZone,
}) {
    const focusChartRef = useRef(null);
    const explorationChartRef = useRef(null);

    const [hourFrom, setHourFrom] = useState(0);
    const [hourTo, setHourTo] = useState(23);

    const zoneKey = selectedZones.join(",");

    useEffect(() => {
        const focusParams = new URLSearchParams();
        if (zoneKey) focusParams.set("locations", zoneKey);
        if (year !== "all") focusParams.set("year", year);
        if (month !== "all") focusParams.set("month", month);

        fetch(`${API_BASE_URL}/fokusfrage?${focusParams}`)
            .then((res) => res.json())
            .then((spec) =>
                vegaEmbed(focusChartRef.current, spec, { actions: false }).then(
                    ({ view }) => {
                        view.addEventListener("click", (_, item) => {
                            const name = item?.datum?.location_name;
                            if (name) onToggleZone?.(name);
                        });
                    }
                )
            );

        const explorationParams = new URLSearchParams(focusParams);
        explorationParams.set("hour_from", hourFrom);
        explorationParams.set("hour_to", hourTo);

        fetch(`${API_BASE_URL}/exploration?${explorationParams}`)
            .then((res) => res.json())
            .then((spec) =>
                vegaEmbed(explorationChartRef.current, spec, { actions: false })
            );
    }, [zoneKey, year, month, hourFrom, hourTo]);

    function handleReset() {
        onReset?.();
        setHourFrom(0);
        setHourTo(23);
    }

    return (
        <section className="charts-section">
            <div className="charts">
                <div ref={focusChartRef} />

                <div>
                    <div className="time-range">
                        <label htmlFor="hour-from">Time range:</label>
                        <select
                            id="hour-from"
                            value={hourFrom}
                            onChange={(e) => setHourFrom(Number(e.target.value))}
                        >
                            {HOURS.map((hour) => (
                                <option key={hour} value={hour} disabled={hour > hourTo}>
                                    {formatHour(hour)}
                                </option>
                            ))}
                        </select>
                        <span>to</span>
                        <select
                            id="hour-to"
                            value={hourTo}
                            onChange={(e) => setHourTo(Number(e.target.value))}
                        >
                            {HOURS.map((hour) => (
                                <option key={hour} value={hour} disabled={hour < hourFrom}>
                                    {formatHour(hour)}
                                </option>
                            ))}
                        </select>
                        <button type="button" onClick={handleReset}>
                            Reset
                        </button>
                    </div>
                    <div ref={explorationChartRef} />
                </div>
            </div>

            <p className="charts-note">
                <strong>Methodology &amp; Data Quality:</strong> Hourly averages
                (UTC → <code>Europe/Zurich</code>), measurements from
                03.03.2022. <em>Lintheschergasse</em> from 13.03.2024;{" "}
                <em>Bahnhofstrasse (Nord)</em> with construction gaps
                (14.09.–23.12.2022 &amp; 03.03.–21.09.2023).
            </p>
        </section>
    );
}