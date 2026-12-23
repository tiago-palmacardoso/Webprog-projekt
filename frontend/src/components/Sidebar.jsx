import "./Sidebar.css";
import { useEffect, useState } from "react";
import {
    Card,
    CardContent,
    Typography,
    Box,
    TextField,
    MenuItem,
    Divider,
    Button,
} from "@mui/material";

const API_BASE_URL = "http://127.0.0.1:8000/api";

const INITIAL_SUMMARY = {
    years: [],
    months: [],
    total: 0,
    adults: 0,
    children: 0,
    ltr: 0,
    rtl: 0,
    ltr_label: "Direction LTR",
    rtl_label: "Direction RTL",
};

function formatNumber(value) {
    return (value ?? 0).toLocaleString("de-CH");
}

export default function Sidebar({
    selectedZones = [],
    year,
    setYear,
    month,
    setMonth,
    onReset,
}) {
    const [summary, setSummary] = useState(INITIAL_SUMMARY);

    const zoneKey = selectedZones.join(",");
    const zoneLabel =
        selectedZones.length === 0 ? "All 4 Zones" : selectedZones.join(", ");

    useEffect(() => {
        const params = new URLSearchParams();
        if (zoneKey) params.set("locations", zoneKey);
        if (year !== "all") params.set("year", year);
        if (month !== "all") params.set("month", month);

        fetch(`${API_BASE_URL}/summary?${params}`)
            .then((res) => res.json())
            .then((data) => setSummary(data));
    }, [zoneKey, year, month]);

    function handleYearChange(e) {
        setYear(e.target.value);
        setMonth("all");
    }

    return (
        <div className="aside">
            <Card sx={{ minWidth: 350, minHeight: 580 }}>
                <CardContent>
                    <Typography variant="h5" component="div" gutterBottom>
                        Area Information
                    </Typography>
                    <p>
                        <strong>Zone:</strong> {zoneLabel}
                    </p>

                    <Box sx={{ display: "flex", gap: 2, my: 2 }}>
                        <TextField
                            select
                            label="Year"
                            size="small"
                            fullWidth
                            value={year}
                            onChange={handleYearChange}
                        >
                            <MenuItem value="all">All</MenuItem>
                            {summary.years.map((yearOption) => (
                                <MenuItem key={yearOption} value={yearOption}>
                                    {yearOption}
                                </MenuItem>
                            ))}
                        </TextField>

                        <TextField
                            select
                            label="Month"
                            size="small"
                            fullWidth
                            value={month}
                            onChange={(e) => setMonth(e.target.value)}
                        >
                            <MenuItem value="all">All</MenuItem>
                            {summary.months.map((monthOption) => (
                                <MenuItem key={monthOption} value={monthOption}>
                                    {monthOption}
                                </MenuItem>
                            ))}
                        </TextField>
                    </Box>

                    <Button
                        variant="outlined"
                        size="small"
                        onClick={onReset}
                        sx={{ mb: 2 }}
                    >
                        Reset filters
                    </Button>

                    <div>
                        <p>Total pedestrians: {formatNumber(summary.total)}</p>
                        <p>Total adults: {formatNumber(summary.adults)}</p>
                        <p>Total children: {formatNumber(summary.children)}</p>
                    </div>

                    <Divider sx={{ my: 2 }} />

                    <div>
                        <p>
                            <strong>Directions:</strong>
                        </p>
                        <p>
                            {summary.ltr_label}: {formatNumber(summary.ltr)}
                        </p>
                        <p>
                            {summary.rtl_label}: {formatNumber(summary.rtl)}
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}