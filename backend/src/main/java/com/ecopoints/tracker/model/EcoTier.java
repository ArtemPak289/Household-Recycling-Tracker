package com.ecopoints.tracker.model;

import java.math.BigDecimal;
import java.math.RoundingMode;

public enum EcoTier {
    SEEDLING("Seedling", BigDecimal.ZERO, new BigDecimal("200")),
    SPROUT("Green Sprout", new BigDecimal("200"), new BigDecimal("500")),
    GUARDIAN("Eco Guardian", new BigDecimal("500"), new BigDecimal("1000")),
    CHAMPION("Planet Champion", new BigDecimal("1000"), null);

    private final String label;
    private final BigDecimal minPoints;
    private final BigDecimal nextTierPoints;

    EcoTier(String label, BigDecimal minPoints, BigDecimal nextTierPoints) {
        this.label = label;
        this.minPoints = minPoints;
        this.nextTierPoints = nextTierPoints;
    }

    public String getLabel() {
        return label;
    }

    public BigDecimal getMinPoints() {
        return minPoints;
    }

    public BigDecimal getNextTierPoints() {
        return nextTierPoints;
    }

    public static EcoTier fromPoints(BigDecimal totalPointsEarned) {
        BigDecimal pts = totalPointsEarned == null ? BigDecimal.ZERO : totalPointsEarned;
        if (pts.compareTo(CHAMPION.minPoints) >= 0) {
            return CHAMPION;
        }
        if (pts.compareTo(GUARDIAN.minPoints) >= 0) {
            return GUARDIAN;
        }
        if (pts.compareTo(SPROUT.minPoints) >= 0) {
            return SPROUT;
        }
        return SEEDLING;
    }

    public BigDecimal progressPercent(BigDecimal totalPointsEarned) {
        if (nextTierPoints == null) {
            return new BigDecimal("100.00");
        }
        BigDecimal pts = totalPointsEarned == null ? BigDecimal.ZERO : totalPointsEarned;
        BigDecimal span = nextTierPoints.subtract(minPoints);
        BigDecimal earnedInTier = pts.subtract(minPoints).max(BigDecimal.ZERO);
        BigDecimal pct = earnedInTier.multiply(new BigDecimal("100"))
                .divide(span, 2, RoundingMode.HALF_UP);
        return pct.min(new BigDecimal("100.00"));
    }

    public BigDecimal pointsToNextTier(BigDecimal totalPointsEarned) {
        if (nextTierPoints == null) {
            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }
        BigDecimal pts = totalPointsEarned == null ? BigDecimal.ZERO : totalPointsEarned;
        return nextTierPoints.subtract(pts).max(BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP);
    }
}
