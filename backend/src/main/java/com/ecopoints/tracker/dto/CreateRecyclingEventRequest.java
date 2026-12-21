package com.ecopoints.tracker.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public record CreateRecyclingEventRequest(
        @NotNull(message = "Household ID is required")
        Long householdId,

        @NotBlank(message = "Material type is required")
        String material,

        @NotNull(message = "Weight is required")
        @DecimalMin(value = "0.01", message = "Weight must be greater than 0 kg")
        @DecimalMax(value = "10000.00", message = "Weight cannot exceed 10,000 kg in a single event")
        BigDecimal weightKg,

        LocalDate eventDate,

        @Size(max = 300, message = "Notes must be 300 characters or fewer")
        String notes
) {
}
