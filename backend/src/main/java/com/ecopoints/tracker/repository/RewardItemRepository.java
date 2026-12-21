package com.ecopoints.tracker.repository;

import com.ecopoints.tracker.model.RewardItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RewardItemRepository extends JpaRepository<RewardItem, Long> {
    List<RewardItem> findByActiveTrueOrderByPointsCostAsc();
}
