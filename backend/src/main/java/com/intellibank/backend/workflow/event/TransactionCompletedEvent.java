
package com.intellibank.backend.workflow.event;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record TransactionCompletedEvent(
        Long transactionId,
        Long accountId,
        String transactionType,
        BigDecimal amount,
        LocalDateTime transactionDate
) {
}
