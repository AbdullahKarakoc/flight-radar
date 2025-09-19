// FocusManager.js
import React, { createContext, useRef, useCallback } from 'react';

export const FocusContext = createContext();

export default function FocusManager({ children }) {
  const trackLayerMapRef = useRef(new Map());

  const focusOnTrack = useCallback((trackId) => {
    const layer = trackLayerMapRef.current.get(trackId);
    if (layer && layer.getLatLng) {
      layer._map?.setView(layer.getLatLng(), 9);
      layer.openPopup();
    } else if (layer && layer.getBounds) {
      layer._map?.fitBounds(layer.getBounds(), { maxZoom: 9 });
      layer.openPopup();
    } else {
      console.warn(`[FOCUS] Layer bulunamadı: ${trackId}`);
    }
  }, []);

  return (
    <FocusContext.Provider value={{ trackLayerMapRef, focusOnTrack }}>
      {children}
    </FocusContext.Provider>
  );
}
