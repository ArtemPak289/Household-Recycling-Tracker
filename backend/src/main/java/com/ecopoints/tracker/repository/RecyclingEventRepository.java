package com.ecopoints.tracker.repository;

import com.ecopoints.tracker.model.MaterialType;
import com.ecopoints.tracker.model.RecyclingEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface RecyclingEventRepository extends JpaRepository<RecyclingEvent, Long> {

    @Query("""
            SELECT e FROM RecyclingEvent e
            JOIN FETCH e.household h
            WHERE (:householdId IS NULL OR h.id = :householdId)
              AND (:material IS NULL OR e.material = :material)
              AND (:fromDate IS NULL OR e.eventDate >= :fromDate)
              AND (:toDate IS NULL OR e.eventDate <= :toDate)
            ORDER BY e.eventDate DESC, e.id DESC
            """)
    List<RecyclingEvent> findFiltered(
            @Param("householdId") Long householdId,
            @Param("material") MaterialType material,
            @Param("fromDate") LocalDate fromDate,
            @Param("toDate") LocalDate toDate
    );

    @Query("""
            SELECT e FROM RecyclingEvent e
            JOIN FETCH e.household h
            ORDER BY e.eventDate DESC, e.id DESC
            """)
    List<RecyclingEvent> findAllWithHouseholdOrderByDateDesc();

    List<RecyclingEvent> findByHouseholdIdOrderByEventDateDescIdDesc(Long householdId);
}
