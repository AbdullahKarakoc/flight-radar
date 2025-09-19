package com.radar.radar_service.service;

import com.radar.radar_service.model.Track;
import com.radar.radar_service.repository.TrackRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.kafka.core.KafkaTemplate;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TrackService {

    private final TrackRepository trackRepository;
    private final KafkaTemplate<String, String> kafkaTemplate;

    private static final String TOPIC = "NEW_TRACK";
    private static final String TOPIC2 = "RADAR_UPDATED_TRACK";
    private static final long EXPIRATION_SECONDS = 30;

    // Creates and saves a new random track
    public Track createTrack() {
        long count = trackRepository.count();
        if (count >= 50) {
            System.out.println("Maximum number of tracks (50) reached. New track not created.");
            return null;
        }

        Track track = Track.generateRandom();
        trackRepository.save(track);
        kafkaTemplate.send(TOPIC, track.getId());
        return track;
    }

    // Returns all current tracks
    public List<Track> getAllTracks() {
        return trackRepository.findAll();
    }

    // Updates all tracks' position and timestamp
    public void updateTracks() {
        List<Track> tracks = trackRepository.findAll();
        for (Track track : tracks) {
            moveTrack(track);
            track.setLastUpdated(LocalDateTime.now());
            kafkaTemplate.send(TOPIC2, track.getId());
        }
        trackRepository.saveAll(tracks);
    }


    public void removeExpiredTracks() {
        List<Track> tracks = trackRepository.findAll();
        LocalDateTime now = LocalDateTime.now();

        // Filter expired tracks
        List<Track> expiredTracks = tracks.stream()
                .filter(track -> Duration.between(track.getLastUpdated(), now).getSeconds() > EXPIRATION_SECONDS)
                .toList();

        // If there is at least one track that has expired, randomly select one and delete it
        if (!expiredTracks.isEmpty()) {
            Track toDelete = expiredTracks.get((int) (Math.random() * expiredTracks.size()));
            trackRepository.deleteById(toDelete.getId());
            System.out.println("Deleted track: " + toDelete.getId());
        }
    }

    private void moveTrack(Track track) {
        double distance = track.getSpeed() / 3600.0; // km per second
        double angle = Math.toRadians(track.getDirection());

        double deltaLat = distance * Math.cos(angle) / 111.0;
        double deltaLon = distance * Math.sin(angle) / (111.0 * Math.cos(Math.toRadians(track.getLatitude())));

        double newLat = track.getLatitude() + deltaLat;
        double newLon = track.getLongitude() + deltaLon;

        // Türkiye sınırları (yaklaşık)
        double minLat = 34.0;
        double maxLat = 44.0;
        double minLon = 24.0;
        double maxLon = 46.0;

        // Enlem sınır kontrolü
        if (newLat > maxLat || newLat < minLat) {
            track.setDirection((track.getDirection() + 180) % 360);
            angle = Math.toRadians(track.getDirection());
            deltaLat = distance * Math.cos(angle) / 111.0;
            newLat = track.getLatitude() + deltaLat;
        }

        // Boylam sınır kontrolü
        if (newLon > maxLon || newLon < minLon) {
            track.setDirection((track.getDirection() + 180) % 360);
            angle = Math.toRadians(track.getDirection());
            deltaLon = distance * Math.sin(angle) / (111.0 * Math.cos(Math.toRadians(track.getLatitude())));
            newLon = track.getLongitude() + deltaLon;
        }

        track.setLatitude(newLat);
        track.setLongitude(newLon);
    }

}
