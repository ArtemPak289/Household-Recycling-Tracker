package com.ecopoints.tracker.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "recycling_events")
public class RecyclingEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "household_id", nullable = false)
    private Household household;

    @Enumerated(EnumType.STRING)
    @Column(name = "material", nullable = false, length = 32)
    private MaterialType material;

    @Column(name = "weight_kg", nullable = false, precision = 12, scale = 2)
    private BigDecimal weightKg;

    @Column(name = "eco_points", nullable = false, precision = 12, scale = 2)
    private BigDecimal ecoPoints;

    @Column(name = "co2_saved_kg", nullable = false, precision = 12, scale = 2)
    private BigDecimal co2SavedKg;

    @Column(name = "event_date", nullable = false)
    private LocalDate eventDate;

    @Column(name = "notes", length = 300)
    private String notes;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    protected RecyclingEvent() {
    }

    public RecyclingEvent(Household household, MaterialType material, BigDecimal weightKg,
                          LocalDate eventDate, String notes) {
        if (household == null || material == null || weightKg == null || weightKg.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Household, material, and positive weight are required");
        }
        this.household = household;
        this.material = material;
        this.weightKg = weightKg.setScale(2, RoundingMode.HALF_UP);
        this.ecoPoints = material.calculatePoints(this.weightKg);
        this.co2SavedKg = material.calculateCo2Saved(this.weightKg);
        this.eventDate = eventDate == null ? LocalDate.now() : eventDate;
        this.notes = notes == null || notes.isBlank() ? null : notes.trim();
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public Household getHousehold() {
        return household;
    }

    public MaterialType getMaterial() {
        return material;
    }

    public BigDecimal getWeightKg() {
        return weightKg;
    }

    public BigDecimal getEcoPoints() {
        return ecoPoints;
    }

    public BigDecimal getCo2SavedKg() {
        return co2SavedKg;
    }

    public LocalDate getEventDate() {
        return eventDate;
    }

    public String getNotes() {
        return notes;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
