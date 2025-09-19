import { useEffect, useRef } from "react";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";
import { setAreasClient } from "./useAreasAPI"; // doğrudan burada çağır

const useAreasWebSocket = (url, onMessage) => {
  const clientRef = useRef(null);

  useEffect(() => {
    const socket = new SockJS(url);
    const client = new Client({
      webSocketFactory: () => socket,
      reconnectDelay: 5000,
      debug: (str) => console.log(str),
    });

    client.onConnect = () => {
      console.log("[AREAS-WS] Connected");
      client.subscribe("/topic/areas", (msg) => {
        if (msg.body) onMessage(msg.body);
      });

      // Bağlantı gerçekten kurulduğunda client'i dışarıya ver
      setAreasClient(client);
    };

    client.onStompError = (frame) => {
      console.error("[AREAS-WS] Broker error:", frame.headers["message"]);
      console.error("Details:", frame.body);
    };

    clientRef.current = client;
    client.activate();

    return () => {
      client.deactivate();
    };
  }, [url, onMessage]);

  return clientRef.current;
};

export default useAreasWebSocket;
