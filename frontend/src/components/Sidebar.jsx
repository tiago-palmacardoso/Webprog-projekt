import './Sidebar.css'
import { Card, CardContent, Typography, Box, TextField, MenuItem, Divider } from '@mui/material';
import { useState } from 'react';
import TeilData from '../data/Teildatensatz.json'

export default function Sidebar({ selectedPoly }) {
    const [year, setYear] = useState('all');
    const [month, setMonth] = useState('all');

    const zoneId = selectedPoly?.properties?.hystreet_location_id;

    // Estrae solo gli anni e i mesi realmente presenti in Teildatensatz.json
    const years = [...new Set(TeilData.map((r) => r.timestamp.slice(0, 4)))].sort();
    const months = [...new Set(
        TeilData
            .filter((r) => year === 'all' || r.timestamp.startsWith(year))
            .map((r) => r.timestamp.slice(5, 7))
    )].sort();

    // Filtra i dati per zona, anno e mese
    const rows = TeilData.filter((r) =>
        Number(r.location_id) === Number(zoneId) &&
        (year === 'all' || r.timestamp.startsWith(year)) &&
        (month === 'all' || r.timestamp.slice(5, 7) === month)
    );

    const total = rows.reduce((sum, r) => sum + (r.pedestrians_count || 0), 0).toLocaleString('de-CH');
    const adults = rows.reduce((sum, r) => sum + (r.adult_pedestrians_count || 0), 0).toLocaleString('de-CH');
    const children = rows.reduce((sum, r) => sum + (r.child_pedestrians_count || 0), 0).toLocaleString('de-CH');
    const dirBurkliplatz = rows.reduce((sum, r) => sum + (r.ltr_pedestrians_count || 0), 0).toLocaleString('de-CH');
    const dirBahnhof = rows.reduce((sum, r) => sum + (r.rtl_pedestrians_count || 0), 0).toLocaleString('de-CH');

    const ltrLabel = rows[0]?.ltr_label ?? 'Richtung LTR';
    const rtlLabel = rows[0]?.rtl_label ?? 'Richtung RTL';

    return (
        <div className='aside'>
            <Card sx={{ minWidth: 350, minHeight: 580 }}>
                <CardContent>
                    <Typography variant='h5' component="div" gutterBottom>
                        Informationen zur Umgebung
                    </Typography>
                    <p><strong>Zone:</strong> {selectedPoly?.properties?.name ?? 'Wähle eine Zone'}</p>

                    <Box sx={{ display: 'flex', gap: 2, my: 2 }}>
                        <TextField
                            select
                            label="Jahr"
                            size="small"
                            fullWidth
                            value={year}
                            onChange={(e) => {
                                setYear(e.target.value);
                                setMonth('all'); // Resetta il mese quando cambi anno
                            }}
                        >
                            <MenuItem value="all">Alle</MenuItem>
                            {years.map((y) => <MenuItem key={y} value={y}>{y}</MenuItem>)}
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
                            {months.map((m) => <MenuItem key={m} value={m}>{m}</MenuItem>)}
                        </TextField>
                    </Box>
                    <div>
                        <p> Passanten gesamt: {total}</p>
                        <p> Total Erwachsene: {adults}</p>
                        <p> Total Kinder: {children}</p>
                    </div>

                    <Divider sx={{ my: 2 }} />

                    <div >
                        <p><strong>Fahrtrichtungen:</strong></p>
                        <p>{ltrLabel}: {dirBahnhof}</p>
                        <p>{rtlLabel}: {dirBurkliplatz}</p>
                    </div>


                </CardContent>
            </Card>

        </div>
    )
}
