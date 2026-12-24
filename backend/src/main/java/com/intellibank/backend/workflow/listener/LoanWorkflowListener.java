
package com.intellibank.backend.workflow.listener;

import com.intellibank.backend.workflow.event.LoanApplicationSubmittedEvent;
import com.intellibank.backend.workflow.entity.WorkflowExecution;
import com.intellibank.backend.workflow.service.WorkflowExecutionService;

import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class LoanWorkflowListener {

    private final WorkflowExecutionService workflowService;

    public LoanWorkflowListener(
            WorkflowExecutionService workflowService) {
        this.workflowService = workflowService;
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void handleLoanApplication(
            LoanApplicationSubmittedEvent event) {

        WorkflowExecution execution = workflowService.createWorkflow(
                "LOAN_APPLICATION",
                event.loanId(),
                "Loan application received. Starting automated workflow."
        );

        workflowService.completeWorkflow(
                execution.getId(),
                "Loan application workflow completed successfully."
        );
    }
}
