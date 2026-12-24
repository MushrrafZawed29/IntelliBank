
package com.intellibank.backend.ai;

import com.intellibank.backend.dto.AiChatResponse;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class BankingAssistantService {

    private static final Logger logger =
            LoggerFactory.getLogger(BankingAssistantService.class);

    private final RestClient restClient;
    private final String apiKey;
    private final String model;

    public BankingAssistantService(
            @Value("${gemini.api.key:}") String apiKey,
            @Value("${gemini.api.model:gemini-3.5-flash-lite}") String model) {

        this.restClient = RestClient.create();
        this.apiKey = apiKey;
        this.model = model;
    }

    public AiChatResponse processMessage(String message) {

        String category = detectCategory(message);

        if (apiKey == null || apiKey.isBlank()) {
            logger.error("Gemini API key is missing.");

            return new AiChatResponse(
                    message,
                    "AI service configuration is missing. Please contact the administrator.",
                    category,
                    "GOOGLE_GEMINI"
            );
        }

        try {

            String url =
                    "https://generativelanguage.googleapis.com/v1beta/models/"
                    + model + ":generateContent";

            String systemInstruction = """
                    You are IntelliBank AI, a professional banking assistant.

                    Your responsibilities:
                    1. Answer banking questions clearly and professionally.
                    2. Explain accounts, deposits, withdrawals, transfers,
                       loans, KYC, transactions and complaints.
                    3. Give step-by-step guidance when needed.
                    4. Never invent customer balances, transactions,
                       loan approvals or account information.
                    5. Never claim that you accessed private banking accounts.
                    6. Never ask for passwords, OTPs, JWT tokens,
                       PAN or Aadhaar numbers.
                    7. Identify demo banking features when relevant.
                    8. If you do not know something, say so honestly.

                    Keep answers helpful, simple and concise.
                    """;

            Map<String, Object> requestBody = Map.of(
                    "systemInstruction",
                    Map.of(
                            "parts",
                            List.of(
                                    Map.of("text", systemInstruction)
                            )
                    ),
                    "contents",
                    List.of(
                            Map.of(
                                    "role", "user",
                                    "parts", List.of(
                                            Map.of("text", message)
                                    )
                            )
                    ),
                    "generationConfig",
                    Map.of(
                            "temperature", 0.4,
                            "maxOutputTokens", 800
                    )
            );

            Map<?, ?> response = restClient.post()
                    .uri(url)
                    .header("x-goog-api-key", apiKey)
                    .header("Content-Type", "application/json")
                    .body(requestBody)
                    .retrieve()
                    .body(Map.class);

            String assistantResponse = extractResponseText(response);

            return new AiChatResponse(
                    message,
                    assistantResponse,
                    category,
                    "GOOGLE_GEMINI"
            );

        } catch (RestClientResponseException exception) {

            String details = exception.getResponseBodyAsString();

            if (details.length() > 1200) {
                details = details.substring(0, 1200);
            }

            logger.error(
                    "Gemini API HTTP error: status={}, details={}",
                    exception.getStatusCode().value(),
                    details
            );

            return unavailableResponse(message, category);

        } catch (RestClientException exception) {

            logger.error(
                    "Gemini connection error: {}",
                    exception.getMessage()
            );

            return unavailableResponse(message, category);

        } catch (IllegalStateException exception) {

            logger.error(
                    "Gemini response parsing error: {}",
                    exception.getMessage()
            );

            return unavailableResponse(message, category);
        }
    }

    private AiChatResponse unavailableResponse(
            String message, String category) {

        return new AiChatResponse(
                message,
                "Sorry, IntelliBank AI is temporarily unavailable. Please try again later.",
                category,
                "GOOGLE_GEMINI"
        );
    }

    private String extractResponseText(Map<?, ?> response) {

        if (response == null) {
            throw new IllegalStateException("Empty Gemini response");
        }

        Object candidatesObject = response.get("candidates");

        if (!(candidatesObject instanceof List<?> candidates)
                || candidates.isEmpty()) {
            throw new IllegalStateException("No Gemini candidates returned");
        }

        if (!(candidates.get(0) instanceof Map<?, ?> candidate)) {
            throw new IllegalStateException("Invalid Gemini candidate");
        }

        if (!(candidate.get("content") instanceof Map<?, ?> content)) {
            throw new IllegalStateException("Invalid Gemini content");
        }

        if (!(content.get("parts") instanceof List<?> parts)
                || parts.isEmpty()) {
            throw new IllegalStateException("No Gemini response parts");
        }

        StringBuilder answer = new StringBuilder();

        for (Object item : parts) {
            if (item instanceof Map<?, ?> part
                    && part.get("text") instanceof String text
                    && !text.isBlank()) {

                if (!answer.isEmpty()) {
                    answer.append("\n");
                }

                answer.append(text);
            }
        }

        if (answer.isEmpty()) {
            throw new IllegalStateException("Gemini returned no text");
        }

        return answer.toString();
    }

    private String detectCategory(String message) {

        String input = message.toLowerCase(Locale.ROOT).trim();

        if (containsAny(input, "hello", "hi", "hey", "good morning")) {
            return "GREETING";
        }

        if (containsAny(input, "balance", "account balance")) {
            return "ACCOUNT";
        }

        if (containsAny(input, "deposit", "add money")) {
            return "DEPOSIT";
        }

        if (containsAny(input, "withdraw", "withdrawal")) {
            return "WITHDRAWAL";
        }

        if (containsAny(input, "transfer", "send money")) {
            return "TRANSFER";
        }

        if (containsAny(input, "loan", "emi", "interest rate")) {
            return "LOAN";
        }

        if (containsAny(input, "kyc", "pan", "aadhaar", "passport")) {
            return "KYC";
        }

        if (containsAny(input, "complaint", "problem", "issue", "support")) {
            return "COMPLAINT";
        }

        if (containsAny(input, "transaction history",
                "transactions", "payment history")) {
            return "TRANSACTION_HISTORY";
        }

        if (containsAny(input, "password", "login", "forgot password")) {
            return "AUTHENTICATION";
        }

        return "GENERAL";
    }

    private boolean containsAny(String input, String... keywords) {

        for (String keyword : keywords) {
            if (input.contains(keyword)) {
                return true;
            }
        }

        return false;
    }
}
