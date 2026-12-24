
package com.intellibank.backend.workflow.controller;

import com.intellibank.backend.workflow.entity.WorkflowExecution;
import com.intellibank.backend.workflow.service.WorkflowExecutionService;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/workflows")
public class WorkflowMonitoringController {

    private final WorkflowExecutionService workflowService;

    public WorkflowMonitoringController(
            WorkflowExecutionService workflowService) {
        this.workflowService = workflowService;
    }

    // Get all workflow executions
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<WorkflowExecution> getAllWorkflows() {
        return workflowService.getAllWorkflows();
    }
}
