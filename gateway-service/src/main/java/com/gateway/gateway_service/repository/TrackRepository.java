package com.gateway.gateway_service.repository;

import com.gateway.gateway_service.model.Track;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface TrackRepository extends MongoRepository<Track, String> {
}
