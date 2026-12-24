
package com.intellibank.backend.workflow.listener;

import com.intellibank.backend.workflow.event.TransactionCompletedEvent;
import com.intellibank.backend.workflow.entity.WorkflowExecution;
import com.intellibank.backend.workflow.service.WorkflowExecutionService;

import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class TransactionWorkflowListener {

    private final WorkflowExecutionService workflowService;

    public TransactionWorkflowListener(
            WorkflowExecutionService workflowService) {
        this.workflowService = workflowService;
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void handleTransaction(
            TransactionCompletedEvent event) {

        WorkflowExecution execution = workflowService.createWorkflow(
                "TRANSACTION_NOTIFICATION",
                event.transactionId(),
                "Transaction notification workflow started for "
                        + event.transactionType()
                        + " of amount "
                        + event.amount()
                        + " on account ID "
                        + event.accountId()
        );

        workflowService.completeWorkflow(
                execution.getId(),
                "Transaction notification workflow completed successfully."
        );
    }
}
