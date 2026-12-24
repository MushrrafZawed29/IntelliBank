
package com.intellibank.backend.workflow.service;

import com.intellibank.backend.workflow.entity.WorkflowExecution;
import com.intellibank.backend.workflow.repository.WorkflowExecutionRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Propagation;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class WorkflowExecutionService {

    private final WorkflowExecutionRepository repository;

    public WorkflowExecutionService(
            WorkflowExecutionRepository repository) {
        this.repository = repository;
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public WorkflowExecution createWorkflow(
            String workflowType,
            Long referenceId,
            String message) {

        WorkflowExecution execution = new WorkflowExecution();

        execution.setWorkflowType(workflowType);
        execution.setReferenceId(referenceId);
        execution.setStatus("PENDING");
        execution.setMessage(message);
        execution.setCreatedAt(LocalDateTime.now());

        return repository.save(execution);
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public WorkflowExecution completeWorkflow(
            Long workflowId,
            String message) {

        WorkflowExecution execution = repository.findById(workflowId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Workflow execution not found: " + workflowId));

        execution.setStatus("COMPLETED");
        execution.setMessage(message);
        execution.setProcessedAt(LocalDateTime.now());

        return repository.save(execution);
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public WorkflowExecution failWorkflow(
            Long workflowId,
            String message) {

        WorkflowExecution execution = repository.findById(workflowId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Workflow execution not found: " + workflowId));

        execution.setStatus("FAILED");
        execution.setMessage(message);
        execution.setProcessedAt(LocalDateTime.now());

        return repository.save(execution);
    }

    @Transactional(readOnly = true)
    public List<WorkflowExecution> getAllWorkflows() {
        return repository.findAll();
    }
}
