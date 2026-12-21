package com.ecopoints.tracker.repository;

import com.ecopoints.tracker.model.Household;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface HouseholdRepository extends JpaRepository<Household, Long> {
    boolean existsByHouseholdCodeIgnoreCase(String householdCode);
    Optional<Household> findByHouseholdCodeIgnoreCase(String householdCode);
}
