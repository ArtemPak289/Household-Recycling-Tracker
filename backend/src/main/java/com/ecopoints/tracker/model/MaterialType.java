package com.ecopoints.tracker.model;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Arrays;

public enum MaterialType {
    PLASTIC("Plastic", 15, new BigDecimal("1.50")),
    GLASS("Glass", 12, new BigDecimal("0.30")),
    METAL("Metal & Cans", 20, new BigDecimal("4.00")),
    PAPER("Paper", 10, new BigDecimal("0.90")),
    CARDBOARD("Cardboard", 10, new BigDecimal("0.80")),
    ORGANIC("Organic / Compost", 8, new BigDecimal("0.50")),
    TEXTILES("Textiles", 18, new BigDecimal("3.20")),
    ELECTRONICS("E-Waste", 30, new BigDecimal("5.50"));

    private final String displayName;
    private final int pointsPerKg;
    private final BigDecimal co2SavedPerKg;

    MaterialType(String displayName, int pointsPerKg, BigDecimal co2SavedPerKg) {
        this.displayName = displayName;
        this.pointsPerKg = pointsPerKg;
        this.co2SavedPerKg = co2SavedPerKg;
    }

    public String getDisplayName() {
        return displayName;
    }

    public int getPointsPerKg() {
        return pointsPerKg;
    }

    public BigDecimal getCo2SavedPerKg() {
        return co2SavedPerKg;
    }

    public BigDecimal calculatePoints(BigDecimal weightKg) {
        if (weightKg == null || weightKg.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Weight must be greater than zero");
        }
        return weightKg.multiply(BigDecimal.valueOf(pointsPerKg))
                .setScale(2, RoundingMode.HALF_UP);
    }

    public BigDecimal calculateCo2Saved(BigDecimal weightKg) {
        if (weightKg == null || weightKg.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Weight must be greater than zero");
        }
        return weightKg.multiply(co2SavedPerKg)
                .setScale(2, RoundingMode.HALF_UP);
    }

    public static MaterialType fromString(String value) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException("Material type is required");
        }
        String normalized = value.trim().toUpperCase();
        return Arrays.stream(values())
                .filter(type -> type.name().equals(normalized) || type.displayName.equalsIgnoreCase(value.trim()))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Unknown material type: " + value));
    }
}
