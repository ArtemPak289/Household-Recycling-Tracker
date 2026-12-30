package com.ecopoints.tracker.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Entity
@Table(name = "reward_items")
public class RewardItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Version
    private long version;

    @Column(name = "title", nullable = false, length = 120)
    private String title;

    @Column(name = "description", nullable = false, length = 300)
    private String description;

    @Column(name = "category", nullable = false, length = 50)
    private String category;

    @Column(name = "points_cost", nullable = false, precision = 12, scale = 2)
    private BigDecimal pointsCost;

    @Column(name = "stock", nullable = false)
    private Integer stock;

    @Column(name = "badge_icon", nullable = false, length = 40)
    private String badgeIcon;

    @Column(name = "active", nullable = false)
    private Boolean active = true;

    protected RewardItem() {
    }

    public RewardItem(String title, String description, String category,
                      BigDecimal pointsCost, Integer stock, String badgeIcon) {
        this.title = title;
        this.description = description;
        this.category = category;
        this.pointsCost = pointsCost.setScale(2, RoundingMode.HALF_UP);
        this.stock = stock;
        this.badgeIcon = badgeIcon;
        this.active = true;
    }

    public void decrementStock() {
        if (this.stock <= 0) {
            throw new IllegalStateException("Reward item is out of stock");
        }
        this.stock = this.stock - 1;
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public String getCategory() {
        return category;
    }

    public BigDecimal getPointsCost() {
        return pointsCost;
    }

    public Integer getStock() {
        return stock;
    }

    public String getBadgeIcon() {
        return badgeIcon;
    }

    public Boolean getActive() {
        return active;
    }
}
