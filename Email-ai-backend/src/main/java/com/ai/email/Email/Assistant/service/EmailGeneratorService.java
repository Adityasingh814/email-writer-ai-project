package com.ai.email.Email.Assistant.service;

import com.ai.email.Email.Assistant.model.EmailRequest;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.Map;

@Service
public class EmailGeneratorService {

    private final WebClient webClient;
    @Value("${gemini.api.url}")
    private String gemini_api_url;
    @Value("${gemini.api.key}")
    private String gemini_api_key;

    public EmailGeneratorService(WebClient webClient) {
        this.webClient = webClient;
    }

    public ResponseEntity<String> generateEmailReply(EmailRequest emailRequest) {
        //build the prompt
        String prompt =  buildPrompt(emailRequest);

        //craft a request
        Map<String,Object>map = Map.of(
                "contents",new Object[]{
                        Map.of("parts",new Object[]{
                                Map.of("text",prompt)
                        })
                }
        );

        //Do request and get response
        String response = webClient.post()
                .uri(gemini_api_url)
                .header("Content-Type", "application/json")
                .header("X-goog-api-key", gemini_api_key)
                .bodyValue(map)
                .retrieve()
                .bodyToMono(String.class)
                .block();

        System.out.println("URL: " + gemini_api_url + "?key=" + gemini_api_key);
        System.out.println("Request Body: " + map);


        //Extract response and return response
        return extractResponseContent(response);
    }

    private ResponseEntity<String> extractResponseContent(String response) {
        try{
          ObjectMapper objectMapper = new ObjectMapper();
          JsonNode rootNode = objectMapper.readTree(response);
            System.out.println(rootNode.toPrettyString());
          return new ResponseEntity<>(rootNode.path("candidates")
                  .get(0)
                  .path("content")
                  .path("parts")
                  .get(0)
                  .path("text")
                  .asText(),HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>("Error in procesing request "+e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    private String buildPrompt(EmailRequest emailRequest) {
        StringBuilder prompt = new StringBuilder();
        prompt.append("Generate the professional email reply for the following email. pLease dont't generate the subject line. ");
        if(emailRequest.getTone() != null && !emailRequest.getTone().isEmpty()){
            prompt.append("Use a").append(emailRequest.getTone()).append(" tone.");
        }
        prompt.append("\nOriginal Email: \n").append(emailRequest.getEmailContent());
        return prompt.toString();
    }
}
