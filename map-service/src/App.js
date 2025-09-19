import 'leaflet/dist/leaflet.css';
import 'leaflet-draw/dist/leaflet.draw.css';
import React from 'react';
import MapContainerWrapper  from './components/MapContainerWrapper';
import FocusManager from './components/FocusManager'; 

function App() {
  return (
    <div className="App">
      <FocusManager>
        <MapContainerWrapper />
      </FocusManager>
    </div>
  );
}

export default App;
