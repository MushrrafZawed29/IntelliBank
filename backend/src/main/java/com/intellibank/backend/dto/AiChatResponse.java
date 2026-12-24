
package com.intellibank.backend.dto;

public class AiChatResponse {

    private String userMessage;
    private String assistantResponse;
    private String category;
    private String provider;

    public AiChatResponse() {
    }

    public AiChatResponse(
            String userMessage,
            String assistantResponse,
            String category,
            String provider) {

        this.userMessage = userMessage;
        this.assistantResponse = assistantResponse;
        this.category = category;
        this.provider = provider;
    }

    public String getUserMessage() {
        return userMessage;
    }

    public void setUserMessage(String userMessage) {
        this.userMessage = userMessage;
    }

    public String getAssistantResponse() {
        return assistantResponse;
    }

    public void setAssistantResponse(String assistantResponse) {
        this.assistantResponse = assistantResponse;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getProvider() {
        return provider;
    }

    public void setProvider(String provider) {
        this.provider = provider;
    }
}
