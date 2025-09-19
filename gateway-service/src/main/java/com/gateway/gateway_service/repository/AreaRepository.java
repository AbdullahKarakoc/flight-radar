package com.gateway.gateway_service.repository;

import com.gateway.gateway_service.model.Area;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface AreaRepository extends MongoRepository<Area, String> {
}
