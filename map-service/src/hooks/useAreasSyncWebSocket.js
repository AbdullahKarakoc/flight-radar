// src/hooks/useAreasSyncWebSocket.js
import { useEffect, useRef } from "react";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";

export default function useAreasSyncWebSocket(url, onAreaReceived) {
  const clientRef = useRef(null);

  useEffect(() => {
    const socket = new SockJS(url);
    const client = new Client({
      webSocketFactory: () => socket,
      reconnectDelay: 5000,
      debug: (msg) => console.log(msg),
    });

    client.onConnect = () => {
      console.log("[AREAS-SYNC-WS] Bağlandı");
      client.subscribe("/topic/areas-sync", (message) => {
        if (message.body) {
          try {
            const data = JSON.parse(message.body);
            console.log("[AREAS-SYNC-WS][GELEN]", data);
            onAreaReceived(data);
          } catch (err) {
            console.error("[AREAS-SYNC-WS] JSON parse hatası", err);
          }
        }
      });
    };

    client.activate();
    clientRef.current = client;

    return () => {
      if (clientRef.current) clientRef.current.deactivate();
    };
  }, [url, onAreaReceived]);
}
