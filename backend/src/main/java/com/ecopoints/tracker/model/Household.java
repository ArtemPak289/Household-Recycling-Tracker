package com.ecopoints.tracker.model;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.persistence.Version;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "households")
public class Household {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Version
    private long version;

    @Column(name = "household_code", nullable = false, unique = true, length = 32)
    private String householdCode;

    @Column(name = "name", nullable = false, length = 120)
    private String name;

    @Column(name = "address", nullable = false, length = 255)
    private String address;

    @Column(name = "district", nullable = false, length = 80)
    private String district;

    @Column(name = "members_count", nullable = false)
    private Integer membersCount = 1;

    @Column(name = "email", length = 150)
    private String email;

    @Column(name = "joined_date", nullable = false)
    private LocalDate joinedDate;

    @Column(name = "total_points_earned", nullable = false, precision = 12, scale = 2)
    private BigDecimal totalPointsEarned = scale(BigDecimal.ZERO);

    @Column(name = "points_redeemed", nullable = false, precision = 12, scale = 2)
    private BigDecimal pointsRedeemed = scale(BigDecimal.ZERO);

    @Column(name = "total_weight_kg", nullable = false, precision = 12, scale = 2)
    private BigDecimal totalWeightKg = scale(BigDecimal.ZERO);

    @Column(name = "total_co2_saved_kg", nullable = false, precision = 12, scale = 2)
    private BigDecimal totalCo2SavedKg = scale(BigDecimal.ZERO);

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @OneToMany(mappedBy = "household", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<RecyclingEvent> recyclingEvents = new ArrayList<>();

    @OneToMany(mappedBy = "household", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<RewardRedemption> redemptions = new ArrayList<>();

    protected Household() {
    }

    public Household(String householdCode, String name, String address, String district,
                     Integer membersCount, String email, LocalDate joinedDate) {
        this.householdCode = householdCode;
        this.name = name;
        this.address = address;
        this.district = district;
        this.membersCount = membersCount == null || membersCount < 1 ? 1 : membersCount;
        this.email = email;
        this.joinedDate = joinedDate == null ? LocalDate.now() : joinedDate;
        this.totalPointsEarned = scale(BigDecimal.ZERO);
        this.pointsRedeemed = scale(BigDecimal.ZERO);
        this.totalWeightKg = scale(BigDecimal.ZERO);
        this.totalCo2SavedKg = scale(BigDecimal.ZERO);
        this.createdAt = LocalDateTime.now();
    }

    public BigDecimal getAvailablePoints() {
        return scale(totalPointsEarned.subtract(pointsRedeemed));
    }

    public EcoTier getTier() {
        return EcoTier.fromPoints(totalPointsEarned);
    }

    public void applyEventTotals(RecyclingEvent event) {
        this.totalPointsEarned = scale(this.totalPointsEarned.add(event.getEcoPoints()));
        this.totalWeightKg = scale(this.totalWeightKg.add(event.getWeightKg()));
        this.totalCo2SavedKg = scale(this.totalCo2SavedKg.add(event.getCo2SavedKg()));
    }

    public void revertEventTotals(RecyclingEvent event) {
        this.totalPointsEarned = scale(this.totalPointsEarned.subtract(event.getEcoPoints()).max(BigDecimal.ZERO));
        this.totalWeightKg = scale(this.totalWeightKg.subtract(event.getWeightKg()).max(BigDecimal.ZERO));
        this.totalCo2SavedKg = scale(this.totalCo2SavedKg.subtract(event.getCo2SavedKg()).max(BigDecimal.ZERO));
    }

    public void addRedeemedPoints(BigDecimal points) {
        this.pointsRedeemed = scale(this.pointsRedeemed.add(points));
    }

    private static BigDecimal scale(BigDecimal value) {
        return value.setScale(2, RoundingMode.HALF_UP);
    }

    public Long getId() {
        return id;
    }

    public String getHouseholdCode() {
        return householdCode;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getDistrict() {
        return district;
    }

    public void setDistrict(String district) {
        this.district = district;
    }

    public Integer getMembersCount() {
        return membersCount;
    }

    public void setMembersCount(Integer membersCount) {
        this.membersCount = membersCount;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public LocalDate getJoinedDate() {
        return joinedDate;
    }

    public BigDecimal getTotalPointsEarned() {
        return totalPointsEarned;
    }

    public BigDecimal getPointsRedeemed() {
        return pointsRedeemed;
    }

    public BigDecimal getTotalWeightKg() {
        return totalWeightKg;
    }

    public BigDecimal getTotalCo2SavedKg() {
        return totalCo2SavedKg;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public List<RecyclingEvent> getRecyclingEvents() {
        return recyclingEvents;
    }

    public List<RewardRedemption> getRedemptions() {
        return redemptions;
    }
}
