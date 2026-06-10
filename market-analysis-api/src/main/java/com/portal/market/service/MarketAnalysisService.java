package com.portal.market.service;

import com.portal.market.model.*;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class MarketAnalysisService {

    private final DataLoaderService dataLoader;

    public MarketAnalysisService(DataLoaderService dataLoader) {
        this.dataLoader = dataLoader;
    }

    @Cacheable("summary")
    public MarketSummary getSummary() {
        List<PropertyRecord> all = dataLoader.getAll();
        List<Double> prices = all.stream().map(PropertyRecord::price).sorted().toList();
        double avg = prices.stream().mapToDouble(Double::doubleValue).average().orElse(0);
        double median = prices.size() % 2 == 0
                ? (prices.get(prices.size() / 2 - 1) + prices.get(prices.size() / 2)) / 2.0
                : prices.get(prices.size() / 2);
        double avgSqft = all.stream().mapToDouble(PropertyRecord::squareFootage).average().orElse(0);
        double avgRating = all.stream().mapToDouble(PropertyRecord::schoolRating).average().orElse(0);
        return new MarketSummary(
                all.size(),
                Math.round(avg * 100.0) / 100.0,
                Math.round(median * 100.0) / 100.0,
                prices.getFirst(),
                prices.getLast(),
                Math.round(avgSqft * 100.0) / 100.0,
                Math.round(avgRating * 100.0) / 100.0,
                all.stream().mapToInt(PropertyRecord::yearBuilt).min().orElse(0),
                all.stream().mapToInt(PropertyRecord::yearBuilt).max().orElse(0)
        );
    }

    @Cacheable("distribution")
    public List<PriceBucket> getPriceDistribution() {
        List<PropertyRecord> all = dataLoader.getAll();
        double min = all.stream().mapToDouble(PropertyRecord::price).min().orElse(0);
        double max = all.stream().mapToDouble(PropertyRecord::price).max().orElse(1);
        int buckets = 8;
        double step = (max - min) / buckets;
        List<PriceBucket> result = new ArrayList<>();
        for (int i = 0; i < buckets; i++) {
            double lo = min + i * step;
            double hi = lo + step;
            final int idx = i;
            long count = all.stream()
                    .filter(p -> p.price() >= lo && (idx == buckets - 1 ? p.price() <= hi : p.price() < hi))
                    .count();
            String label = String.format("$%,.0f–$%,.0f", lo, hi);
            result.add(new PriceBucket(label, lo, hi, (int) count));
        }
        return result;
    }

    @Cacheable("trends")
    public List<TrendPoint> getPriceTrends() {
        List<PropertyRecord> all = dataLoader.getAll();
        Map<Integer, List<Double>> byYear = all.stream()
                .collect(Collectors.groupingBy(
                        PropertyRecord::yearBuilt,
                        Collectors.mapping(PropertyRecord::price, Collectors.toList())
                ));
        return byYear.entrySet().stream()
                .sorted(Map.Entry.comparingByKey())
                .map(e -> {
                    double avg = e.getValue().stream().mapToDouble(Double::doubleValue).average().orElse(0);
                    return new TrendPoint(String.valueOf(e.getKey()), Math.round(avg * 100.0) / 100.0, e.getValue().size());
                })
                .toList();
    }

    @Cacheable("correlations")
    public List<CorrelationEntry> getCorrelations() {
        List<PropertyRecord> all = dataLoader.getAll();
        List<Double> prices = all.stream().map(PropertyRecord::price).toList();
        Map<String, List<Double>> features = new LinkedHashMap<>();
        features.put("square_footage", all.stream().map(PropertyRecord::squareFootage).toList());
        features.put("bedrooms", all.stream().map(r -> (double) r.bedrooms()).toList());
        features.put("bathrooms", all.stream().map(PropertyRecord::bathrooms).toList());
        features.put("year_built", all.stream().map(r -> (double) r.yearBuilt()).toList());
        features.put("lot_size", all.stream().map(PropertyRecord::lotSize).toList());
        features.put("distance_to_city_center", all.stream().map(PropertyRecord::distanceToCityCenter).toList());
        features.put("school_rating", all.stream().map(PropertyRecord::schoolRating).toList());

        return features.entrySet().stream()
                .map(e -> new CorrelationEntry(e.getKey(), pearson(e.getValue(), prices)))
                .toList();
    }

    public List<PropertyRecord> getFiltered(Integer bedrooms, Integer minYear, Integer maxYear,
                                             Double minPrice, Double maxPrice) {
        return dataLoader.getAll().stream()
                .filter(p -> bedrooms == null || p.bedrooms() == bedrooms)
                .filter(p -> minYear == null || p.yearBuilt() >= minYear)
                .filter(p -> maxYear == null || p.yearBuilt() <= maxYear)
                .filter(p -> minPrice == null || p.price() >= minPrice)
                .filter(p -> maxPrice == null || p.price() <= maxPrice)
                .toList();
    }

    private double pearson(List<Double> x, List<Double> y) {
        int n = x.size();
        double mx = x.stream().mapToDouble(Double::doubleValue).average().orElse(0);
        double my = y.stream().mapToDouble(Double::doubleValue).average().orElse(0);
        double num = 0, dx = 0, dy = 0;
        for (int i = 0; i < n; i++) {
            double xi = x.get(i) - mx, yi = y.get(i) - my;
            num += xi * yi;
            dx += xi * xi;
            dy += yi * yi;
        }
        double denom = Math.sqrt(dx * dy);
        return denom == 0 ? 0 : Math.round((num / denom) * 10000.0) / 10000.0;
    }
}
