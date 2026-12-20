import './App.css';
import Footer from './components/Footer';
import Header from './components/Header';
import Home from './components/Home';
import Contest from './components/Contest';
import ZurichMap from './components/ZurichMap';
import Charts from './components/Charts';
import Sidebar from './components/Sidebar';
import { useState } from 'react';


export default function App() {
  //Map
  const [selectedPoly, setSelectedPoly] = useState({})



  return (
    <div className='app'>
      <Header />
      <Home />


      <div className='sections'>
        <Contest />
        <div className='map-section'>
          <Sidebar selectedPoly={selectedPoly} />
          <ZurichMap setSelectedPoly={setSelectedPoly} selectedPoly={selectedPoly} />
        </div>

        <Charts />

      </div >
      <Footer />
    </div>
  );
}