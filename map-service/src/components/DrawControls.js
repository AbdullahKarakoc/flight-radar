import React, { useRef, useEffect, useCallback } from "react";
import { FeatureGroup } from "react-leaflet";
import { EditControl } from "react-leaflet-draw";
import "leaflet-draw/dist/leaflet.draw.css";
import L from "leaflet";
import useAreasWebSocket from "../hooks/useAreasWebSocket";
import useAreasSyncWebSocket from "../hooks/useAreasSyncWebSocket";
import { sendArea, deleteArea } from "../hooks/useAreasAPI";

export default function DrawControls({ onAreaDeletedRef, onAreaUpdatedRef  }) {
  const featureGroupRef = useRef();

  const wsClient = useAreasWebSocket("http://localhost:8082/ws", (msg) => {
    console.log("[AREAS-WS][GATEWAY'DEN GELEN]", msg);
  });

  useEffect(() => {
    if (wsClient && wsClient.connected) {
      console.log("[AREAS-WS] WebSocket client bağlı");
    }
  }, [wsClient]);

  // areas-sync'ten gelen veriyi map'e uygula
const drawAreaOnMap = useCallback((areaData) => {
  if (!areaData) return;

  // Payload içinden gerçek veriyi çek
  const payload = areaData.payload || areaData;

  const { id, operation } = payload;

  // DELETE event ise
  if (operation === "DELETE") {
    featureGroupRef.current?.eachLayer((layer) => {
      if (layer.options?.customId === id) {
        featureGroupRef.current.removeLayer(layer);
        console.log(`[AREAS-SYNC] Haritadan silindi: ${id}`);
      }
    });
    return;
  }

  // Feature tipinde mi yoksa geometry mi?
  let geoJsonData;
  if (payload.geometry?.type === "Feature") {
    geoJsonData = payload.geometry; // direkt Feature objesi
  } else if (payload.geometry?.type && payload.coordinates) {
    geoJsonData = {
      type: "Feature",
      properties: payload.properties || {},
      geometry: payload.geometry
    };
  } else {
    console.warn("[AREAS-SYNC] Geçersiz geometry formatı:", payload.geometry);
    return;
  }

  // Eski layer varsa kaldır
  featureGroupRef.current?.eachLayer((layer) => {
    if (layer.options?.customId === id) {
      featureGroupRef.current.removeLayer(layer);
    }
  });

  // Yeni layer ekle
  const geoJsonLayer = L.geoJSON(geoJsonData);
  geoJsonLayer.eachLayer((layer) => {
    layer.options.customId = id;
    if (geoJsonData.properties) {
      layer.bindPopup(`<p>${JSON.stringify(layer.feature, null, 2)}</p>`);
    }
    featureGroupRef.current?.addLayer(layer);
  });

  console.log(`[AREAS-SYNC] Haritaya çizildi: ${id}`);
}, []);


  // Gateway → Map sync listener
  useAreasSyncWebSocket("http://localhost:8082/ws", drawAreaOnMap);

  const _onCreate = (e) => {
    const layer = e.layer;
    const geojson = layer.toGeoJSON();

        // Sadece ID atanmış layer'ları say
    const existingLayers = featureGroupRef.current?.getLayers() || [];
    const existingCount = existingLayers.filter(l => l.options?.customId).length;
    const id = `Area-${existingCount}`;

    layer.options.customId = id;
    layer.bindPopup(`<p>${JSON.stringify(geojson, null, 2)}</p>`);
    featureGroupRef.current?.addLayer(layer);

    console.log("[AREAS-WS][CREATE] Yeni alan oluşturuldu:", { id, geometry: geojson });
    sendArea(id, geojson, "CREATE");
  };

  const _onEditPath = (e) => {
    e.layers.eachLayer((layer) => {
      const geojson = layer.toGeoJSON();
      const id = layer.options?.customId || `area-${Date.now()}`;
      layer.options.customId = id;

      layer.getPopup()?.setContent(`<p>${JSON.stringify(geojson, null, 2)}</p>`)
        || layer.bindPopup(`<p>${JSON.stringify(geojson, null, 2)}</p>`);

      console.log("[AREAS-WS][UPDATE] Alan düzenlendi:", { id, geometry: geojson });
      sendArea(id, geojson, "UPDATE");
      onAreaUpdatedRef?.current?.(id);
    });
  };

  const _onDeleted = (e) => {
    e.layers.eachLayer((layer) => {
      const id = layer.options?.customId;
      if (id) {
        console.log("[AREAS-WS][DELETE] Alan silindi:", { id });
        deleteArea(id);
        // alarm listesinden temizle
        onAreaDeletedRef?.current?.(id);
      } else {
        console.warn("[AREAS-WS][DELETE] Silinen alanda ID bulunamadı");
      }
    });
  };

  return (
    <FeatureGroup ref={featureGroupRef}>
      <EditControl
        position="topleft"
        onEdited={_onEditPath}
        onCreated={_onCreate}
        onDeleted={_onDeleted}
        draw={{
          rectangle: true,
          polygon: true,
          polyline: true,
          circle: true,
          marker: true,
        }}
      />
    </FeatureGroup>
  );
}
