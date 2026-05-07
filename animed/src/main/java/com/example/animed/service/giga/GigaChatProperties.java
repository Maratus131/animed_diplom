package com.example.animed.service.giga;

import chat.giga.model.ModelName;
import chat.giga.model.Scope;
import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Getter
@Setter
@Component
@ConfigurationProperties(prefix = "app.gigachat")
public class GigaChatProperties {

    private String authKey;
    private String model = ModelName.GIGA_CHAT_MAX;
    private String scope = Scope.GIGACHAT_API_PERS.name();
    private boolean verifySslCerts = false;
}

