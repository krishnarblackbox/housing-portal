package com.portal.market.model;

public record MarketSummary(
        int totalProperties,
        double averagePrice,
        double medianPrice,
        double minPrice,
        double maxPrice,
        double averageSquareFootage,
        double averageSchoolRating,
        int minYearBuilt,
        int maxYearBuilt
) {}
