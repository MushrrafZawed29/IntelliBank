
package com.intellibank.backend.workflow.repository;

import com.intellibank.backend.workflow.entity.WorkflowExecution;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface WorkflowExecutionRepository
        extends JpaRepository<WorkflowExecution, Long> {

    List<WorkflowExecution> findByWorkflowTypeOrderByCreatedAtDesc(
            String workflowType);

    List<WorkflowExecution> findByReferenceIdOrderByCreatedAtDesc(
            Long referenceId);

    List<WorkflowExecution> findByStatusOrderByCreatedAtDesc(
            String status);
}
