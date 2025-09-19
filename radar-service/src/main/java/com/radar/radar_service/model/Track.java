package com.radar.radar_service.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Document(collection = "tracks") // MongoDB collection name
public class Track {

    @Id
    private String id;
    private double latitude;
    private double longitude;
    private double altitude;
    private double speed;
    private double direction;
    private String environment;
    private LocalDateTime lastUpdated;
    private String friendOrFoe;
    private String country;
    private String callsign;

    // Creates a random track within Turkey and nearby regions
    public static Track generateRandom() {
        return Track.builder()
                .id(UUID.randomUUID().toString())
                .latitude(randomBetween(34.0, 44.0))
                .longitude(randomBetween(24.0, 46.0))
                .altitude(randomBetween(0, 12000))
                .speed(randomBetween(3000, 3500))
                .direction(randomBetween(0, 360))
                .environment(randomEnvironment())
                .lastUpdated(LocalDateTime.now())
                .friendOrFoe("unknown")
                .build();
    }

    // Returns a random double in the given range
    private static double randomBetween(double min, double max) {
        return min + Math.random() * (max - min);
    }

    // Returns a random environment string
    private static String randomEnvironment() {
        String[] envs = {"air", "ground", "sea surface", "subsurface", "space"};
        return envs[(int)(Math.random() * envs.length)];
    }
}
