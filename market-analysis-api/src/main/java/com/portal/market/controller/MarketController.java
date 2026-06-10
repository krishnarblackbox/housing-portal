package com.portal.market.controller;

import com.portal.market.model.*;
import com.portal.market.service.MarketAnalysisService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.beans.factory.annotation.Value;

import java.util.*;

@RestController
@RequestMapping("/api/market")
public class MarketController {

    private final MarketAnalysisService service;
    private final WebClient webClient;

    public MarketController(MarketAnalysisService service,
                            @Value("${ml.api.url}") String mlApiUrl) {
        this.service = service;
        this.webClient = WebClient.builder().baseUrl(mlApiUrl).build();
    }

    @GetMapping("/summary")
    public ResponseEntity<MarketSummary> summary() {
        return ResponseEntity.ok(service.getSummary());
    }

    @GetMapping("/distribution")
    public ResponseEntity<List<PriceBucket>> distribution() {
        return ResponseEntity.ok(service.getPriceDistribution());
    }

    @GetMapping("/trends")
    public ResponseEntity<List<TrendPoint>> trends() {
        return ResponseEntity.ok(service.getPriceTrends());
    }

    @GetMapping("/correlations")
    public ResponseEntity<List<CorrelationEntry>> correlations() {
        return ResponseEntity.ok(service.getCorrelations());
    }

    @GetMapping("/properties")
    public ResponseEntity<List<PropertyRecord>> properties(
            @RequestParam(required = false) Integer bedrooms,
            @RequestParam(required = false) Integer minYear,
            @RequestParam(required = false) Integer maxYear,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice) {
        return ResponseEntity.ok(service.getFiltered(bedrooms, minYear, maxYear, minPrice, maxPrice));
    }

    @PostMapping("/whatif")
    public ResponseEntity<Map<String, Object>> whatIf(@RequestBody WhatIfRequest req) {
        // Build ML API payload
        Map<String, Object> house = new LinkedHashMap<>();
        house.put("square_footage", req.squareFootage());
        house.put("bedrooms", req.bedrooms());
        house.put("bathrooms", req.bathrooms());
        house.put("year_built", req.yearBuilt());
        house.put("lot_size", req.lotSize());
        house.put("distance_to_city_center", req.distanceToCityCenter());
        house.put("school_rating", req.schoolRating());

        Map<String, Object> payload = Map.of("houses", List.of(house));

        try {
            Map<?, ?> mlResponse = webClient.post()
                    .uri("/predict")
                    .bodyValue(payload)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .block();

            List<?> predictions = (List<?>) mlResponse.get("predictions");
            Map<?, ?> first = (Map<?, ?>) predictions.get(0);
            double predictedPrice = ((Number) first.get("predicted_price")).doubleValue();

            MarketSummary summary = service.getSummary();
            Map<String, Object> result = new LinkedHashMap<>();
            result.put("predicted_price", predictedPrice);
            result.put("market_average", summary.averagePrice());
            result.put("market_median", summary.medianPrice());
            result.put("vs_average_pct", Math.round(((predictedPrice - summary.averagePrice()) / summary.averagePrice()) * 10000.0) / 100.0);
            result.put("input", req);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.status(502).body(Map.of("error", "ML API unavailable: " + e.getMessage()));
        }
    }

    @GetMapping("/export/csv")
    public ResponseEntity<String> exportCsv(
            @RequestParam(required = false) Integer bedrooms,
            @RequestParam(required = false) Integer minYear,
            @RequestParam(required = false) Integer maxYear,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice) {

        List<PropertyRecord> data = service.getFiltered(bedrooms, minYear, maxYear, minPrice, maxPrice);
        StringBuilder sb = new StringBuilder();
        sb.append("id,square_footage,bedrooms,bathrooms,year_built,lot_size,distance_to_city_center,school_rating,price\n");
        for (PropertyRecord r : data) {
            sb.append(String.format("%d,%.1f,%d,%.1f,%d,%.1f,%.1f,%.1f,%.2f%n",
                    r.id(), r.squareFootage(), r.bedrooms(), r.bathrooms(),
                    r.yearBuilt(), r.lotSize(), r.distanceToCityCenter(),
                    r.schoolRating(), r.price()));
        }
        return ResponseEntity.ok()
                .header("Content-Type", "text/csv")
                .header("Content-Disposition", "attachment; filename=properties.csv")
                .body(sb.toString());
    }
}
