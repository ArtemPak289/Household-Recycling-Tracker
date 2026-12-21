package com.ecopoints.tracker.controller;

import com.ecopoints.tracker.dto.CreateRecyclingEventRequest;
import com.ecopoints.tracker.dto.RecyclingEventDto;
import com.ecopoints.tracker.service.RecyclingEventService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/events")
@Tag(name = "Recycling Events", description = "Log, filter, and undo household recycling drop-offs")
public class RecyclingEventController {

    private final RecyclingEventService eventService;

    public RecyclingEventController(RecyclingEventService eventService) {
        this.eventService = eventService;
    }

    @GetMapping
    @Operation(summary = "List recycling events with optional household, material, and date filters")
    public List<RecyclingEventDto> listEvents(
            @RequestParam(required = false) Long householdId,
            @RequestParam(required = false) String material,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate) {
        return eventService.listEvents(householdId, material, fromDate, toDate);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Log a new recycling event and award EcoPoints")
    public RecyclingEventDto logEvent(@Valid @RequestBody CreateRecyclingEventRequest request) {
        return eventService.logEvent(request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete a recycling event if its EcoPoints have not been redeemed")
    public void deleteEvent(@PathVariable Long id) {
        eventService.deleteEvent(id);
    }
}
