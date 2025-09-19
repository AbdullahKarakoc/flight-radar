package com.gateway.gateway_service.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class GeometryWrapper {
    private String type; // "Feature"
    private Map<String, Object> properties; // boş olabilir
    private Geometry geometry;
}

