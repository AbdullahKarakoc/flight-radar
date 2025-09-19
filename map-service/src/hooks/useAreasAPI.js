// src/hooks/useAreasAPI.js

let areasClient = null;

export const setAreasClient = (client) => {
  areasClient = client;
};

export const sendArea = (id, geometry, type = "CREATE") => {
  if (!areasClient || !areasClient.connected) {
    console.warn("[AREAS-WS] Client not connected, cannot send AREA:", { id, type });
    return;
  }

  const message = {
    type: type === "UPDATE" ? "AREA_UPDATE" : "AREA_CREATE",
    payload: { id, geometry },
  };

  areasClient.publish({
    destination: "/app/areas",
    body: JSON.stringify(message),
  });

  console.log("[AREAS-WS] Sent AREA:", message);
};

export const deleteArea = (id) => {
  if (!areasClient || !areasClient.connected) {
    console.warn("[AREAS-WS] Client not connected, cannot delete AREA:", { id });
    return;
  }

  const message = {
    type: "AREA_DELETE",
    payload: { id },
  };

  areasClient.publish({
    destination: "/app/areas",
    body: JSON.stringify(message),
  });

  console.log("[AREAS-WS] Sent DELETE:", message);
};
