package com.radar.radar_service.schedular;

import com.radar.radar_service.service.TrackService;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class TrackScheduler {

    private final TrackService trackService;

    public TrackScheduler(TrackService trackService) {
        this.trackService = trackService;
    }

    // Create a new random track every 2 seconds
    @Scheduled(fixedRate = 2000)
    public void generateTrack() {
        trackService.createTrack();
    }

    // Update all tracks every 1 seconds
    @Scheduled(fixedRate = 500)
    public void updateTracks() {
        trackService.updateTracks();
    }

    // Remove expired tracks every 10 seconds
    @Scheduled(fixedRate = 10000)
    public void cleanupTracks() {
        trackService.removeExpiredTracks();
    }

}
