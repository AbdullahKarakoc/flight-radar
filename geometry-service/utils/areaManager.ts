import * as turf from "@turf/turf";
import type { GeoJSON } from "geojson";

interface Area {
  id: string;
  geometry: GeoJSON.Polygon | GeoJSON.MultiPolygon;
}

// Tek kaynaklı alan listesi
const areas: Record<string, Area> = {};

function normalizeGeometry(geometry: any): GeoJSON.Polygon | GeoJSON.MultiPolygon | null {
  if (!geometry) return null;

  // Feature ise geometry alanını al
  const geom = geometry.type === "Feature" ? geometry.geometry : geometry;
  if (!geom || !geom.type) return null;

  if (geom.type === "Polygon" || geom.type === "MultiPolygon") return geom as GeoJSON.Polygon | GeoJSON.MultiPolygon;

  console.warn("Desteklenmeyen geometry tipi:", geom.type);
  return null;
}

export function addArea(id: string, geometry: any) {
  const normalized = normalizeGeometry(geometry);
  if (!normalized) {
    console.warn(`Alan eklenemedi (tip Polygon/MultiPolygon değil): ${id}`);
    return null;
  }
  areas[id] = { id, geometry: normalized };
  console.log(`Yeni alan eklendi: ${id} | Toplam: ${Object.keys(areas).length}`);
  return normalized;
}


export function updateArea(id: string, geometry: any) {
  addArea(id, geometry);
}

export function deleteArea(id: string) {
  delete areas[id];
  console.log(`Alan silindi: ${id} | Toplam: ${Object.keys(areas).length}`);
}

export function checkTrack(track: { id: string; latitude: number; longitude: number }) {
  const pt = turf.point([track.longitude, track.latitude]);
  const hits: string[] = [];

  Object.values(areas).forEach((area) => {
    const inside = turf.booleanPointInPolygon(pt, area.geometry as any);
    console.log(`Track ${track.id} -> Area ${area.id}: ${inside}`);
    if (inside) hits.push(area.id);
  });

  return hits;
}
