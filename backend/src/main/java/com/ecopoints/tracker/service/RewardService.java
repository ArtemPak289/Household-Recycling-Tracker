package com.ecopoints.tracker.service;

import com.ecopoints.tracker.dto.RewardItemDto;
import com.ecopoints.tracker.dto.RewardRedemptionDto;
import com.ecopoints.tracker.exception.ConflictException;
import com.ecopoints.tracker.exception.InsufficientPointsException;
import com.ecopoints.tracker.exception.ResourceNotFoundException;
import com.ecopoints.tracker.model.Household;
import com.ecopoints.tracker.model.RewardItem;
import com.ecopoints.tracker.model.RewardRedemption;
import com.ecopoints.tracker.repository.HouseholdRepository;
import com.ecopoints.tracker.repository.RewardItemRepository;
import com.ecopoints.tracker.repository.RewardRedemptionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class RewardService {

    private static final String VOUCHER_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private final SecureRandom random = new SecureRandom();

    private final RewardItemRepository rewardItemRepository;
    private final RewardRedemptionRepository redemptionRepository;
    private final HouseholdRepository householdRepository;

    public RewardService(RewardItemRepository rewardItemRepository,
                         RewardRedemptionRepository redemptionRepository,
                         HouseholdRepository householdRepository) {
        this.rewardItemRepository = rewardItemRepository;
        this.redemptionRepository = redemptionRepository;
        this.householdRepository = householdRepository;
    }

    @Transactional(readOnly = true)
    public List<RewardItemDto> listActiveRewards() {
        return rewardItemRepository.findByActiveTrueOrderByPointsCostAsc()
                .stream()
                .map(DtoMapper::toRewardItemDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<RewardRedemptionDto> listRedemptions(Long householdId) {
        return redemptionRepository.findRecent(householdId)
                .stream()
                .map(DtoMapper::toRedemptionDto)
                .toList();
    }

    @Transactional
    public RewardRedemptionDto redeemReward(Long rewardId, Long householdId) {
        RewardItem reward = rewardItemRepository.findById(rewardId)
                .orElseThrow(() -> new ResourceNotFoundException("Reward item not found with id: " + rewardId));
        if (!Boolean.TRUE.equals(reward.getActive())) {
            throw new ConflictException("This reward is no longer available");
        }
        if (reward.getStock() <= 0) {
            throw new ConflictException("This reward is currently out of stock");
        }

        Household household = householdRepository.findById(householdId)
                .orElseThrow(() -> new ResourceNotFoundException("Household not found with id: " + householdId));

        if (household.getAvailablePoints().compareTo(reward.getPointsCost()) < 0) {
            throw new InsufficientPointsException(
                    "Insufficient EcoPoints. Available: " + household.getAvailablePoints()
                            + ", required: " + reward.getPointsCost());
        }

        reward.decrementStock();
        household.addRedeemedPoints(reward.getPointsCost());

        RewardRedemption redemption = new RewardRedemption(
                household,
                reward,
                reward.getPointsCost(),
                generateVoucherCode(),
                LocalDateTime.now()
        );

        rewardItemRepository.save(reward);
        householdRepository.save(household);
        RewardRedemption saved = redemptionRepository.save(redemption);
        return DtoMapper.toRedemptionDto(saved);
    }

    private String generateVoucherCode() {
        String candidate;
        do {
            candidate = "ECO-" + randomChunk(4) + "-" + randomChunk(4);
        } while (redemptionRepository.existsByVoucherCode(candidate));
        return candidate;
    }

    private String randomChunk(int length) {
        StringBuilder sb = new StringBuilder(length);
        for (int i = 0; i < length; i++) {
            sb.append(VOUCHER_CHARS.charAt(random.nextInt(VOUCHER_CHARS.length())));
        }
        return sb.toString();
    }
}
