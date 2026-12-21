package com.ecopoints.tracker.repository;

import com.ecopoints.tracker.model.RewardRedemption;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface RewardRedemptionRepository extends JpaRepository<RewardRedemption, Long> {

    @Query("""
            SELECT r FROM RewardRedemption r
            JOIN FETCH r.household h
            JOIN FETCH r.rewardItem i
            WHERE (:householdId IS NULL OR h.id = :householdId)
            ORDER BY r.redeemedAt DESC, r.id DESC
            """)
    List<RewardRedemption> findRecent(@Param("householdId") Long householdId);

    boolean existsByVoucherCode(String voucherCode);
}
