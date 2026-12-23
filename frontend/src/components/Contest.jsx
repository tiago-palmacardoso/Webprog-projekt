import "./Contest.css";

export default function Contest() {
    return (
        <section className="contest">
            <h1>Fokusfrage</h1>
            <h2>
                Inwiefern unterscheidet sich der prozentuale Rückgang des
                Fussgängeraufkommens bei Regen im Vergleich zu klarem Wetter
                zwischen den vier Messstandorten über die Erhebungsjahre
                hinweg?
            </h2>
            <div className="contest-grid">
                <article>
                    <h3>Kontext &amp; Motivation</h3>
                    <p>
                        Diese Analyse vergleicht die Auswirkungen von Regen auf
                        die durchschnittliche stündliche Passantenfrequenz in
                        den vier Abschnitten der Zürcher Innenstadt
                        (Bahnhofstrasse Nord, Mitte, Süd und Lintheschergasse).
                        Ziel ist es, herauszufinden, welche Bereiche
                        widerstandsfähiger gegenüber schlechtem Wetter sind
                        (beispielsweise dank der Präsenz von Geschäften, Büros
                        oder wichtigen Durchgangswegen) und welche hingegen bei
                        Regen den stärksten Rückgang verzeichnen. Diese
                        Informationen sind sowohl für den lokalen Handel als
                        auch für die Stadtplanung und die Attraktivität des
                        öffentlichen Raums nützlich.
                    </p>
                </article>
            </div>
        </section>
    );
}