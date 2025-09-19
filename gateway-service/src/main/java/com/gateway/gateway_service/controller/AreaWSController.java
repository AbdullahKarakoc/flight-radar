package com.gateway.gateway_service.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.gateway.gateway_service.model.Area;
import com.gateway.gateway_service.model.AreaWrapper;
import com.gateway.gateway_service.repository.AreaRepository;
import com.gateway.gateway_service.service.AreaKafkaPublisher;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Controller;

@Slf4j
@Controller
@RequiredArgsConstructor
public class AreaWSController {

    private final AreaKafkaPublisher areaKafkaPublisher;
    private final AreaRepository areaRepository;
    private final ObjectMapper objectMapper;

    @MessageMapping("/areas")
    public void receiveArea(@Payload String areaJson) {
        try {
            AreaWrapper wrapper = objectMapper.readValue(areaJson, AreaWrapper.class);
            String type = wrapper.getType();
            Area payload = wrapper.getPayload();

            switch (type) {
                case "AREA_CREATE":
                    areaRepository.save(payload);
                    log.info("[AREAS-DB] MongoDB'ye kaydedildi: {}", payload.getId());

                    Area created = areaRepository.findById(payload.getId()).orElse(null);
                    if (created != null) {
                        String json = objectMapper.writeValueAsString(new AreaWrapper("AREA_CREATE", created));
                        areaKafkaPublisher.publishArea(json);
                    }
                    break;

                case "AREA_UPDATE":
                    areaRepository.save(payload);
                    log.info("[AREAS-DB] MongoDB'de güncellendi: {}", payload.getId());

                    Area updated = areaRepository.findById(payload.getId()).orElse(null);
                    if (updated != null) {
                        String json = objectMapper.writeValueAsString(new AreaWrapper("AREA_UPDATE", updated));
                        areaKafkaPublisher.publishArea(json);
                    }
                    break;

                case "AREA_DELETE":
                    String deleteId = payload.getId();
                    areaRepository.deleteById(deleteId);
                    log.info("[AREAS-DB] MongoDB'den silindi: {}", deleteId);

                    // Silme işlemi sonrası sadece ID ile Kafka'ya gönderim
                    String deleteJson = objectMapper.writeValueAsString(new AreaWrapper("AREA_DELETE", new Area(deleteId, null)));
                    areaKafkaPublisher.publishArea(deleteJson);
                    break;

                default:
                    log.warn("[AREAS-ERROR] Bilinmeyen event tipi: {}", type);
            }

        } catch (Exception e) {
            log.error("[AREAS-ERROR] Veri işlenemedi: {}", e.getMessage(), e);
        }
    }
}
