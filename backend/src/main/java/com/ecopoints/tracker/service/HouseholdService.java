package com.ecopoints.tracker.service;

import com.ecopoints.tracker.dto.CreateHouseholdRequest;
import com.ecopoints.tracker.dto.HouseholdDetailDto;
import com.ecopoints.tracker.dto.HouseholdSummaryDto;
import com.ecopoints.tracker.dto.RecyclingEventDto;
import com.ecopoints.tracker.dto.RewardRedemptionDto;
import com.ecopoints.tracker.dto.UpdateHouseholdRequest;
import com.ecopoints.tracker.exception.ConflictException;
import com.ecopoints.tracker.exception.ResourceNotFoundException;
import com.ecopoints.tracker.model.Household;
import com.ecopoints.tracker.model.RecyclingEvent;
import com.ecopoints.tracker.repository.HouseholdRepository;
import com.ecopoints.tracker.repository.RecyclingEventRepository;
import com.ecopoints.tracker.repository.RewardRedemptionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class HouseholdService {

    private final HouseholdRepository householdRepository;
    private final RecyclingEventRepository eventRepository;
    private final RewardRedemptionRepository redemptionRepository;

    public HouseholdService(HouseholdRepository householdRepository,
                            RecyclingEventRepository eventRepository,
                            RewardRedemptionRepository redemptionRepository) {
        this.householdRepository = householdRepository;
        this.eventRepository = eventRepository;
        this.redemptionRepository = redemptionRepository;
    }

    @Transactional(readOnly = true)
    public List<HouseholdSummaryDto> listHouseholds(String search, String district, String sortBy) {
        List<Household> households = householdRepository.findAll();
        Map<Long, Integer> eventCounts = buildEventCounts();

        String normalizedSearch = search == null ? "" : search.trim().toLowerCase(Locale.ROOT);
        String normalizedDistrict = district == null ? "" : district.trim();

        Comparator<HouseholdSummaryDto> comparator = switch (sortBy == null ? "points" : sortBy.toLowerCase(Locale.ROOT)) {
            case "weight" -> Comparator.comparing(HouseholdSummaryDto::totalWeightKg, Comparator.reverseOrder())
                    .thenComparing(HouseholdSummaryDto::name, String.CASE_INSENSITIVE_ORDER);
            case "recent" -> Comparator.comparing(HouseholdSummaryDto::joinedDate, Comparator.reverseOrder())
                    .thenComparing(HouseholdSummaryDto::id, Comparator.reverseOrder());
            case "name" -> Comparator.comparing(HouseholdSummaryDto::name, String.CASE_INSENSITIVE_ORDER);
            default -> Comparator.comparing(HouseholdSummaryDto::totalPointsEarned, Comparator.reverseOrder())
                    .thenComparing(HouseholdSummaryDto::totalWeightKg, Comparator.reverseOrder())
                    .thenComparing(HouseholdSummaryDto::name, String.CASE_INSENSITIVE_ORDER);
        };

        return households.stream()
                .filter(h -> normalizedDistrict.isEmpty() || h.getDistrict().equalsIgnoreCase(normalizedDistrict))
                .filter(h -> normalizedSearch.isEmpty()
                        || h.getName().toLowerCase(Locale.ROOT).contains(normalizedSearch)
                        || h.getHouseholdCode().toLowerCase(Locale.ROOT).contains(normalizedSearch)
                        || h.getAddress().toLowerCase(Locale.ROOT).contains(normalizedSearch)
                        || h.getDistrict().toLowerCase(Locale.ROOT).contains(normalizedSearch))
                .map(h -> DtoMapper.toHouseholdSummary(h, eventCounts.getOrDefault(h.getId(), 0)))
                .sorted(comparator)
                .toList();
    }

    @Transactional(readOnly = true)
    public HouseholdDetailDto getHouseholdDetail(Long id) {
        Household household = findOrThrow(id);
        List<RecyclingEventDto> events = eventRepository.findByHouseholdIdOrderByEventDateDescIdDesc(id)
                .stream()
                .map(DtoMapper::toEventDto)
                .toList();
        List<RewardRedemptionDto> redemptions = redemptionRepository.findRecent(id)
                .stream()
                .map(DtoMapper::toRedemptionDto)
                .toList();
        HouseholdSummaryDto summary = DtoMapper.toHouseholdSummary(household, events.size());
        return new HouseholdDetailDto(summary, events, redemptions);
    }

    @Transactional
    public HouseholdSummaryDto createHousehold(CreateHouseholdRequest request) {
        String code = resolveHouseholdCode(request.householdCode());
        String district = (request.district() == null || request.district().isBlank())
                ? "Central"
                : request.district().trim();
        Integer membersCount = request.membersCount() == null ? 1 : request.membersCount();
        String email = (request.email() == null || request.email().isBlank()) ? null : request.email().trim();
        LocalDate joinedDate = request.joinedDate() == null ? LocalDate.now() : request.joinedDate();

        Household household = new Household(
                code,
                request.name().trim(),
                request.address().trim(),
                district,
                membersCount,
                email,
                joinedDate
        );
        Household saved = householdRepository.save(household);
        return DtoMapper.toHouseholdSummary(saved, 0);
    }

    @Transactional
    public HouseholdSummaryDto updateHousehold(Long id, UpdateHouseholdRequest request) {
        Household household = findOrThrow(id);
        household.setName(request.name().trim());
        household.setAddress(request.address().trim());
        household.setDistrict(request.district().trim());
        household.setMembersCount(request.membersCount() == null ? household.getMembersCount() : request.membersCount());
        household.setEmail((request.email() == null || request.email().isBlank()) ? null : request.email().trim());

        Household saved = householdRepository.save(household);
        int eventsCount = eventRepository.findByHouseholdIdOrderByEventDateDescIdDesc(id).size();
        return DtoMapper.toHouseholdSummary(saved, eventsCount);
    }

    @Transactional
    public void deleteHousehold(Long id) {
        Household household = findOrThrow(id);
        householdRepository.delete(household);
    }

    public Household findOrThrow(Long id) {
        return householdRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Household not found with id: " + id));
    }

    private String resolveHouseholdCode(String requestedCode) {
        if (requestedCode != null && !requestedCode.isBlank()) {
            String normalized = requestedCode.trim().toUpperCase(Locale.ROOT);
            if (householdRepository.existsByHouseholdCodeIgnoreCase(normalized)) {
                throw new ConflictException("Household code '" + normalized + "' is already registered");
            }
            return normalized;
        }
        int nextNumber = 101;
        for (Household existing : householdRepository.findAll()) {
            String code = existing.getHouseholdCode();
            if (code != null && code.toUpperCase(Locale.ROOT).startsWith("HH-")) {
                try {
                    int num = Integer.parseInt(code.substring(3));
                    if (num >= nextNumber) {
                        nextNumber = num + 1;
                    }
                } catch (NumberFormatException ignored) {
                    // Ignore non-numeric suffixes when auto-generating the next code.
                }
            }
        }
        String candidate = String.format("HH-%03d", nextNumber);
        while (householdRepository.existsByHouseholdCodeIgnoreCase(candidate)) {
            nextNumber++;
            candidate = String.format("HH-%03d", nextNumber);
        }
        return candidate;
    }

    private Map<Long, Integer> buildEventCounts() {
        Map<Long, Integer> counts = new HashMap<>();
        for (RecyclingEvent event : eventRepository.findAllWithHouseholdOrderByDateDesc()) {
            counts.merge(event.getHousehold().getId(), 1, Integer::sum);
        }
        return counts;
    }
}
