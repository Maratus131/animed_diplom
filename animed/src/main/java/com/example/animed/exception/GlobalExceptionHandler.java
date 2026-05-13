package com.example.animed.exception;

import com.example.animed.exception.appointment.AppointmentCardNotFoundException;
import com.example.animed.exception.appointment.AppointmentNotFoundException;
import com.example.animed.exception.appointment.GuestAppointmentRequestNotFoundException;
import com.example.animed.exception.client.ClientNotFoundException;
import com.example.animed.exception.client.PhoneNumberAlreadyExistsException;
import com.example.animed.exception.doctor.*;
import com.example.animed.exception.pet.BreedNotFoundException;
import com.example.animed.exception.pet.PetNotFoundException;
import com.example.animed.exception.pet.PetOwnershipMismatchException;
import com.example.animed.exception.pet.SpeciesNotFoundException;
import com.example.animed.exception.service.ServiceCatalogNotFoundException;
import com.example.animed.exception.user.EmailAlreadyExistsException;
import com.example.animed.exception.user.LoginAlreadyExistsException;
import com.example.animed.exception.user.UserNotFoundException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.InvalidDataAccessApiUsageException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ClientNotFoundException.class)
    public ProblemDetail handleClientNotFound(ClientNotFoundException exception) {
        return buildProblemDetail(HttpStatus.NOT_FOUND, exception.getMessage());
    }

    @ExceptionHandler(BreedNotFoundException.class)
    public ProblemDetail handleBreedNotFound(BreedNotFoundException exception) {
        return buildProblemDetail(HttpStatus.NOT_FOUND, exception.getMessage());
    }

    @ExceptionHandler(SpeciesNotFoundException.class)
    public ProblemDetail handleSpeciesNotFound(SpeciesNotFoundException exception) {
        return buildProblemDetail(HttpStatus.NOT_FOUND, exception.getMessage());
    }

    @ExceptionHandler(PetNotFoundException.class)
    public ProblemDetail handlePetNotFound(PetNotFoundException exception) {
        return buildProblemDetail(HttpStatus.NOT_FOUND, exception.getMessage());
    }

    @ExceptionHandler(DoctorNotFoundException.class)
    public ProblemDetail handleDoctorNotFound(DoctorNotFoundException exception) {
        return buildProblemDetail(HttpStatus.NOT_FOUND, exception.getMessage());
    }

    @ExceptionHandler(AppointmentNotFoundException.class)
    public ProblemDetail handleAppointmentNotFound(AppointmentNotFoundException exception) {
        return buildProblemDetail(HttpStatus.NOT_FOUND, exception.getMessage());
    }

    @ExceptionHandler(AppointmentCardNotFoundException.class)
    public ProblemDetail handleAppointmentCardNotFound(AppointmentCardNotFoundException exception) {
        return buildProblemDetail(HttpStatus.NOT_FOUND, exception.getMessage());
    }

    @ExceptionHandler(GuestAppointmentRequestNotFoundException.class)
    public ProblemDetail handleGuestAppointmentRequestNotFound(GuestAppointmentRequestNotFoundException exception) {
        return buildProblemDetail(HttpStatus.NOT_FOUND, exception.getMessage());
    }

    @ExceptionHandler(SpecializationNotFoundException.class)
    public ProblemDetail handleSpecializationNotFound(SpecializationNotFoundException exception) {
        return buildProblemDetail(HttpStatus.NOT_FOUND, exception.getMessage());
    }

    @ExceptionHandler(ServiceCatalogNotFoundException.class)
    public ProblemDetail handleServiceCatalogNotFound(ServiceCatalogNotFoundException exception) {
        return buildProblemDetail(HttpStatus.NOT_FOUND, exception.getMessage());
    }

    @ExceptionHandler(UserNotFoundException.class)
    public ProblemDetail handleUserNotFound(UserNotFoundException exception) {
        return buildProblemDetail(HttpStatus.NOT_FOUND, exception.getMessage());
    }

    @ExceptionHandler(LoginAlreadyExistsException.class)
    public ProblemDetail handleLoginAlreadyExists(LoginAlreadyExistsException exception) {
        return buildProblemDetail(HttpStatus.BAD_REQUEST, exception.getMessage());
    }

    @ExceptionHandler(PhoneNumberAlreadyExistsException.class)
    public ProblemDetail handlePhoneNumberAlreadyExists(PhoneNumberAlreadyExistsException exception) {
        return buildProblemDetail(HttpStatus.BAD_REQUEST, exception.getMessage());
    }

    @ExceptionHandler(EmailAlreadyExistsException.class)
    public ProblemDetail handleEmailAlreadyExists(EmailAlreadyExistsException exception) {
        return buildProblemDetail(HttpStatus.BAD_REQUEST, exception.getMessage());
    }

    @ExceptionHandler(DoctorSlotNotAvailableException.class)
    public ProblemDetail handleDoctorSlotNotAvailable(DoctorSlotNotAvailableException exception) {
        return buildProblemDetail(HttpStatus.CONFLICT, exception.getMessage());
    }

    @ExceptionHandler(DoctorDeletionNotAllowedException.class)
    public ProblemDetail handleDoctorDeletionNotAllowed(DoctorDeletionNotAllowedException exception) {
        return buildProblemDetail(HttpStatus.CONFLICT, exception.getMessage());
    }

    @ExceptionHandler(PetOwnershipMismatchException.class)
    public ProblemDetail handlePetOwnershipMismatch(PetOwnershipMismatchException exception) {
        return buildProblemDetail(HttpStatus.BAD_REQUEST, exception.getMessage());
    }

    @ExceptionHandler(DoctorScheduleValidationException.class)
    public ProblemDetail handleDoctorScheduleValidation(DoctorScheduleValidationException exception) {
        return buildProblemDetail(HttpStatus.BAD_REQUEST, exception.getMessage());
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ProblemDetail handleIllegalArgument(IllegalArgumentException exception) {
        return buildProblemDetail(HttpStatus.BAD_REQUEST, exception.getMessage());
    }

    @ExceptionHandler(BadCredentialsException.class)
    public ProblemDetail handleBadCredentials(BadCredentialsException exception) {
        return buildProblemDetail(HttpStatus.UNAUTHORIZED, "Invalid login or password");
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ProblemDetail handleAccessDenied(AccessDeniedException exception) {
        String message = exception.getMessage() == null || exception.getMessage().isBlank()
                ? "Access denied"
                : exception.getMessage();
        return buildProblemDetail(HttpStatus.FORBIDDEN, message);
    }

    @ExceptionHandler(IllegalStateException.class)
    public ProblemDetail handleIllegalState(IllegalStateException exception) {
        return buildProblemDetail(HttpStatus.INTERNAL_SERVER_ERROR, exception.getMessage());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ProblemDetail handleValidation(MethodArgumentNotValidException exception) {
        String message = exception.getBindingResult().getFieldErrors().stream()
                .findFirst()
                .map(error -> error.getField() + ": " + error.getDefaultMessage())
                .orElse("Validation failed");

        return buildProblemDetail(HttpStatus.BAD_REQUEST, message);
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ProblemDetail handleDataIntegrityViolation(DataIntegrityViolationException exception) {
        String message = exception.getMostSpecificCause() != null
                ? exception.getMostSpecificCause().getMessage()
                : "Data integrity violation";
        return buildProblemDetail(HttpStatus.CONFLICT, message);
    }

    @ExceptionHandler(InvalidDataAccessApiUsageException.class)
    public ProblemDetail handleInvalidDataAccessApiUsage(InvalidDataAccessApiUsageException exception) {
        return buildProblemDetail(HttpStatus.BAD_REQUEST, "Invalid request");
    }

    @ExceptionHandler(Exception.class)
    public ProblemDetail handleUnexpectedException(Exception exception) {
        return buildProblemDetail(HttpStatus.INTERNAL_SERVER_ERROR, "Internal server error");
    }

    private ProblemDetail buildProblemDetail(HttpStatus status, String detail) {
        ProblemDetail problemDetail = ProblemDetail.forStatusAndDetail(status, detail);
        problemDetail.setTitle(status.getReasonPhrase());
        return problemDetail;
    }
}
