package com.gateway.gateway_service.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.gateway.gateway_service.model.Track;
import com.gateway.gateway_service.repository.TrackRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
@RequiredArgsConstructor
public class KafkaTrackListener {

    private final TrackRepository trackRepository;
    private final ObjectMapper objectMapper;
    private final WebSocketPublisher webSocketPublisher;

    @KafkaListener(topics = {"NEW_TRACK", "RADAR_UPDATED_TRACK", "IFF_UPDATED_TRACK"}, groupId = "gateway-group")
    public void handleTrackEvent(String trackId) {
        Optional<Track> trackOpt = trackRepository.findById(trackId);
        trackOpt.ifPresent(track -> {
            String json = convertToJson(track);
            webSocketPublisher.sendToMapUI(json);
        });
    }

    private String convertToJson(Track track) {
        try {
            return objectMapper.writeValueAsString(track);
        } catch (JsonProcessingException e) {
            throw new RuntimeException("Track could not be converted to JSON: " + track.getId(), e);
        }
    }
}
