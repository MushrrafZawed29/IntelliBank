
package com.intellibank.backend.workflow.listener;

import com.intellibank.backend.workflow.event.ComplaintSubmittedEvent;
import com.intellibank.backend.workflow.entity.WorkflowExecution;
import com.intellibank.backend.workflow.service.WorkflowExecutionService;

import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class ComplaintWorkflowListener {

    private final WorkflowExecutionService workflowService;

    public ComplaintWorkflowListener(
            WorkflowExecutionService workflowService) {
        this.workflowService = workflowService;
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void handleComplaint(ComplaintSubmittedEvent event) {

        WorkflowExecution execution = workflowService.createWorkflow(
                "COMPLAINT",
                event.complaintId(),
                "Complaint received. Starting automated workflow."
        );

        workflowService.completeWorkflow(
                execution.getId(),
                "Complaint workflow completed successfully."
        );
    }
}
