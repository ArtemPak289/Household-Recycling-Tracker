package com.ecopoints.tracker.config;

import com.ecopoints.tracker.model.Household;
import com.ecopoints.tracker.model.MaterialType;
import com.ecopoints.tracker.model.RecyclingEvent;
import com.ecopoints.tracker.model.RewardItem;
import com.ecopoints.tracker.model.RewardRedemption;
import com.ecopoints.tracker.repository.HouseholdRepository;
import com.ecopoints.tracker.repository.RecyclingEventRepository;
import com.ecopoints.tracker.repository.RewardItemRepository;
import com.ecopoints.tracker.repository.RewardRedemptionRepository;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Component
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true", matchIfMissing = true)
public class DataSeeder implements ApplicationRunner {

    private final HouseholdRepository householdRepository;
    private final RecyclingEventRepository eventRepository;
    private final RewardItemRepository rewardItemRepository;
    private final RewardRedemptionRepository redemptionRepository;

    public DataSeeder(HouseholdRepository householdRepository,
                      RecyclingEventRepository eventRepository,
                      RewardItemRepository rewardItemRepository,
                      RewardRedemptionRepository redemptionRepository) {
        this.householdRepository = householdRepository;
        this.eventRepository = eventRepository;
        this.rewardItemRepository = rewardItemRepository;
        this.redemptionRepository = redemptionRepository;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (householdRepository.count() > 0) {
            return;
        }

        LocalDate today = LocalDate.now();

        Household greenwood = householdRepository.save(new Household(
                "HH-101", "Greenwood Family", "14 Maple Lane", "Greenwood",
                4, "greenwood@ecopoints.local", today.minusMonths(6).withDayOfMonth(5)));
        Household rivera = householdRepository.save(new Household(
                "HH-102", "Rivera Residence", "88 Canal Street", "Riverside",
                3, "rivera@ecopoints.local", today.minusMonths(5).withDayOfMonth(11)));
        Household patel = householdRepository.save(new Household(
                "HH-103", "Patel Household", "205 Oak Avenue", "Oakridge",
                5, "patel@ecopoints.local", today.minusMonths(5).withDayOfMonth(20)));
        Household chen = householdRepository.save(new Household(
                "HH-104", "Chen Apartment", "42 Central Plaza, Apt 7B", "Downtown",
                2, "chen@ecopoints.local", today.minusMonths(4).withDayOfMonth(8)));
        Household novak = householdRepository.save(new Household(
                "HH-105", "Novak Eco Home", "19 Birch Drive", "Greenwood",
                3, "novak@ecopoints.local", today.minusMonths(3).withDayOfMonth(14)));
        Household bennett = householdRepository.save(new Household(
                "HH-106", "Bennett Loft", "77 Harbor View", "Riverside",
                1, "bennett@ecopoints.local", today.minusMonths(2).withDayOfMonth(3)));

        // Seed 22 events distributed over the last 6 months so trend charts are always populated
        seedEvent(greenwood, MaterialType.PLASTIC, "10.5", today.minusMonths(5).withDayOfMonth(12), "Bottles and household containers");
        seedEvent(greenwood, MaterialType.METAL, "6.2", today.minusMonths(4).withDayOfMonth(15), "Aluminum cans & tins");
        seedEvent(greenwood, MaterialType.CARDBOARD, "14.0", today.minusMonths(3).withDayOfMonth(18), "Moving and shipping boxes");
        seedEvent(greenwood, MaterialType.ELECTRONICS, "4.5", today.minusMonths(2).withDayOfMonth(10), "Old router, cables, and keyboard");
        seedEvent(greenwood, MaterialType.GLASS, "9.0", today.minusMonths(1).withDayOfMonth(21), "Cleared pantry jars");
        seedEvent(greenwood, MaterialType.PLASTIC, "12.4", safeDayInCurrentMonth(today, 2), "Weekly sorted plastics drop-off");

        seedEvent(patel, MaterialType.PAPER, "15.0", today.minusMonths(4).withDayOfMonth(9), "School notebooks and newspapers");
        seedEvent(patel, MaterialType.METAL, "8.5", today.minusMonths(3).withDayOfMonth(7), "Kitchen cookware and cans");
        seedEvent(patel, MaterialType.TEXTILES, "6.0", today.minusMonths(2).withDayOfMonth(16), "Seasonal clothing donation");
        seedEvent(patel, MaterialType.ORGANIC, "18.0", today.minusMonths(1).withDayOfMonth(12), "Garden compost haul");
        seedEvent(patel, MaterialType.PLASTIC, "9.5", safeDayInCurrentMonth(today, 4), "Bulk packaging plastics");

        seedEvent(rivera, MaterialType.GLASS, "11.0", today.minusMonths(4).withDayOfMonth(22), "Beverage bottles");
        seedEvent(rivera, MaterialType.CARDBOARD, "12.5", today.minusMonths(2).withDayOfMonth(5), "Appliance cartons");
        seedEvent(rivera, MaterialType.ELECTRONICS, "3.2", today.minusMonths(1).withDayOfMonth(19), "Broken desk lamp and chargers");
        seedEvent(rivera, MaterialType.ORGANIC, "10.0", safeDayInCurrentMonth(today, 1), "Kitchen compost bin");

        seedEvent(chen, MaterialType.PAPER, "7.8", today.minusMonths(3).withDayOfMonth(24), "Office printouts");
        seedEvent(chen, MaterialType.PLASTIC, "5.5", today.minusMonths(1).withDayOfMonth(6), "Clean takeout containers");
        seedEvent(chen, MaterialType.METAL, "4.0", safeDayInCurrentMonth(today, 3), "Soda cans collection");

        seedEvent(novak, MaterialType.TEXTILES, "4.8", today.minusMonths(2).withDayOfMonth(13), "Linens and denim");
        seedEvent(novak, MaterialType.CARDBOARD, "9.2", today.minusMonths(1).withDayOfMonth(25), "Delivery boxes flattened");
        seedEvent(novak, MaterialType.GLASS, "7.5", safeDayInCurrentMonth(today, 5), "Sauce jars and glass bottles");

        seedEvent(bennett, MaterialType.PLASTIC, "4.2", today.minusMonths(1).withDayOfMonth(14), "Water jugs and wraps");
        seedEvent(bennett, MaterialType.PAPER, "6.0", safeDayInCurrentMonth(today, 2), "Magazines and mail");

        List<RewardItem> rewards = rewardItemRepository.saveAll(List.of(
                new RewardItem("Zero-Waste Coffee Pass", "Free specialty coffee when you bring a reusable cup at partner cafes.",
                        "Dining", new BigDecimal("120"), 25, "coffee"),
                new RewardItem("Organic Tote & Produce Set", "Reusable cotton tote plus 4 mesh produce bags for plastic-free shopping.",
                        "Lifestyle", new BigDecimal("180"), 18, "bag"),
                new RewardItem("Plant a Local Sapling", "Fund a native tree planting in your district park with a digital certificate.",
                        "Impact", new BigDecimal("250"), 40, "tree"),
                new RewardItem("City Bike Share Day Pass", "Full-day unlimited rides across the municipal electric & classic bike network.",
                        "Mobility", new BigDecimal("300"), 15, "bike"),
                new RewardItem("Farmers Market $15 Voucher", "Support local growers at the weekend eco-friendly farmers market.",
                        "Community", new BigDecimal("420"), 12, "ticket"),
                new RewardItem("Home Compost Starter Kit", "Countertop charcoal-filter caddy with starter compostable liners.",
                        "Home", new BigDecimal("550"), 8, "leaf")
        ));

        // 2 realistic sample redemptions
        RewardItem coffee = rewards.get(0);
        RewardItem tree = rewards.get(2);

        redeemSeed(greenwood, tree, "ECO-GRN1-7X4K", LocalDateTime.now().minusDays(18));
        redeemSeed(patel, coffee, "ECO-PTL2-9M3R", LocalDateTime.now().minusDays(6));
    }

    private void seedEvent(Household household, MaterialType material, String weightKg,
                           LocalDate date, String notes) {
        RecyclingEvent event = new RecyclingEvent(household, material, new BigDecimal(weightKg), date, notes);
        eventRepository.save(event);
        household.applyEventTotals(event);
        householdRepository.save(household);
    }

    private void redeemSeed(Household household, RewardItem reward, String voucherCode, LocalDateTime redeemedAt) {
        reward.decrementStock();
        household.addRedeemedPoints(reward.getPointsCost());
        rewardItemRepository.save(reward);
        householdRepository.save(household);
        redemptionRepository.save(new RewardRedemption(household, reward, reward.getPointsCost(), voucherCode, redeemedAt));
    }

    private LocalDate safeDayInCurrentMonth(LocalDate today, int daysAgo) {
        LocalDate candidate = today.minusDays(daysAgo);
        if (candidate.getMonth() != today.getMonth()) {
            return today.withDayOfMonth(1);
        }
        return candidate;
    }
}
