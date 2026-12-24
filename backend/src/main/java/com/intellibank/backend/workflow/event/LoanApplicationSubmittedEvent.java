
package com.intellibank.backend.workflow.event;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record LoanApplicationSubmittedEvent(
        Long loanId,
        Long customerId,
        String customerEmail,
        String loanType,
        BigDecimal loanAmount,
        LocalDateTime applicationDate
) {
}
