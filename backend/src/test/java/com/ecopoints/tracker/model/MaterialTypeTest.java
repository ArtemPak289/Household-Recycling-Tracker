package com.ecopoints.tracker.model;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

class MaterialTypeTest {

    @Test
    void calculatesEcoPointsAndCo2SavingsAccurately() {
        assertEquals(new BigDecimal("37.50"), MaterialType.PLASTIC.calculatePoints(new BigDecimal("2.5")));
        assertEquals(new BigDecimal("3.75"), MaterialType.PLASTIC.calculateCo2Saved(new BigDecimal("2.5")));

        assertEquals(new BigDecimal("45.00"), MaterialType.ELECTRONICS.calculatePoints(new BigDecimal("1.5")));
        assertEquals(new BigDecimal("8.25"), MaterialType.ELECTRONICS.calculateCo2Saved(new BigDecimal("1.5")));
    }

    @Test
    void rejectsNonPositiveWeights() {
        assertThrows(IllegalArgumentException.class, () -> MaterialType.GLASS.calculatePoints(BigDecimal.ZERO));
        assertThrows(IllegalArgumentException.class, () -> MaterialType.METAL.calculateCo2Saved(new BigDecimal("-1.0")));
        assertThrows(IllegalArgumentException.class, () -> MaterialType.PAPER.calculatePoints(null));
    }

    @Test
    void resolvesMaterialFromEnumNameOrDisplayNameCaseInsensitively() {
        assertEquals(MaterialType.PLASTIC, MaterialType.fromString("plastic"));
        assertEquals(MaterialType.ELECTRONICS, MaterialType.fromString("E-Waste"));
        assertEquals(MaterialType.METAL, MaterialType.fromString("  metal & cans  "));
        assertThrows(IllegalArgumentException.class, () -> MaterialType.fromString("unknown-item"));
        assertThrows(IllegalArgumentException.class, () -> MaterialType.fromString("  "));
    }

    @Test
    void resolvesEcoTierBoundariesAndProgress() {
        assertEquals(EcoTier.SEEDLING, EcoTier.fromPoints(BigDecimal.ZERO));
        assertEquals(EcoTier.SEEDLING, EcoTier.fromPoints(new BigDecimal("199.99")));
        assertEquals(EcoTier.SPROUT, EcoTier.fromPoints(new BigDecimal("200")));
        assertEquals(EcoTier.GUARDIAN, EcoTier.fromPoints(new BigDecimal("500")));
        assertEquals(EcoTier.CHAMPION, EcoTier.fromPoints(new BigDecimal("1000")));

        assertEquals(new BigDecimal("50.00"), EcoTier.SEEDLING.progressPercent(new BigDecimal("100")));
        assertEquals(new BigDecimal("100.00"), EcoTier.SEEDLING.pointsToNextTier(new BigDecimal("100")));

        assertEquals(new BigDecimal("50.00"), EcoTier.SPROUT.progressPercent(new BigDecimal("350")));
        assertEquals(new BigDecimal("150.00"), EcoTier.SPROUT.pointsToNextTier(new BigDecimal("350")));

        assertEquals(new BigDecimal("100.00"), EcoTier.CHAMPION.progressPercent(new BigDecimal("1400")));
        assertEquals(new BigDecimal("0.00"), EcoTier.CHAMPION.pointsToNextTier(new BigDecimal("1400")));
        assertNull(EcoTier.CHAMPION.getNextTierPoints());
    }
}
