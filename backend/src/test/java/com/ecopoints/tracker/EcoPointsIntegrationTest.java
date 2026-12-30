package com.ecopoints.tracker;

import com.ecopoints.tracker.model.RewardItem;
import com.ecopoints.tracker.repository.RewardItemRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.Test;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.hamcrest.Matchers.closeTo;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.startsWith;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class EcoPointsIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private RewardItemRepository rewardItemRepository;

    @Autowired
    private EntityManager entityManager;

    @Test
    void cannotSellTheLastItemTwice() {
        RewardItem stale = rewardItemRepository.saveAndFlush(
                new RewardItem("Last pass", "Coffee", "Dining", BigDecimal.TEN, 1, "coffee"));
        entityManager.clear();
        RewardItem current = rewardItemRepository.findById(stale.getId()).orElseThrow();
        current.decrementStock();
        rewardItemRepository.flush();
        entityManager.clear();

        stale.decrementStock();
        assertThrows(OptimisticLockingFailureException.class, () -> rewardItemRepository.saveAndFlush(stale));
    }

    @Test
    void supportsHouseholdRegistrationValidationAndDuplicateProtection() throws Exception {
        // Explicit code
        mockMvc.perform(post("/api/v1/households")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "householdCode": "hh-200",
                                  "name": "Solaris Family",
                                  "address": "10 Sun Street",
                                  "district": "Greenwood",
                                  "membersCount": 4,
                                  "email": "solaris@example.com"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.householdCode").value("HH-200"))
                .andExpect(jsonPath("$.tier").value("SEEDLING"));

        // Duplicate code -> 409 Conflict
        mockMvc.perform(post("/api/v1/households")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "householdCode": "HH-200",
                                  "name": "Duplicate Family",
                                  "address": "12 Sun Street"
                                }
                                """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409));

        // Auto-generated code
        mockMvc.perform(post("/api/v1/households")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "AutoCode Home",
                                  "address": "55 Pine Road",
                                  "district": "Oakridge"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.householdCode").value("HH-201"))
                .andExpect(jsonPath("$.membersCount").value(1));

        // Validation error -> 400 Bad Request
        mockMvc.perform(post("/api/v1/households")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "",
                                  "address": "99 Missing Name Ave"
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.name").exists());
    }

    @Test
    void logsEventsUpdatesTotalsGeneratesReportsAndExportsCsv() throws Exception {
        long householdId = createHousehold("Greenwood Test", "14 Maple Lane", "Greenwood");
        long lowerHouseholdId = createHousehold("Low Score Test", "99 Quiet Lane", "Oakridge");
        String today = LocalDate.now().toString();

        // Low score household: PAPER 2 kg -> 20 pts
        mockMvc.perform(post("/api/v1/events")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "householdId": %d,
                                  "material": "PAPER",
                                  "weightKg": 2.0,
                                  "eventDate": "%s"
                                }
                                """.formatted(lowerHouseholdId, today)))
                .andExpect(status().isCreated());

        // PLASTIC 10 kg -> 150 pts, 15 kg CO2
        mockMvc.perform(post("/api/v1/events")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "householdId": %d,
                                  "material": "PLASTIC",
                                  "weightKg": 10.0,
                                  "eventDate": "%s",
                                  "notes": "Bottles"
                                }
                                """.formatted(householdId, today)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.ecoPoints").value(closeTo(150.0, 0.01)))
                .andExpect(jsonPath("$.co2SavedKg").value(closeTo(15.0, 0.01)));

        // ELECTRONICS 2 kg -> 60 pts, 11 kg CO2 (total 210 pts -> SPROUT tier)
        mockMvc.perform(post("/api/v1/events")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "householdId": %d,
                                  "material": "ELECTRONICS",
                                  "weightKg": 2.0,
                                  "eventDate": "%s",
                                  "notes": "Old router"
                                }
                                """.formatted(householdId, today)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.ecoPoints").value(closeTo(60.0, 0.01)))
                .andExpect(jsonPath("$.co2SavedKg").value(closeTo(11.0, 0.01)));

        // Verify household detail totals & tier
        mockMvc.perform(get("/api/v1/households/{id}", householdId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.household.totalPointsEarned").value(closeTo(210.0, 0.01)))
                .andExpect(jsonPath("$.household.totalWeightKg").value(closeTo(12.0, 0.01)))
                .andExpect(jsonPath("$.household.totalCo2SavedKg").value(closeTo(26.0, 0.01)))
                .andExpect(jsonPath("$.household.tier").value("SPROUT"))
                .andExpect(jsonPath("$.events", hasSize(2)));

        // Verify community summary
        mockMvc.perform(get("/api/v1/reports/summary"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalHouseholds").value(2))
                .andExpect(jsonPath("$.totalEvents").value(3))
                .andExpect(jsonPath("$.totalWeightKg").value(closeTo(14.0, 0.01)))
                .andExpect(jsonPath("$.totalPointsEarned").value(closeTo(230.0, 0.01)))
                .andExpect(jsonPath("$.totalCo2SavedKg").value(closeTo(27.8, 0.01)))
                .andExpect(jsonPath("$.topHousehold.name").value("Greenwood Test"))
                .andExpect(jsonPath("$.leaderboard[0].name").value("Greenwood Test"))
                .andExpect(jsonPath("$.leaderboard[1].name").value("Low Score Test"))
                .andExpect(jsonPath("$.materialBreakdown", hasSize(3)))
                .andExpect(jsonPath("$.monthlyTrend", hasSize(6)));

        // Verify households default sort is highest points first
        mockMvc.perform(get("/api/v1/households"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Greenwood Test"))
                .andExpect(jsonPath("$[1].name").value("Low Score Test"));

        // Verify CSV exports
        mockMvc.perform(get("/api/v1/reports/export/households.csv"))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Type", containsString("text/csv")))
                .andExpect(header().string("Content-Disposition", containsString("ecopoints-households.csv")))
                .andExpect(content().string(containsString("Greenwood Test")));

        mockMvc.perform(get("/api/v1/reports/export/events.csv"))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Type", containsString("text/csv")))
                .andExpect(header().string("Content-Disposition", containsString("ecopoints-events.csv")))
                .andExpect(content().string(containsString("E-Waste")));
    }

    @Test
    void enforcesRewardRedemptionAndEventDeletionRules() throws Exception {
        long householdId = createHousehold("Rivera Test", "88 Canal Street", "Riverside");

        // Log 10 kg PLASTIC -> 150 pts
        MvcResult eventResult = mockMvc.perform(post("/api/v1/events")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "householdId": %d,
                                  "material": "PLASTIC",
                                  "weightKg": 10.0
                                }
                                """.formatted(householdId)))
                .andExpect(status().isCreated())
                .andReturn();
        long plasticEventId = objectMapper.readTree(eventResult.getResponse().getContentAsString()).get("id").asLong();

        // Log 5 kg PAPER -> 50 pts (total 200 pts)
        MvcResult paperResult = mockMvc.perform(post("/api/v1/events")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "householdId": %d,
                                  "material": "PAPER",
                                  "weightKg": 5.0
                                }
                                """.formatted(householdId)))
                .andExpect(status().isCreated())
                .andReturn();
        long paperEventId = objectMapper.readTree(paperResult.getResponse().getContentAsString()).get("id").asLong();

        RewardItem coffee = rewardItemRepository.save(
                new RewardItem("Coffee Pass", "Reusable cup coffee", "Dining", new BigDecimal("120"), 5, "coffee"));
        RewardItem kit = rewardItemRepository.save(
                new RewardItem("Compost Kit", "Starter kit", "Home", new BigDecimal("500"), 3, "leaf"));

        // Redeem affordable reward -> 201 Created with ECO- voucher
        mockMvc.perform(post("/api/v1/rewards/{id}/redeem", coffee.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"householdId\": " + householdId + "}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.voucherCode", startsWith("ECO-")))
                .andExpect(jsonPath("$.pointsSpent").value(closeTo(120.0, 0.01)));

        // Verify stock decremented and availablePoints updated (200 - 120 = 80)
        RewardItem updatedCoffee = rewardItemRepository.findById(coffee.getId()).orElseThrow();
        assertEquals(4, updatedCoffee.getStock());
        mockMvc.perform(get("/api/v1/households/{id}", householdId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.household.availablePoints").value(closeTo(80.0, 0.01)))
                .andExpect(jsonPath("$.household.pointsRedeemed").value(closeTo(120.0, 0.01)))
                .andExpect(jsonPath("$.redemptions", hasSize(1)));

        // Redeem unaffordable reward -> 422 Unprocessable Entity
        mockMvc.perform(post("/api/v1/rewards/{id}/redeem", kit.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"householdId\": " + householdId + "}"))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.status").value(422));

        // Deleting plastic event (150 pts) would leave 50 < 120 redeemed -> 409 Conflict
        mockMvc.perform(delete("/api/v1/events/{id}", plasticEventId))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409));

        // Deleting paper event (50 pts) leaves 150 >= 120 redeemed -> 204 No Content
        mockMvc.perform(delete("/api/v1/events/{id}", paperEventId))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/v1/households/{id}", householdId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.household.totalPointsEarned").value(closeTo(150.0, 0.01)))
                .andExpect(jsonPath("$.household.availablePoints").value(closeTo(30.0, 0.01)));
    }

    @Test
    void exposesMaterialCatalogAndOpenApiSpec() throws Exception {
        mockMvc.perform(get("/api/v1/materials"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(8)));

        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.openapi").exists());
    }

    private long createHousehold(String name, String address, String district) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/households")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "%s",
                                  "address": "%s",
                                  "district": "%s",
                                  "membersCount": 3
                                }
                                """.formatted(name, address, district)))
                .andExpect(status().isCreated())
                .andReturn();
        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        return json.get("id").asLong();
    }
}
