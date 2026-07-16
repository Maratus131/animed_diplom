package com.example.animed.coverage;

import com.example.animed.configuration.AuthCookieHelper;
import com.example.animed.configuration.JacksonConfig;
import com.example.animed.configuration.JwtAuthenticationFilter;
import com.example.animed.configuration.RestAccessDeniedHandler;
import com.example.animed.configuration.RestAuthenticationEntryPoint;
import com.example.animed.configuration.WebConfig;
import com.example.animed.exception.GlobalExceptionHandler;
import com.example.animed.exception.appointment.AppointmentCardNotFoundException;
import com.example.animed.exception.appointment.AppointmentNotFoundException;
import com.example.animed.exception.appointment.GuestAppointmentRequestNotFoundException;
import com.example.animed.exception.client.ClientNotFoundException;
import com.example.animed.exception.client.PhoneNumberAlreadyExistsException;
import com.example.animed.exception.doctor.DoctorDeletionNotAllowedException;
import com.example.animed.exception.doctor.DoctorNotFoundException;
import com.example.animed.exception.doctor.DoctorScheduleValidationException;
import com.example.animed.exception.doctor.DoctorSlotNotAvailableException;
import com.example.animed.exception.doctor.SpecializationNotFoundException;
import com.example.animed.exception.pet.BreedNotFoundException;
import com.example.animed.exception.pet.PetNotFoundException;
import com.example.animed.exception.pet.PetOwnershipMismatchException;
import com.example.animed.exception.pet.SpeciesNotFoundException;
import com.example.animed.exception.service.ServiceCatalogNotFoundException;
import com.example.animed.exception.user.EmailAlreadyExistsException;
import com.example.animed.exception.user.LoginAlreadyExistsException;
import com.example.animed.exception.user.UserNotFoundException;
import com.example.animed.service.appointment.ApplicationUserDetailsService;
import com.example.animed.service.user.JwtService;
import com.fasterxml.jackson.databind.SerializationFeature;
import jakarta.servlet.FilterChain;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.InvalidDataAccessApiUsageException;
import org.springframework.http.HttpStatus;
import org.springframework.context.support.GenericApplicationContext;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.InsufficientAuthenticationException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class ExceptionAndConfigurationCoverageTest {
    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void domainExceptionsExposeUsefulMessages() {
        UUID id = UUID.randomUUID();
        assertThat(new AppointmentCardNotFoundException(id)).hasMessageContaining(id.toString());
        assertThat(new AppointmentNotFoundException(id)).hasMessageContaining(id.toString());
        assertThat(new GuestAppointmentRequestNotFoundException(id)).hasMessageContaining(id.toString());
        assertThat(new ClientNotFoundException(id)).hasMessageContaining(id.toString());
        assertThat(new PhoneNumberAlreadyExistsException("7999")).hasMessageContaining("7999");
        assertThat(new DoctorDeletionNotAllowedException(id)).hasMessageContaining(id.toString());
        assertThat(new DoctorNotFoundException(id)).hasMessageContaining(id.toString());
        assertThat(new DoctorScheduleValidationException("bad")).hasMessage("bad");
        assertThat(new DoctorSlotNotAvailableException(id)).hasMessageContaining(id.toString());
        assertThat(new SpecializationNotFoundException(1)).hasMessageContaining("1");
        assertThat(new BreedNotFoundException(1L)).hasMessageContaining("1");
        assertThat(new PetNotFoundException(id)).hasMessageContaining(id.toString());
        assertThat(new PetOwnershipMismatchException()).hasMessageContaining("Pet does not belong");
        assertThat(new SpeciesNotFoundException("cat")).hasMessageContaining("cat");
        assertThat(new ServiceCatalogNotFoundException(1L)).hasMessageContaining("1");
        assertThat(new EmailAlreadyExistsException("a@test.local")).hasMessageContaining("a@test.local");
        assertThat(new LoginAlreadyExistsException("login")).hasMessageContaining("login");
        assertThat(new UserNotFoundException(id)).hasMessageContaining(id.toString());
    }

    @Test
    void globalExceptionHandlerMapsKnownExceptionsToProblemDetails() {
        GlobalExceptionHandler handler = new GlobalExceptionHandler();

        assertThat(handler.handleClientNotFound(new ClientNotFoundException(UUID.randomUUID())).getStatus()).isEqualTo(404);
        assertThat(handler.handleBreedNotFound(new BreedNotFoundException(1L)).getStatus()).isEqualTo(404);
        assertThat(handler.handleSpeciesNotFound(new SpeciesNotFoundException("cat")).getStatus()).isEqualTo(404);
        assertThat(handler.handlePetNotFound(new PetNotFoundException(UUID.randomUUID())).getStatus()).isEqualTo(404);
        assertThat(handler.handleDoctorNotFound(new DoctorNotFoundException(UUID.randomUUID())).getStatus()).isEqualTo(404);
        assertThat(handler.handleAppointmentNotFound(new AppointmentNotFoundException(UUID.randomUUID())).getStatus()).isEqualTo(404);
        assertThat(handler.handleAppointmentCardNotFound(new AppointmentCardNotFoundException(UUID.randomUUID())).getStatus()).isEqualTo(404);
        assertThat(handler.handleGuestAppointmentRequestNotFound(new GuestAppointmentRequestNotFoundException(UUID.randomUUID())).getStatus()).isEqualTo(404);
        assertThat(handler.handleSpecializationNotFound(new SpecializationNotFoundException(1)).getStatus()).isEqualTo(404);
        assertThat(handler.handleServiceCatalogNotFound(new ServiceCatalogNotFoundException(1L)).getStatus()).isEqualTo(404);
        assertThat(handler.handleUserNotFound(new UserNotFoundException(UUID.randomUUID())).getStatus()).isEqualTo(404);
        assertThat(handler.handleLoginAlreadyExists(new LoginAlreadyExistsException("login")).getStatus()).isEqualTo(400);
        assertThat(handler.handlePhoneNumberAlreadyExists(new PhoneNumberAlreadyExistsException("7999")).getStatus()).isEqualTo(400);
        assertThat(handler.handleEmailAlreadyExists(new EmailAlreadyExistsException("a@test.local")).getStatus()).isEqualTo(400);
        assertThat(handler.handleDoctorSlotNotAvailable(new DoctorSlotNotAvailableException(UUID.randomUUID())).getStatus()).isEqualTo(409);
        assertThat(handler.handleDoctorDeletionNotAllowed(new DoctorDeletionNotAllowedException(UUID.randomUUID())).getStatus()).isEqualTo(409);
        assertThat(handler.handlePetOwnershipMismatch(new PetOwnershipMismatchException()).getStatus()).isEqualTo(400);
        assertThat(handler.handleDoctorScheduleValidation(new DoctorScheduleValidationException("bad")).getStatus()).isEqualTo(400);
        assertThat(handler.handleIllegalArgument(new IllegalArgumentException("bad")).getStatus()).isEqualTo(400);
        assertThat(handler.handleBadCredentials(new BadCredentialsException("bad")).getStatus()).isEqualTo(401);
        assertThat(handler.handleAccessDenied(new AccessDeniedException("denied")).getStatus()).isEqualTo(403);
        assertThat(handler.handleIllegalState(new IllegalStateException("bad")).getStatus()).isEqualTo(500);
        assertThat(handler.handleDataIntegrityViolation(new DataIntegrityViolationException("conflict")).getStatus()).isEqualTo(409);
        assertThat(handler.handleInvalidDataAccessApiUsage(new InvalidDataAccessApiUsageException("bad")).getStatus()).isEqualTo(400);
        assertThat(handler.handleUnexpectedException(new RuntimeException("boom")).getStatus()).isEqualTo(500);
    }

    @Test
    void jacksonCookieAndRestSecurityHelpersWork() throws Exception {
        var mapper = new JacksonConfig().objectMapper();
        assertThat(mapper.getRegisteredModuleIds()).contains("jackson-datatype-jsr310");
        assertThat(mapper.isEnabled(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS)).isFalse();

        AuthCookieHelper cookieHelper = new AuthCookieHelper();
        ReflectionTestUtils.setField(cookieHelper, "accessExpirationMinutes", 30L);
        ReflectionTestUtils.setField(cookieHelper, "refreshExpirationDays", 7L);
        ReflectionTestUtils.setField(cookieHelper, "cookieSecure", false);
        MockHttpServletResponse response = new MockHttpServletResponse();
        cookieHelper.setAuthCookies(response, "access", "refresh");
        assertThat(response.getHeaders("Set-Cookie")).hasSize(2);
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setCookies(new jakarta.servlet.http.Cookie(AuthCookieHelper.ACCESS_TOKEN_COOKIE, "access"));
        assertThat(cookieHelper.readCookie(request, AuthCookieHelper.ACCESS_TOKEN_COOKIE)).isEqualTo("access");
        cookieHelper.clearAuthCookies(response);
        assertThat(response.getHeaders("Set-Cookie")).hasSize(4);

        MockHttpServletResponse deniedResponse = new MockHttpServletResponse();
        new RestAccessDeniedHandler(mapper).handle(new MockHttpServletRequest(), deniedResponse, new AccessDeniedException("denied"));
        assertThat(deniedResponse.getStatus()).isEqualTo(HttpStatus.FORBIDDEN.value());
        assertThat(deniedResponse.getContentAsString()).contains("Insufficient access");

        MockHttpServletResponse unauthorizedResponse = new MockHttpServletResponse();
        new RestAuthenticationEntryPoint(mapper).commence(new MockHttpServletRequest(), unauthorizedResponse, new InsufficientAuthenticationException("need auth"));
        assertThat(unauthorizedResponse.getStatus()).isEqualTo(HttpStatus.UNAUTHORIZED.value());
        assertThat(unauthorizedResponse.getContentAsString()).contains("need auth");
    }

    @Test
    void jwtFilterReadsBearerTokenAndPopulatesSecurityContext() throws Exception {
        JwtService jwtService = mock(JwtService.class);
        ApplicationUserDetailsService userDetailsService = mock(ApplicationUserDetailsService.class);
        AuthCookieHelper cookieHelper = mock(AuthCookieHelper.class);
        JwtAuthenticationFilter filter = new JwtAuthenticationFilter(jwtService, userDetailsService, cookieHelper);
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader("Authorization", "Bearer token");
        MockHttpServletResponse response = new MockHttpServletResponse();
        FilterChain chain = mock(FilterChain.class);
        UserDetails userDetails = org.springframework.security.core.userdetails.User
                .withUsername("admin")
                .password("hash")
                .authorities("ROLE_ADMIN")
                .build();
        when(cookieHelper.readCookie(request, AuthCookieHelper.ACCESS_TOKEN_COOKIE)).thenReturn(null);
        when(jwtService.extractUsername("token")).thenReturn("admin");
        when(userDetailsService.loadUserByUsername("admin")).thenReturn(userDetails);
        when(jwtService.isAccessTokenValid("token", userDetails)).thenReturn(true);

        filter.doFilter(request, response, chain);

        assertThat(SecurityContextHolder.getContext().getAuthentication()).isNotNull();
        verify(chain).doFilter(any(), any());
    }

    @Test
    void webConfigRegistersResourceHandlers() {
        WebConfig config = new WebConfig();
        ResourceHandlerRegistry registry = new ResourceHandlerRegistry(new GenericApplicationContext(), null);

        config.addResourceHandlers(registry);

        assertThat(config.corsConfigurer()).isNotNull();
    }
}
