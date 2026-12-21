package com.ecopoints.tracker.dto;

import jakarta.validation.constraints.NotNull;

public record RedeemRewardRequest(
        @NotNull(message = "Household ID is required")
        Long householdId
) {
}
