package com.intellibank.backend.workflow.listener;

import com.intellibank.backend.workflow.event.KycApplicationSubmittedEvent;
import com.intellibank.backend.workflow.entity.WorkflowExecution;
import com.intellibank.backend.workflow.service.WorkflowExecutionService;

import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class KycWorkflowListener {

    private final WorkflowExecutionService workflowService;

    public KycWorkflowListener(
            WorkflowExecutionService workflowService) {
        this.workflowService = workflowService;
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void handleKycApplication(
            KycApplicationSubmittedEvent event) {

        WorkflowExecution execution = workflowService.createWorkflow(
                "KYC_APPLICATION",
                event.kycId(),
                "KYC application received. Starting automated workflow."
        );

        workflowService.completeWorkflow(
                execution.getId(),
                "KYC application workflow completed successfully."
        );
    }
}