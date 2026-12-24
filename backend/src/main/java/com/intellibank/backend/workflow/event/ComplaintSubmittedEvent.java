
package com.intellibank.backend.workflow.event;

import java.time.LocalDateTime;

public record ComplaintSubmittedEvent(
        Long complaintId,
        Long customerId,
        String subject,
        String category,
        LocalDateTime submittedAt
) {
}
