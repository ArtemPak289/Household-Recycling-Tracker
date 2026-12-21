package com.ecopoints.tracker.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;

@Entity
@Table(name = "reward_redemptions")
public class RewardRedemption {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "household_id", nullable = false)
    private Household household;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "reward_item_id", nullable = false)
    private RewardItem rewardItem;

    @Column(name = "points_spent", nullable = false, precision = 12, scale = 2)
    private BigDecimal pointsSpent;

    @Column(name = "voucher_code", nullable = false, unique = true, length = 32)
    private String voucherCode;

    @Column(name = "redeemed_at", nullable = false)
    private LocalDateTime redeemedAt;

    protected RewardRedemption() {
    }

    public RewardRedemption(Household household, RewardItem rewardItem, BigDecimal pointsSpent,
                            String voucherCode, LocalDateTime redeemedAt) {
        this.household = household;
        this.rewardItem = rewardItem;
        this.pointsSpent = pointsSpent.setScale(2, RoundingMode.HALF_UP);
        this.voucherCode = voucherCode;
        this.redeemedAt = redeemedAt == null ? LocalDateTime.now() : redeemedAt;
    }

    public Long getId() {
        return id;
    }

    public Household getHousehold() {
        return household;
    }

    public RewardItem getRewardItem() {
        return rewardItem;
    }

    public BigDecimal getPointsSpent() {
        return pointsSpent;
    }

    public String getVoucherCode() {
        return voucherCode;
    }

    public LocalDateTime getRedeemedAt() {
        return redeemedAt;
    }
}
