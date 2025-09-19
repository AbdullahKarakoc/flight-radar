package com.iff.iff_service.service;

import com.iff.iff_service.model.Track;
import com.iff.iff_service.repository.TrackRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
@RequiredArgsConstructor
public class IffService {

    private final TrackRepository trackRepository;
    private final KafkaTemplate<String, String> kafkaTemplate;

    private static final String UPDATE_TOPIC = "IFF_UPDATED_TRACK";
    private final Random random = new Random();

    // Radar updated track ID'lerini tutacak liste
    private final List<String> radarUpdatedTrackIds = new CopyOnWriteArrayList<>();

    // NEW_TRACK geldiğinde sadece bir kere güncelle
    @KafkaListener(topics = "NEW_TRACK", groupId = "iff-group-new")
    public void handleNewTrack(String trackId) {
        updateTrackIFF(trackId);
        System.out.println("IFF updated for NEW track: " + trackId);
    }

    // RADAR_UPDATED_TRACK geldiğinde listeye ekle
    @KafkaListener(topics = "RADAR_UPDATED_TRACK", groupId = "iff-group-radar")
    public void handleRadarUpdatedTrack(String trackId) {
        radarUpdatedTrackIds.add(trackId);
    }

    // 15 saniyede bir RADAR_UPDATED_TRACK listesinden rastgele bazılarını güncelle
    @Scheduled(fixedRate = 15000)
    public void scheduledRandomUpdateTracks() {
        if (radarUpdatedTrackIds.isEmpty()) return;

        // Listeden rastgele %30'unu seçelim
        List<String> selectedIds = radarUpdatedTrackIds.stream()
                .filter(id -> random.nextDouble() < 0.3)
                .toList();

        for (String trackId : selectedIds) {
            updateTrackIFF(trackId);
        }

        // Listeyi temizle
        radarUpdatedTrackIds.clear();

        System.out.println("Scheduled IFF update for " + selectedIds.size() + " radar-updated tracks.");
    }

    // IFF verilerini güncelle
    private void updateTrackIFF(String trackId) {
        Optional<Track> optionalTrack = trackRepository.findById(trackId);
        if (optionalTrack.isPresent()) {
            Track track = optionalTrack.get();
            track.setFriendOrFoe(randomIdentification());
            track.setCountry(randomCountry());
            track.setCallsign(generateCallsign(track));
            trackRepository.save(track);
            kafkaTemplate.send(UPDATE_TOPIC, track.getId());
        }
    }

    private String randomIdentification() {
        String[] types = {"friendly", "hostile", "neutral", "unknown"};
        return types[random.nextInt(types.length)];
    }

    private String randomCountry() {
        String[] countries = {"Turkey", "USA", "Russia", "Germany", "China", "France"};
        return countries[random.nextInt(countries.length)];
    }

    private String generateCallsign(Track track) {
        return track.getCountry().substring(0, 2).toUpperCase() + "-" + track.getId().substring(0, 4);
    }
}
