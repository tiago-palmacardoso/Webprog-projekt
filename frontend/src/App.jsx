import { useState } from "react";
import Header from "./components/Header";
import Home from "./components/Home";
import Contest from "./components/Contest";
import Sidebar from "./components/Sidebar";
import ZurichMap from "./components/ZurichMap";
import Charts from "./components/Charts";
import Footer from "./components/Footer";
import "./App.css";

export default function App() {
  // Solo una lista di nomi, es: ["Bahnhofstrasse (Nord)"]
  const [selectedZones, setSelectedZones] = useState([]);
  const [year, setYear] = useState("all");
  const [month, setMonth] = useState("all");

  function toggleZone(zoneName) {
    setSelectedZones((prev) =>
      prev.includes(zoneName)
        ? prev.filter((name) => name !== zoneName)
        : [...prev, zoneName]
    );
  }

  function resetFilters() {
    setSelectedZones([]);
    setYear("all");
    setMonth("all");
  }

  return (
    <div className="app">
      <Header />
      <Home />

      <div className="sections">
        <Contest />
        <div className="map-section">
          <Sidebar
            selectedZones={selectedZones}
            year={year}
            setYear={setYear}
            month={month}
            setMonth={setMonth}
            onReset={resetFilters}
          />
          <ZurichMap
            selectedZones={selectedZones}
            onToggleZone={toggleZone}
          />
        </div>
        <Charts
          selectedZones={selectedZones}
          year={year}
          month={month}
          onToggleZone={toggleZone}
          onReset={resetFilters}
        />
      </div>

      <Footer />
    </div>
  );
}