package com.formlab.exercise.dto;

import java.util.UUID;

public record EquipmentReferenceResponse(
        UUID id,
        String name,
        String modelReference
) {
}
