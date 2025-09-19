import { useEffect, useRef } from 'react';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';

const useAlarmsWebSocket = (url, onMessage) => {
  const stompClient = useRef(null);

  useEffect(() => {
    const socket = new SockJS(url);
    stompClient.current = new Client({
      webSocketFactory: () => socket,
      reconnectDelay: 5000,
      debug: (str) => console.log(str),
    });

    stompClient.current.onConnect = () => {
      console.log('[ALARMS-WS] STOMP connected');
      stompClient.current.subscribe('/topic/alarms', (message) => {
        if (message.body) {
          onMessage(message.body);
        }
      });
    };

    stompClient.current.onStompError = (frame) => {
      console.error('[ALARMS-WS] Broker error:', frame.headers['message']);
      console.error('Details:', frame.body);
    };

    stompClient.current.activate();

    return () => {
      stompClient.current?.deactivate();
    };
  }, [url, onMessage]);

  return stompClient.current;
};

export default useAlarmsWebSocket;
