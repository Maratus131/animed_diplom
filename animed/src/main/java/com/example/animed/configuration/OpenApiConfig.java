package com.example.animed.configuration;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.Operation;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.media.Content;
import io.swagger.v3.oas.models.media.MediaType;
import io.swagger.v3.oas.models.responses.ApiResponse;
import io.swagger.v3.oas.models.responses.ApiResponses;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.servers.Server;
import org.springdoc.core.customizers.OperationCustomizer;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.AnnotatedElementUtils;
import org.springframework.web.method.HandlerMethod;

import java.util.List;

@Configuration
public class OpenApiConfig {

    private static final String BEARER_AUTH = "bearerAuth";

    @Bean
    public OpenAPI animedOpenApi(@Value("${app.base-url:http://localhost:8080}") String baseUrl) {
        return new OpenAPI()
                .info(new Info()
                        .title("Animed API")
                        .version("0.0.1")
                        .description("""
                                API ветеринарной клиники Animed.

                                Для защищенных эндпоинтов нажмите Authorize и передайте JWT access token в формате Bearer.
                                Роли в документации указаны так же, как они проверяются Spring Security: ADMIN, CLIENT, DOCTOR.
                                """))
                .addServersItem(new Server()
                        .url(baseUrl)
                        .description("Основной сервер приложения"))
                .components(new Components().addSecuritySchemes(BEARER_AUTH,
                        new SecurityScheme()
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")
                                .description("JWT access token, полученный после входа через /auth/login")));
    }

    @Bean
    public OperationCustomizer apiAccessOperationCustomizer() {
        return (operation, handlerMethod) -> {
            ApiAccess apiAccess = resolveApiAccess(handlerMethod);
            if (apiAccess == null) {
                apiAccess = defaultAuthenticatedAccess();
            }

            appendAccessDescription(operation, apiAccess);
            if (apiAccess.type() != ApiAccessType.PUBLIC) {
                operation.addSecurityItem(new SecurityRequirement().addList(BEARER_AUTH));
                addProblemResponse(operation, "401", "Не передан или недействителен access token");
                if (apiAccess.type() == ApiAccessType.ROLES) {
                    addProblemResponse(operation, "403", "Пользователь авторизован, но не имеет нужной роли");
                    operation.addExtension("x-required-roles", List.of(apiAccess.roles()));
                }
            }

            return operation;
        };
    }

    private ApiAccess resolveApiAccess(HandlerMethod handlerMethod) {
        ApiAccess methodAccess = AnnotatedElementUtils.findMergedAnnotation(handlerMethod.getMethod(), ApiAccess.class);
        if (methodAccess != null) {
            return methodAccess;
        }
        return AnnotatedElementUtils.findMergedAnnotation(handlerMethod.getBeanType(), ApiAccess.class);
    }

    private ApiAccess defaultAuthenticatedAccess() {
        return new ApiAccess() {
            @Override
            public Class<ApiAccess> annotationType() {
                return ApiAccess.class;
            }

            @Override
            public ApiAccessType type() {
                return ApiAccessType.AUTHENTICATED;
            }

            @Override
            public String[] roles() {
                return new String[0];
            }

            @Override
            public String note() {
                return "";
            }
        };
    }

    private void appendAccessDescription(Operation operation, ApiAccess apiAccess) {
        String accessDescription = buildAccessDescription(apiAccess);
        String currentDescription = operation.getDescription();
        if (currentDescription == null || currentDescription.isBlank()) {
            operation.setDescription(accessDescription);
            return;
        }
        operation.setDescription(currentDescription + "\n\n" + accessDescription);
    }

    private String buildAccessDescription(ApiAccess apiAccess) {
        StringBuilder description = new StringBuilder("**Доступ:** ");
        if (apiAccess.type() == ApiAccessType.PUBLIC) {
            description.append("публичный эндпоинт, токен не требуется.");
        } else if (apiAccess.type() == ApiAccessType.AUTHENTICATED) {
            description.append("требуется авторизация.");
        } else {
            description.append("требуется авторизация и одна из ролей: ")
                    .append(String.join(", ", apiAccess.roles()))
                    .append(".");
        }

        if (!apiAccess.note().isBlank()) {
            description.append(" ").append(apiAccess.note());
        }
        return description.toString();
    }

    private void addProblemResponse(Operation operation, String statusCode, String description) {
        if (operation.getResponses() == null) {
            operation.setResponses(new ApiResponses());
        }
        if (operation.getResponses().containsKey(statusCode)) {
            return;
        }
        operation.getResponses().addApiResponse(statusCode, new ApiResponse()
                .description(description)
                .content(new Content().addMediaType("application/problem+json", new MediaType())));
    }
}
