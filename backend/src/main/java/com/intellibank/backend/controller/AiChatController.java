
package com.intellibank.backend.controller;

import com.intellibank.backend.ai.BankingAssistantService;
import com.intellibank.backend.dto.AiChatRequest;
import com.intellibank.backend.dto.AiChatResponse;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@RestController
@RequestMapping("/api/ai")
public class AiChatController {

    private final BankingAssistantService bankingAssistantService;

    public AiChatController(
            BankingAssistantService bankingAssistantService) {
        this.bankingAssistantService = bankingAssistantService;
    }

    @PostMapping("/chat")
    public ResponseEntity<AiChatResponse> chat(
            Principal principal,
            @Valid @RequestBody AiChatRequest request) {

        AiChatResponse response =
                bankingAssistantService.processMessage(
                        request.getMessage());

        return ResponseEntity.ok(response);
    }
}
