import './Sidebar.css'
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Slider from '@mui/material/Slider';
import Card from '@mui/material/Card';

export default function Sidebar({ selectedPoly }) {
    return (
        <div className='aside'>
            <Card sx={{ minWidth: 350 }}>
                <CardContent>
                    <Typography variant='h5' component="div" gutterBottom>
                        Informationen zur Umgebung
                    </Typography>
                    <p>DATI</p>
                    <p ></p>

                </CardContent>
            </Card>

        </div>
    )
}