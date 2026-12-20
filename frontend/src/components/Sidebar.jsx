import './Sidebar.css';
import { useEffect, useState } from 'react';
import { Card, CardContent, Typography, Box, TextField, MenuItem, Divider, Button } from '@mui/material';

const API = 'http://127.0.0.1:8000/api';

export default function Sidebar({ selectedZones = [], year, setYear, month, setMonth, onReset }) {
    const [data, setData] = useState({
        years: [],
        months: [],
        total: 0,
        adults: 0,
        children: 0,
        ltr: 0,
        rtl: 0,
        ltr_label: 'Richtung LTR',
        rtl_label: 'Richtung RTL',
    });

    const zoneKey = selectedZones.join(',');
    const zoneLabel = selectedZones.length === 0 ? 'Alle 4 Zonen' : selectedZones.join(', ');

    useEffect(() => {
        const params = new URLSearchParams();
        if (zoneKey) params.set('locations', zoneKey);
        if (year !== 'all') params.set('year', year);
        if (month !== 'all') params.set('month', month);

        fetch(`${API}/summary?${params}`)
            .then((res) => res.json())
            .then((json) => setData(json));
    }, [zoneKey, year, month]);

    const fmt = (n) => (n ?? 0).toLocaleString('de-CH');

    return (
        <div className='aside'>
            <Card sx={{ minWidth: 350, minHeight: 580 }}>
                <CardContent>
                    <Typography variant='h5' component="div" gutterBottom>
                        Informationen zur Umgebung
                    </Typography>
                    <p><strong>Zone:</strong> {zoneLabel}</p>

                    <Box sx={{ display: 'flex', gap: 2, my: 2 }}>
                        <TextField
                            select
                            label="Jahr"
                            size="small"
                            fullWidth
                            value={year}
                            onChange={(e) => {
                                setYear(e.target.value);
                                setMonth('all');
                            }}
                        >
                            <MenuItem value="all">Alle</MenuItem>
                            {data.years.map((y) => <MenuItem key={y} value={y}>{y}</MenuItem>)}
                        </TextField>

                        <TextField
                            select
                            label="Monat"
                            size="small"
                            fullWidth
                            value={month}
                            onChange={(e) => setMonth(e.target.value)}
                        >
                            <MenuItem value="all">Alle</MenuItem>
                            {data.months.map((m) => <MenuItem key={m} value={m}>{m}</MenuItem>)}
                        </TextField>
                    </Box>

                    <Button variant="outlined" size="small" onClick={onReset} sx={{ mb: 2 }}>
                        Filter zurücksetzen
                    </Button>

                    <div>
                        <p>Passanten gesamt: {fmt(data.total)}</p>
                        <p>Total Erwachsene: {fmt(data.adults)}</p>
                        <p>Total Kinder: {fmt(data.children)}</p>
                    </div>

                    <Divider sx={{ my: 2 }} />

                    <div>
                        <p><strong>Fahrtrichtungen:</strong></p>
                        <p>{data.ltr_label}: {fmt(data.ltr)}</p>
                        <p>{data.rtl_label}: {fmt(data.rtl)}</p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}