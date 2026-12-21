package com.ecopoints.tracker.controller;

import com.ecopoints.tracker.dto.MaterialInfoDto;
import com.ecopoints.tracker.model.MaterialType;
import com.ecopoints.tracker.service.DtoMapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Arrays;
import java.util.List;

@RestController
@RequestMapping("/api/v1/materials")
@Tag(name = "Materials", description = "Recyclable material catalog with EcoPoints and CO2 savings rates")
public class MaterialController {

    @GetMapping
    @Operation(summary = "List supported recyclable materials and scoring rates")
    public List<MaterialInfoDto> listMaterials() {
        return Arrays.stream(MaterialType.values())
                .map(DtoMapper::toMaterialInfo)
                .toList();
    }
}
