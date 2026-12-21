package com.ecopoints.tracker.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record CreateHouseholdRequest(
        @Size(max = 32, message = "Household code must be 32 characters or fewer")
        String householdCode,

        @NotBlank(message = "Household name is required")
        @Size(max = 120, message = "Household name must be 120 characters or fewer")
        String name,

        @NotBlank(message = "Address is required")
        @Size(max = 255, message = "Address must be 255 characters or fewer")
        String address,

        @Size(max = 80, message = "District must be 80 characters or fewer")
        String district,

        @Min(value = 1, message = "Members count must be at least 1")
        @Max(value = 50, message = "Members count cannot exceed 50")
        Integer membersCount,

        @Email(message = "Please provide a valid email address")
        @Size(max = 150, message = "Email must be 150 characters or fewer")
        String email,

        LocalDate joinedDate
) {
}
