package com.example.animed.service.giga;

import chat.giga.client.GigaChatClient;
import chat.giga.client.auth.AuthClient;
import chat.giga.client.auth.AuthClientBuilder;
import chat.giga.model.Scope;
import org.springframework.stereotype.Service;

@Service
public class GigaChatClientFactory {

    private final GigaChatProperties properties;
    private volatile GigaChatClient client;

    public GigaChatClientFactory(GigaChatProperties properties) {
        this.properties = properties;
    }

    public GigaChatClient getClient() {
        if (client == null) {
            synchronized (this) {
                if (client == null) {
                    client = buildClient();
                }
            }
        }
        return client;
    }

    private GigaChatClient buildClient() {
        if (properties.getAuthKey() == null || properties.getAuthKey().isBlank()) {
            throw new IllegalStateException("GigaChat auth key is not configured");
        }

        Scope scope = Scope.valueOf(properties.getScope());

        AuthClient authClient = AuthClient.builder()
                .withOAuth(AuthClientBuilder.OAuthBuilder.builder()
                        .scope(scope)
                        .authKey(properties.getAuthKey())
                        .build())
                .build();

        return GigaChatClient.builder()
                .verifySslCerts(properties.isVerifySslCerts())
                .authClient(authClient)
                .build();
    }
}

