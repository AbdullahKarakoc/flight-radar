import { useEffect, useRef } from 'react';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';

const useWebSocket = (url, onMessage) => {
  const stompClient = useRef(null);

  useEffect(() => {
    const socket = new SockJS(url);
    stompClient.current = new Client({
      webSocketFactory: () => socket,
      reconnectDelay: 5000,
      debug: (str) => {
        console.log(str);
      },
    });

    stompClient.current.onConnect = () => {
      console.log('STOMP connected');
      stompClient.current.subscribe('/topic/tracks', (message) => {
        if (message.body) {
          onMessage(message.body);
        }
      });
    };

    stompClient.current.onStompError = (frame) => {
      console.error('Broker reported error: ' + frame.headers['message']);
      console.error('Additional details: ' + frame.body);
    };

    stompClient.current.activate();

    return () => {
      if (stompClient.current) {
        stompClient.current.deactivate();
      }
    };
  }, [url, onMessage]);

  return stompClient.current;
};

export default useWebSocket;
