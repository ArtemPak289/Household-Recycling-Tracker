package com.ecopoints.tracker.service;

import com.ecopoints.tracker.dto.HouseholdSummaryDto;
import com.ecopoints.tracker.dto.MaterialInfoDto;
import com.ecopoints.tracker.dto.RecyclingEventDto;
import com.ecopoints.tracker.dto.RewardItemDto;
import com.ecopoints.tracker.dto.RewardRedemptionDto;
import com.ecopoints.tracker.model.EcoTier;
import com.ecopoints.tracker.model.Household;
import com.ecopoints.tracker.model.MaterialType;
import com.ecopoints.tracker.model.RecyclingEvent;
import com.ecopoints.tracker.model.RewardItem;
import com.ecopoints.tracker.model.RewardRedemption;

public final class DtoMapper {

    private DtoMapper() {
    }

    public static MaterialInfoDto toMaterialInfo(MaterialType type) {
        return new MaterialInfoDto(
                type.name(),
                type.getDisplayName(),
                type.getPointsPerKg(),
                type.getCo2SavedPerKg()
        );
    }

    public static HouseholdSummaryDto toHouseholdSummary(Household household, int eventsCount) {
        EcoTier tier = household.getTier();
        return new HouseholdSummaryDto(
                household.getId(),
                household.getHouseholdCode(),
                household.getName(),
                household.getAddress(),
                household.getDistrict(),
                household.getMembersCount(),
                household.getEmail(),
                household.getJoinedDate(),
                household.getTotalPointsEarned(),
                household.getPointsRedeemed(),
                household.getAvailablePoints(),
                household.getTotalWeightKg(),
                household.getTotalCo2SavedKg(),
                eventsCount,
                tier.name(),
                tier.getLabel(),
                tier.progressPercent(household.getTotalPointsEarned()),
                tier.getNextTierPoints(),
                tier.pointsToNextTier(household.getTotalPointsEarned())
        );
    }

    public static RecyclingEventDto toEventDto(RecyclingEvent event) {
        Household h = event.getHousehold();
        return new RecyclingEventDto(
                event.getId(),
                h.getId(),
                h.getHouseholdCode(),
                h.getName(),
                event.getMaterial().name(),
                event.getMaterial().getDisplayName(),
                event.getWeightKg(),
                event.getEcoPoints(),
                event.getCo2SavedKg(),
                event.getEventDate(),
                event.getNotes(),
                event.getCreatedAt()
        );
    }

    public static RewardItemDto toRewardItemDto(RewardItem item) {
        return new RewardItemDto(
                item.getId(),
                item.getTitle(),
                item.getDescription(),
                item.getCategory(),
                item.getPointsCost(),
                item.getStock(),
                item.getBadgeIcon(),
                Boolean.TRUE.equals(item.getActive())
        );
    }

    public static RewardRedemptionDto toRedemptionDto(RewardRedemption redemption) {
        Household h = redemption.getHousehold();
        RewardItem item = redemption.getRewardItem();
        return new RewardRedemptionDto(
                redemption.getId(),
                h.getId(),
                h.getHouseholdCode(),
                h.getName(),
                item.getId(),
                item.getTitle(),
                item.getCategory(),
                redemption.getPointsSpent(),
                redemption.getVoucherCode(),
                redemption.getRedeemedAt()
        );
    }
}
