package com.gateway.gateway_service.service;

import lombok.RequiredArgsConstructor;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AreaKafkaPublisher {

    private final KafkaTemplate<String, String> kafkaTemplate;

    public void publishArea(String areaJson) {
        kafkaTemplate.send("AREAS_EVENTS", areaJson);
        System.out.println("[AREAS-KAFKA] Published to AREAS_EVENTS: " + areaJson);
    }

}
