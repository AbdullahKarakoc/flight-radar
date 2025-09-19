package com.gateway.gateway_service.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class KafkaAlarmListener {

    private final WebSocketPublisher webSocketPublisher;

    @KafkaListener(topics = "NEW_ALARM", groupId = "gateway-alarms-group")
    public void listenNewAlarm(String message) {
        log.info("[KAFKA][NEW_ALARM] {}", message);

        // Mesajı WebSocket ile map servisine gönder
        webSocketPublisher.sendAlarmToMapUI(message);
    }
}
