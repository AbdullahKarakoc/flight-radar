package com.gateway.gateway_service.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Document(collection = "tracks")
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
}
