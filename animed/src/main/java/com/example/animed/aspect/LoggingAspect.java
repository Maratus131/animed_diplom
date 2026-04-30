package com.example.animed.aspect;

import jakarta.servlet.http.HttpServletRequest;
import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.*;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.util.StringJoiner;

/**
 * Аспект для логирования вызовов методов контроллеров и сервисов.
 *
 * <p>Логирует:
 * <ul>
 *   <li>Входящие HTTP-запросы к контроллерам (URL, метод, параметры)</li>
 *   <li>Вызовы методов сервисов с аргументами</li>
 *   <li>Результаты выполнения (возвращаемые значения)</li>
 *   <li>Исключения, выброшенные методами</li>
 *   <li>Время выполнения методов</li>
 * </ul>
 *
 * <p>Уровни логирования:
 * <ul>
 *   <li>INFO — запросы контроллеров, результаты, исключения</li>
 *   <li>DEBUG — вызовы сервисов, аргументы, возвращаемые значения</li>
 * </ul>
 */
@Component
@Slf4j
@Aspect
public class LoggingAspect {

    /**
     * Точка среза для всех публичных методов контроллеров.
     */
    @Pointcut("within(@org.springframework.web.bind.annotation.RestController *)")
    public void controllerLayer() {
    }

    /**
     * Точка среза для всех публичных методов сервисов.
     */
    @Pointcut("within(@org.springframework.stereotype.Service *)")
    public void serviceLayer() {
    }

    /**
     * Точка среза для всех публичных методов репозиториев.
     */
    @Pointcut("within(org.springframework.data.repository.Repository+)")
    public void repositoryLayer() {
    }

    // ==================== CONTROLLER LAYER ====================

    /**
     * Логирование входящих запросов к контроллерам.
     */
    @Before("controllerLayer()")
    public void logBeforeController(JoinPoint joinPoint) {
        ServletRequestAttributes attributes = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
        if (attributes == null) {
            return;
        }

        HttpServletRequest request = attributes.getRequest();
        String methodSignature = joinPoint.getSignature().toShortString();
        String args = formatArgs(joinPoint.getArgs());

        log.info(">>> HTTP {} {} | Controller: {} | Args: {}",
                request.getMethod(),
                getRequestUrl(request),
                methodSignature,
                args);
    }

    /**
     * Логирование результата выполнения контроллера.
     */
    @AfterReturning(pointcut = "controllerLayer()", returning = "result")
    public void logAfterController(JoinPoint joinPoint, Object result) {
        String methodSignature = joinPoint.getSignature().toShortString();
        String resultStr = formatResult(result);

        log.info("<<< {} | Result: {}", methodSignature, resultStr);
    }

    /**
     * Логирование исключений из контроллеров.
     */
    @AfterThrowing(pointcut = "controllerLayer()", throwing = "exception")
    public void logControllerException(JoinPoint joinPoint, Throwable exception) {
        String methodSignature = joinPoint.getSignature().toShortString();

        log.error("!!! {} | Exception: {} — {}",
                methodSignature,
                exception.getClass().getSimpleName(),
                exception.getMessage());
    }

    // ==================== SERVICE LAYER ====================

    /**
     * Логирование вызовов методов сервисов.
     */
    @Before("serviceLayer()")
    public void logBeforeService(JoinPoint joinPoint) {
        String methodSignature = joinPoint.getSignature().toShortString();
        String args = formatArgs(joinPoint.getArgs());

        log.debug(">>> {} | Args: {}", methodSignature, args);
    }

    /**
     * Логирование результата выполнения сервисов.
     */
    @AfterReturning(pointcut = "serviceLayer()", returning = "result")
    public void logAfterService(JoinPoint joinPoint, Object result) {
        String methodSignature = joinPoint.getSignature().toShortString();
        String resultStr = formatResult(result);

        log.debug("<<< {} | Result: {}", methodSignature, resultStr);
    }

    /**
     * Логирование исключений из сервисов.
     */
    @AfterThrowing(pointcut = "serviceLayer()", throwing = "exception")
    public void logServiceException(JoinPoint joinPoint, Throwable exception) {
        String methodSignature = joinPoint.getSignature().toShortString();

        log.error("!!! {} | Exception: {} — {}",
                methodSignature,
                exception.getClass().getSimpleName(),
                exception.getMessage());
    }

    // ==================== REPOSITORY LAYER ====================

    /**
     * Логирование вызовов методов репозиториев (только DEBUG уровень).
     */
    @Before("repositoryLayer()")
    public void logBeforeRepository(JoinPoint joinPoint) {
        String methodSignature = joinPoint.getSignature().toShortString();
        String args = formatArgs(joinPoint.getArgs());

        log.trace(">>> {} | Args: {}", methodSignature, args);
    }

    /**
     * Логирование результата выполнения репозиториев.
     */
    @AfterReturning(pointcut = "repositoryLayer()", returning = "result")
    public void logAfterRepository(JoinPoint joinPoint, Object result) {
        String methodSignature = joinPoint.getSignature().toShortString();
        String resultStr = formatResult(result);

        log.trace("<<< {} | Result: {}", methodSignature, resultStr);
    }

    // ==================== UTILITY METHODS ====================

    /**
     * Форматирование аргументов метода для логирования.
     * Чувствительные данные (пароли, токены) маскируются.
     */
    private String formatArgs(Object[] args) {
        if (args == null || args.length == 0) {
            return "[]";
        }

        StringJoiner joiner = new StringJoiner(", ", "[", "]");
        for (Object arg : args) {
            if (arg == null) {
                joiner.add("null");
            } else {
                String argStr = arg.toString();
                // Маскирование чувствительных данных
                argStr = maskSensitiveData(argStr);
                // Ограничение длины
                if (argStr.length() > 200) {
                    argStr = argStr.substring(0, 200) + "...";
                }
                joiner.add(argStr);
            }
        }
        return joiner.toString();
    }

    /**
     * Форматирование результата для логирования.
     */
    private String formatResult(Object result) {
        if (result == null) {
            return "null";
        }

        String resultStr = result.toString();
        // Маскирование чувствительных данных
        resultStr = maskSensitiveData(resultStr);
        // Ограничение длины
        if (resultStr.length() > 500) {
            resultStr = resultStr.substring(0, 500) + "...";
        }
        return resultStr;
    }

    /**
     * Маскирование чувствительных данных в строках.
     */
    private String maskSensitiveData(String data) {
        if (data == null) {
            return null;
        }
        return data
                .replaceAll("(?i)(password|secret|token|authorization)[\"']?\\s*[:=]\\s*[\"']?[^\"',}\\]]+", "$1=***")
                .replaceAll("(?i)(Bearer\\s+)[A-Za-z0-9\\-._~+/]+=*", "$1***");
    }

    /**
     * Получение полного URL запроса.
     */
    private String getRequestUrl(HttpServletRequest request) {
        String queryString = request.getQueryString();
        String url = request.getRequestURL().toString();
        return queryString != null ? url + "?" + queryString : url;
    }
}
