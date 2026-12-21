package com.ecopoints.tracker.service;

import com.ecopoints.tracker.dto.CommunityReportResponse;
import com.ecopoints.tracker.dto.CommunityReportResponse.DistrictBreakdownDto;
import com.ecopoints.tracker.dto.CommunityReportResponse.LeaderboardEntryDto;
import com.ecopoints.tracker.dto.CommunityReportResponse.MaterialBreakdownDto;
import com.ecopoints.tracker.dto.CommunityReportResponse.MonthlyTrendDto;
import com.ecopoints.tracker.dto.HouseholdSummaryDto;
import com.ecopoints.tracker.model.EcoTier;
import com.ecopoints.tracker.model.Household;
import com.ecopoints.tracker.model.MaterialType;
import com.ecopoints.tracker.model.RecyclingEvent;
import com.ecopoints.tracker.repository.HouseholdRepository;
import com.ecopoints.tracker.repository.RecyclingEventRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class ReportService {

    private static final DateTimeFormatter MONTH_LABEL_FMT = DateTimeFormatter.ofPattern("MMM yyyy", Locale.ENGLISH);

    private final HouseholdRepository householdRepository;
    private final RecyclingEventRepository eventRepository;
    private final BigDecimal monthlyGoalKg;

    public ReportService(HouseholdRepository householdRepository,
                         RecyclingEventRepository eventRepository,
                         @Value("${app.community.monthly-goal-kg:250.0}") BigDecimal monthlyGoalKg) {
        this.householdRepository = householdRepository;
        this.eventRepository = eventRepository;
        this.monthlyGoalKg = monthlyGoalKg.setScale(2, RoundingMode.HALF_UP);
    }

    @Transactional(readOnly = true)
    public CommunityReportResponse buildSummary() {
        List<Household> households = householdRepository.findAll();
        List<RecyclingEvent> events = eventRepository.findAllWithHouseholdOrderByDateDesc();

        Map<Long, Integer> eventCountsByHousehold = new HashMap<>();
        Map<MaterialType, MaterialAccumulator> materialStats = new EnumMap<>(MaterialType.class);
        Map<YearMonth, MonthAccumulator> monthStats = new LinkedHashMap<>();

        YearMonth currentMonth = YearMonth.from(LocalDate.now());
        for (int i = 5; i >= 0; i--) {
            YearMonth ym = currentMonth.minusMonths(i);
            monthStats.put(ym, new MonthAccumulator());
        }

        BigDecimal totalWeight = BigDecimal.ZERO;
        BigDecimal totalPointsEarned = BigDecimal.ZERO;
        BigDecimal totalPointsRedeemed = BigDecimal.ZERO;
        BigDecimal totalCo2 = BigDecimal.ZERO;
        BigDecimal currentMonthWeight = BigDecimal.ZERO;

        for (Household h : households) {
            totalWeight = totalWeight.add(h.getTotalWeightKg());
            totalPointsEarned = totalPointsEarned.add(h.getTotalPointsEarned());
            totalPointsRedeemed = totalPointsRedeemed.add(h.getPointsRedeemed());
            totalCo2 = totalCo2.add(h.getTotalCo2SavedKg());
        }

        for (RecyclingEvent e : events) {
            eventCountsByHousehold.merge(e.getHousehold().getId(), 1, Integer::sum);

            MaterialAccumulator matAcc = materialStats.computeIfAbsent(e.getMaterial(), k -> new MaterialAccumulator());
            matAcc.weight = matAcc.weight.add(e.getWeightKg());
            matAcc.points = matAcc.points.add(e.getEcoPoints());
            matAcc.co2 = matAcc.co2.add(e.getCo2SavedKg());
            matAcc.count++;

            YearMonth eventMonth = YearMonth.from(e.getEventDate());
            if (eventMonth.equals(currentMonth)) {
                currentMonthWeight = currentMonthWeight.add(e.getWeightKg());
            }
            MonthAccumulator monthAcc = monthStats.get(eventMonth);
            if (monthAcc != null) {
                monthAcc.weight = monthAcc.weight.add(e.getWeightKg());
                monthAcc.points = monthAcc.points.add(e.getEcoPoints());
                monthAcc.count++;
            }
        }

        List<Household> rankedHouseholds = households.stream()
                .sorted(Comparator.comparing(Household::getTotalPointsEarned, Comparator.reverseOrder())
                        .thenComparing(Household::getTotalWeightKg, Comparator.reverseOrder())
                        .thenComparing(Household::getName, String.CASE_INSENSITIVE_ORDER))
                .toList();

        HouseholdSummaryDto topHousehold = rankedHouseholds.isEmpty()
                ? null
                : DtoMapper.toHouseholdSummary(
                rankedHouseholds.getFirst(),
                eventCountsByHousehold.getOrDefault(rankedHouseholds.getFirst().getId(), 0));

        List<LeaderboardEntryDto> leaderboard = new ArrayList<>();
        for (int i = 0; i < rankedHouseholds.size(); i++) {
            Household h = rankedHouseholds.get(i);
            EcoTier tier = h.getTier();
            leaderboard.add(new LeaderboardEntryDto(
                    i + 1,
                    h.getId(),
                    h.getHouseholdCode(),
                    h.getName(),
                    h.getDistrict(),
                    h.getMembersCount(),
                    h.getTotalWeightKg(),
                    h.getTotalPointsEarned(),
                    h.getTotalCo2SavedKg(),
                    eventCountsByHousehold.getOrDefault(h.getId(), 0),
                    tier.name(),
                    tier.getLabel()
            ));
        }

        Map<String, DistrictAccumulator> districtStats = new HashMap<>();
        for (Household h : households) {
            DistrictAccumulator acc = districtStats.computeIfAbsent(h.getDistrict(), k -> new DistrictAccumulator());
            acc.households++;
            acc.weight = acc.weight.add(h.getTotalWeightKg());
            acc.points = acc.points.add(h.getTotalPointsEarned());
            acc.co2 = acc.co2.add(h.getTotalCo2SavedKg());
        }

        List<DistrictBreakdownDto> districtBreakdown = districtStats.entrySet().stream()
                .map(entry -> new DistrictBreakdownDto(
                        entry.getKey(),
                        entry.getValue().households,
                        scale(entry.getValue().weight),
                        scale(entry.getValue().points),
                        scale(entry.getValue().co2)
                ))
                .sorted(Comparator.comparing(DistrictBreakdownDto::totalPointsEarned).reversed()
                        .thenComparing(DistrictBreakdownDto::district))
                .toList();

        List<String> districts = districtBreakdown.stream()
                .map(DistrictBreakdownDto::district)
                .sorted(String.CASE_INSENSITIVE_ORDER)
                .toList();

        BigDecimal totalWeightScaled = scale(totalWeight);
        List<MaterialBreakdownDto> materialBreakdown = materialStats.entrySet().stream()
                .map(entry -> {
                    MaterialType mt = entry.getKey();
                    MaterialAccumulator acc = entry.getValue();
                    BigDecimal share = totalWeightScaled.compareTo(BigDecimal.ZERO) == 0
                            ? scale(BigDecimal.ZERO)
                            : acc.weight.multiply(new BigDecimal("100"))
                            .divide(totalWeightScaled, 2, RoundingMode.HALF_UP);
                    return new MaterialBreakdownDto(
                            mt.name(),
                            mt.getDisplayName(),
                            scale(acc.weight),
                            scale(acc.points),
                            scale(acc.co2),
                            acc.count,
                            share
                    );
                })
                .sorted(Comparator.comparing(MaterialBreakdownDto::totalWeightKg).reversed())
                .toList();

        List<MonthlyTrendDto> monthlyTrend = monthStats.entrySet().stream()
                .map(entry -> new MonthlyTrendDto(
                        entry.getKey().toString(),
                        entry.getKey().format(MONTH_LABEL_FMT),
                        scale(entry.getValue().weight),
                        scale(entry.getValue().points),
                        entry.getValue().count
                ))
                .toList();

        BigDecimal goalProgress = monthlyGoalKg.compareTo(BigDecimal.ZERO) == 0
                ? scale(BigDecimal.ZERO)
                : currentMonthWeight.multiply(new BigDecimal("100"))
                .divide(monthlyGoalKg, 2, RoundingMode.HALF_UP)
                .min(new BigDecimal("100.00"));

        return new CommunityReportResponse(
                households.size(),
                events.size(),
                totalWeightScaled,
                scale(totalPointsEarned),
                scale(totalPointsRedeemed),
                scale(totalCo2),
                monthlyGoalKg,
                scale(currentMonthWeight),
                goalProgress,
                topHousehold,
                leaderboard,
                districts,
                districtBreakdown,
                materialBreakdown,
                monthlyTrend
        );
    }

    @Transactional(readOnly = true)
    public String exportHouseholdsCsv() {
        List<Household> households = householdRepository.findAll().stream()
                .sorted(Comparator.comparing(Household::getTotalPointsEarned).reversed())
                .toList();
        StringBuilder sb = new StringBuilder();
        sb.append("Code,Name,District,Address,Members,Email,JoinedDate,Tier,TotalWeightKg,TotalPointsEarned,PointsRedeemed,AvailablePoints,TotalCo2SavedKg\n");
        for (Household h : households) {
            sb.append(csv(h.getHouseholdCode())).append(',')
                    .append(csv(h.getName())).append(',')
                    .append(csv(h.getDistrict())).append(',')
                    .append(csv(h.getAddress())).append(',')
                    .append(h.getMembersCount()).append(',')
                    .append(csv(h.getEmail())).append(',')
                    .append(h.getJoinedDate()).append(',')
                    .append(csv(h.getTier().getLabel())).append(',')
                    .append(h.getTotalWeightKg()).append(',')
                    .append(h.getTotalPointsEarned()).append(',')
                    .append(h.getPointsRedeemed()).append(',')
                    .append(h.getAvailablePoints()).append(',')
                    .append(h.getTotalCo2SavedKg())
                    .append('\n');
        }
        return sb.toString();
    }

    @Transactional(readOnly = true)
    public String exportEventsCsv() {
        List<RecyclingEvent> events = eventRepository.findAllWithHouseholdOrderByDateDesc();
        StringBuilder sb = new StringBuilder();
        sb.append("EventId,EventDate,HouseholdCode,HouseholdName,Material,WeightKg,EcoPoints,Co2SavedKg,Notes\n");
        for (RecyclingEvent e : events) {
            sb.append(e.getId()).append(',')
                    .append(e.getEventDate()).append(',')
                    .append(csv(e.getHousehold().getHouseholdCode())).append(',')
                    .append(csv(e.getHousehold().getName())).append(',')
                    .append(csv(e.getMaterial().getDisplayName())).append(',')
                    .append(e.getWeightKg()).append(',')
                    .append(e.getEcoPoints()).append(',')
                    .append(e.getCo2SavedKg()).append(',')
                    .append(csv(e.getNotes()))
                    .append('\n');
        }
        return sb.toString();
    }

    private static BigDecimal scale(BigDecimal val) {
        return val.setScale(2, RoundingMode.HALF_UP);
    }

    private static String csv(String value) {
        if (value == null) {
            return "";
        }
        String escaped = value.replace("\"", "\"\"");
        if (escaped.contains(",") || escaped.contains("\"") || escaped.contains("\n")) {
            return "\"" + escaped + "\"";
        }
        return escaped;
    }

    private static class MaterialAccumulator {
        BigDecimal weight = BigDecimal.ZERO;
        BigDecimal points = BigDecimal.ZERO;
        BigDecimal co2 = BigDecimal.ZERO;
        int count = 0;
    }

    private static class MonthAccumulator {
        BigDecimal weight = BigDecimal.ZERO;
        BigDecimal points = BigDecimal.ZERO;
        int count = 0;
    }

    private static class DistrictAccumulator {
        int households = 0;
        BigDecimal weight = BigDecimal.ZERO;
        BigDecimal points = BigDecimal.ZERO;
        BigDecimal co2 = BigDecimal.ZERO;
    }
}
