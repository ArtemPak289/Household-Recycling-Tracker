package com.ecopoints.tracker.controller;

import com.ecopoints.tracker.dto.RedeemRewardRequest;
import com.ecopoints.tracker.dto.RewardItemDto;
import com.ecopoints.tracker.dto.RewardRedemptionDto;
import com.ecopoints.tracker.service.RewardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/rewards")
@Tag(name = "Rewards", description = "Browse eco rewards and redeem available household EcoPoints for vouchers")
public class RewardController {

    private final RewardService rewardService;

    public RewardController(RewardService rewardService) {
        this.rewardService = rewardService;
    }

    @GetMapping
    @Operation(summary = "List active reward items available for redemption")
    public List<RewardItemDto> listRewards() {
        return rewardService.listActiveRewards();
    }

    @GetMapping("/redemptions")
    @Operation(summary = "List recent reward redemptions, optionally filtered by household")
    public List<RewardRedemptionDto> listRedemptions(@RequestParam(required = false) Long householdId) {
        return rewardService.listRedemptions(householdId);
    }

    @PostMapping("/{id}/redeem")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Redeem a reward item using a household's available EcoPoints")
    public RewardRedemptionDto redeemReward(
            @PathVariable Long id,
            @Valid @RequestBody RedeemRewardRequest request) {
        return rewardService.redeemReward(id, request.householdId());
    }
}
