package com.gateway.gateway_service.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.gateway.gateway_service.model.Area;
import com.gateway.gateway_service.model.AreaWrapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.messaging.SessionConnectedEvent;

import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class AreaSnapshotPublisher {

    private final MongoTemplate mongoTemplate;
    private final ObjectMapper objectMapper;
    private final WebSocketPublisher webSocketPublisher;

    @EventListener
    public void handleWebSocketConnect(SessionConnectedEvent event) {
        StompHeaderAccessor sha = StompHeaderAccessor.wrap(event.getMessage());
        log.info("[AREA-SNAPSHOT] Yeni client bağlandı: {}", sha.getSessionId());

        try {
            List<Area> allAreas = mongoTemplate.findAll(Area.class, "areas");
            for (Area area : allAreas) {
                AreaWrapper wrapper = new AreaWrapper("AREA_SYNC", area);
                String json = objectMapper.writeValueAsString(wrapper);
                webSocketPublisher.sendAreaToMapUI(json);
            }
            log.info("[AREA-SNAPSHOT] {} adet alan gönderildi", allAreas.size());
        } catch (Exception e) {
            log.error("[AREA-SNAPSHOT-ERROR] Snapshot gönderilemedi", e);
        }
    }
}
