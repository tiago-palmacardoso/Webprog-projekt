import './Sidebar.css'
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Slider from '@mui/material/Slider';
import Card from '@mui/material/Card';

export default function Sidebar() {
    return (
        <div className='aside'>
            <Card sx={{ minWidth: 350 }}>
                <CardContent>
                    <h1>Titolo card</h1>
                    <p>DATI</p>

                </CardContent>
            </Card>

        </div>
    )
}