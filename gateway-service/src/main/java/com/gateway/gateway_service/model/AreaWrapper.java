package com.gateway.gateway_service.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AreaWrapper {
    private String type; // "AREA_CREATE", "AREA_DELETE"
    private Area payload;
}
