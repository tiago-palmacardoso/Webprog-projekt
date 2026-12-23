import "./Home.css";

export default function Home() {
    return (
        <div className="hero-container">
            <video autoPlay loop muted playsInline className="background-video">
                <source src="/Zurich_bahnhof_video.mp4" type="video/mp4" />
            </video>
            <div className="overlay" />

            <div className="content">
                <h1>Passantenfrequenzen Zürich</h1>
                <h2>
                    Interaktive Analyse und Exploration der Fussgängerströme an
                    der Bahnhofstrasse
                </h2>
                <a href="#contest" className="scroll-button">
                    WEITER ↓
                </a>
            </div>

            <a
                className="credits-video"
                href="https://www.pexels.com/it-it/video/persone-stazione-dei-treni-interni-passeggeri-15118044/"
                target="_blank"
                rel="noopener noreferrer"
            >
                ©Pexels - The4KTravelChannel Travel
            </a>
        </div>
    );
}