package com.ecopoints.tracker.controller;

import com.ecopoints.tracker.dto.CommunityReportResponse;
import com.ecopoints.tracker.service.ReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/reports")
@Tag(name = "Reports & Analytics", description = "Community summary metrics, leaderboard, trends, and CSV exports")
public class ReportController {

    private static final MediaType TEXT_CSV_UTF8 = MediaType.parseMediaType("text/csv; charset=UTF-8");

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping("/summary")
    @Operation(summary = "Build community recycling analytics summary and leaderboard")
    public CommunityReportResponse getSummary() {
        return reportService.buildSummary();
    }

    @GetMapping(value = "/export/households.csv", produces = "text/csv")
    @Operation(summary = "Export all households and totals as CSV")
    public ResponseEntity<String> exportHouseholdsCsv() {
        return ResponseEntity.ok()
                .contentType(TEXT_CSV_UTF8)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"ecopoints-households.csv\"")
                .body(reportService.exportHouseholdsCsv());
    }

    @GetMapping(value = "/export/events.csv", produces = "text/csv")
    @Operation(summary = "Export all recycling events as CSV")
    public ResponseEntity<String> exportEventsCsv() {
        return ResponseEntity.ok()
                .contentType(TEXT_CSV_UTF8)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"ecopoints-events.csv\"")
                .body(reportService.exportEventsCsv());
    }
}
