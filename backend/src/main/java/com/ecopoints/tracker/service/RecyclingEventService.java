package com.ecopoints.tracker.service;

import com.ecopoints.tracker.dto.CreateRecyclingEventRequest;
import com.ecopoints.tracker.dto.RecyclingEventDto;
import com.ecopoints.tracker.exception.ConflictException;
import com.ecopoints.tracker.exception.ResourceNotFoundException;
import com.ecopoints.tracker.model.Household;
import com.ecopoints.tracker.model.MaterialType;
import com.ecopoints.tracker.model.RecyclingEvent;
import com.ecopoints.tracker.repository.HouseholdRepository;
import com.ecopoints.tracker.repository.RecyclingEventRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
public class RecyclingEventService {

    private final RecyclingEventRepository eventRepository;
    private final HouseholdRepository householdRepository;

    public RecyclingEventService(RecyclingEventRepository eventRepository,
                                 HouseholdRepository householdRepository) {
        this.eventRepository = eventRepository;
        this.householdRepository = householdRepository;
    }

    @Transactional(readOnly = true)
    public List<RecyclingEventDto> listEvents(Long householdId, String material,
                                              LocalDate fromDate, LocalDate toDate) {
        MaterialType materialType = (material == null || material.isBlank())
                ? null
                : MaterialType.fromString(material);

        return eventRepository.findFiltered(householdId, materialType, fromDate, toDate)
                .stream()
                .map(DtoMapper::toEventDto)
                .toList();
    }

    @Transactional
    public RecyclingEventDto logEvent(CreateRecyclingEventRequest request) {
        Household household = householdRepository.findById(request.householdId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Household not found with id: " + request.householdId()));
        MaterialType materialType = MaterialType.fromString(request.material());
        LocalDate eventDate = request.eventDate() == null ? LocalDate.now() : request.eventDate();

        RecyclingEvent event = new RecyclingEvent(
                household,
                materialType,
                request.weightKg(),
                eventDate,
                request.notes()
        );
        RecyclingEvent saved = eventRepository.save(event);
        household.applyEventTotals(saved);
        householdRepository.save(household);

        return DtoMapper.toEventDto(saved);
    }

    @Transactional
    public void deleteEvent(Long eventId) {
        RecyclingEvent event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Recycling event not found with id: " + eventId));
        Household household = event.getHousehold();

        BigDecimal remainingPoints = household.getTotalPointsEarned().subtract(event.getEcoPoints());
        if (remainingPoints.compareTo(household.getPointsRedeemed()) < 0) {
            throw new ConflictException(
                    "Cannot delete this event because its EcoPoints have already been redeemed for rewards");
        }

        household.revertEventTotals(event);
        householdRepository.save(household);
        eventRepository.delete(event);
    }
}
