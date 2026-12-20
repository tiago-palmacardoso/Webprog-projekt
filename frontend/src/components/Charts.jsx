import { useEffect, useRef, useState } from "react";
import vegaEmbed from "vega-embed";
import "./Charts.css";

const API = "http://127.0.0.1:8000/api";

export default function Charts({
    selectedZones = [],
    year,
    month,
    onReset,
    onToggleZone,
}) {
    const fokusRef = useRef(null);
    const explorRef = useRef(null);

    const [hourFrom, setHourFrom] = useState(0);
    const [hourTo, setHourTo] = useState(23);

    const zoneKey = selectedZones.join(",");

    useEffect(() => {
        const params = new URLSearchParams();
        if (zoneKey) params.set("locations", zoneKey);
        if (year !== "all") params.set("year", year);
        if (month !== "all") params.set("month", month);

        fetch(`${API}/fokusfrage?${params}`)
            .then((res) => res.json())
            .then((spec) =>
                vegaEmbed(fokusRef.current, spec, { actions: false }).then(({ view }) => {
                    view.addEventListener("click", (_, item) => {
                        const name = item?.datum?.location_name;
                        if (name) onToggleZone?.(name);
                    });
                })
            );

        params.set("hour_from", hourFrom);
        params.set("hour_to", hourTo);

        fetch(`${API}/exploration?${params}`)
            .then((res) => res.json())
            .then((spec) => vegaEmbed(explorRef.current, spec, { actions: false }));
    }, [zoneKey, year, month, hourFrom, hourTo]);

    const hours = Array.from({ length: 24 }, (_, i) => i);

    return (
        <section className="charts-section">
            <div className="charts">
                <div ref={fokusRef} />

                <div>
                    <div className="time-range">
                        <label>Zeitraum:</label>
                        <select
                            value={hourFrom}
                            onChange={(e) => setHourFrom(Number(e.target.value))}
                        >
                            {hours.map((h) => (
                                <option key={h} value={h} disabled={h > hourTo}>
                                    {String(h).padStart(2, "0")}:00
                                </option>
                            ))}
                        </select>
                        <span>bis</span>
                        <select
                            value={hourTo}
                            onChange={(e) => setHourTo(Number(e.target.value))}
                        >
                            {hours.map((h) => (
                                <option key={h} value={h} disabled={h < hourFrom}>
                                    {String(h).padStart(2, "0")}:00
                                </option>
                            ))}
                        </select>
                        <button
                            type="button"
                            onClick={() => {
                                onReset?.();
                                setHourFrom(0);
                                setHourTo(23);
                            }}
                        >
                            Reset
                        </button>
                    </div>
                    <div ref={explorRef} />
                </div>
            </div>

            <p className="charts-note">
                <strong>Methodik &amp; Datenqualität:</strong> Stündliche
                Mittelwerte (UTC → <code>Europe/Zurich</code>), Messwerte ab
                03.03.2022. <em>Lintheschergasse</em> ab 13.03.2024;{" "}
                <em>Bahnhofstrasse (Nord)</em> mit Baulücken (14.09.–23.12.2022
                &amp; 03.03.–21.09.2023).
            </p>
        </section>
    );
}