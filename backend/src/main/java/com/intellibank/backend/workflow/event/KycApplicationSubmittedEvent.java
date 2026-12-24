package com.intellibank.backend.workflow.event;

import java.time.LocalDateTime;

public record KycApplicationSubmittedEvent(
        Long kycId,
        Long customerId,
        String documentType,
        LocalDateTime submissionDate
) {
}