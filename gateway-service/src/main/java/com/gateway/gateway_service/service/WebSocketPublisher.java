package com.gateway.gateway_service.service;

import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class WebSocketPublisher {

    private final SimpMessagingTemplate messagingTemplate;

    public void sendToMapUI(String trackJson) {
        messagingTemplate.convertAndSend("/topic/tracks", trackJson);
    }

    public void sendAlarmToMapUI(String alarmJson) {
        messagingTemplate.convertAndSend("/topic/alarms", alarmJson);
    }

    public void sendAreaToMapUI(String areaJson) {
        messagingTemplate.convertAndSend("/topic/areas-sync", areaJson);
    }
}
