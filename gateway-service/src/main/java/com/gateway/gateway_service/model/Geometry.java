package com.gateway.gateway_service.model;

import lombok.*;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Data
public class Geometry {
    private String type; // Örn: "Polygon"
    private List<List<List<Double>>> coordinates;
}
