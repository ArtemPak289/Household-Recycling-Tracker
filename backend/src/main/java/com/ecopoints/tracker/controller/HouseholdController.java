package com.ecopoints.tracker.controller;

import com.ecopoints.tracker.dto.CreateHouseholdRequest;
import com.ecopoints.tracker.dto.HouseholdDetailDto;
import com.ecopoints.tracker.dto.HouseholdSummaryDto;
import com.ecopoints.tracker.dto.UpdateHouseholdRequest;
import com.ecopoints.tracker.service.HouseholdService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/households")
@Tag(name = "Households", description = "Register, search, update, and inspect participating households")
public class HouseholdController {

    private final HouseholdService householdService;

    public HouseholdController(HouseholdService householdService) {
        this.householdService = householdService;
    }

    @GetMapping
    @Operation(summary = "List households with optional search, district filter, and sort order")
    public List<HouseholdSummaryDto> listHouseholds(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String district,
            @RequestParam(defaultValue = "points") String sortBy) {
        return householdService.listHouseholds(search, district, sortBy);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get household profile with recycling events and reward redemptions")
    public HouseholdDetailDto getHousehold(@PathVariable Long id) {
        return householdService.getHouseholdDetail(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Register a new household")
    public HouseholdSummaryDto createHousehold(@Valid @RequestBody CreateHouseholdRequest request) {
        return householdService.createHousehold(request);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update an existing household's details")
    public HouseholdSummaryDto updateHousehold(
            @PathVariable Long id,
            @Valid @RequestBody UpdateHouseholdRequest request) {
        return householdService.updateHousehold(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete a household and its associated records")
    public void deleteHousehold(@PathVariable Long id) {
        householdService.deleteHousehold(id);
    }
}
