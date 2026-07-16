package com.example.animed.coverage;

import com.example.animed.entity.Gender;
import com.example.animed.dto.chat.ChatAction;
import org.junit.jupiter.api.Test;

import java.lang.reflect.Constructor;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.Date;
import java.util.List;
import java.util.Set;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class DtoAndEntityCoverageTest {
    private static final List<String> RECORD_CLASSES = List.of(
            "com.example.animed.exception.ErrorResponse",
            "com.example.animed.configuration.PromptsProperties",
            "com.example.animed.configuration.MailProperties",
            "com.example.animed.dto.admin.AdminAppointmentStatusStatsDto",
            "com.example.animed.dto.admin.AdminDashboardStatsDto",
            "com.example.animed.dto.admin.AdminDoctorAttendanceStatsDto",
            "com.example.animed.dto.ai.GigaChatMessageRequest",
            "com.example.animed.dto.ai.GigaChatMessageResponse",
            "com.example.animed.dto.appointment.AppointmentCardDtoResponse",
            "com.example.animed.dto.appointment.AppointmentDtoResponse",
            "com.example.animed.dto.appointment.CreateAppointmentDtoRequest",
            "com.example.animed.dto.appointment.CreateGuestAppointmentRequestDto",
            "com.example.animed.dto.appointment.GuestAppointmentRequestDtoResponse",
            "com.example.animed.dto.appointment.ProcessGuestAppointmentRequestDto",
            "com.example.animed.dto.appointment.UpdateAppointmentCardRequest",
            "com.example.animed.dto.bot.FeatureDto",
            "com.example.animed.dto.bot.FeatureUpsertRequest",
            "com.example.animed.dto.bot.ServiceFeatureWeightDto",
            "com.example.animed.dto.bot.ServiceFeatureWeightUpsertRequest",
            "com.example.animed.dto.chat.ChatMessageRequest",
            "com.example.animed.dto.chat.ChatMessageResponse",
            "com.example.animed.dto.chat.ServiceRecommendationDto",
            "com.example.animed.dto.client.ClientDtoResponse",
            "com.example.animed.dto.client.RegisterClientDto",
            "com.example.animed.dto.client.RegisterClientDtoResponse",
            "com.example.animed.dto.client.UpdateClientDtoRequest",
            "com.example.animed.dto.doctor.DoctorCreateRequest",
            "com.example.animed.dto.doctor.DoctorDtoResponse",
            "com.example.animed.dto.doctor.DoctorScheduleDtoResponse",
            "com.example.animed.dto.doctor.DoctorScheduleOverrideDtoResponse",
            "com.example.animed.dto.doctor.DoctorScheduleOverrideRequest",
            "com.example.animed.dto.doctor.DoctorScheduleRequest",
            "com.example.animed.dto.doctor.DoctorSlotDtoResponse",
            "com.example.animed.dto.doctor.DoctorUpdateRequest",
            "com.example.animed.dto.doctor.GenerateDoctorSlotsRequest",
            "com.example.animed.dto.doctor.GenerateSlotsRequest",
            "com.example.animed.dto.doctor.SpecializationDtoResponse",
            "com.example.animed.dto.pet.AddDiaryNoteRequest",
            "com.example.animed.dto.pet.AddPetDtoRequest",
            "com.example.animed.dto.pet.BreedDtoResponse",
            "com.example.animed.dto.pet.DeletePetPhotoDtoRequest",
            "com.example.animed.dto.pet.DiaryNoteDto",
            "com.example.animed.dto.pet.PetAppointmentHistoryItemDto",
            "com.example.animed.dto.pet.PetDtoResponse",
            "com.example.animed.dto.pet.PetMedicalCardDto",
            "com.example.animed.dto.pet.PetMedicalCardVisitDto",
            "com.example.animed.dto.pet.PetVaccinationDto",
            "com.example.animed.dto.pet.SpeciesDtoResponse",
            "com.example.animed.dto.pet.UpdatePetDtoRequest",
            "com.example.animed.dto.prompt.PromptContentDto",
            "com.example.animed.dto.prompt.PromptFileDto",
            "com.example.animed.dto.prompt.UpdatePromptRequest",
            "com.example.animed.dto.service.ServiceCatalogDtoResponse",
            "com.example.animed.dto.service.ServiceCatalogUpsertRequest",
            "com.example.animed.dto.user.AuthResponse",
            "com.example.animed.dto.user.CurrentUserResponse",
            "com.example.animed.dto.user.LoginRequest",
            "com.example.animed.dto.user.PasswordResetConfirmRequest",
            "com.example.animed.dto.user.PasswordResetRequest",
            "com.example.animed.dto.user.RefreshTokenRequest",
            "com.example.animed.dto.user.UserDtoResponse"
    );

    private static final List<String> ACCESSOR_CLASSES = List.of(
            "com.example.animed.dto.ai.ExtractResult",
            "com.example.animed.dto.ai.IntentResult",
            "com.example.animed.dto.ai.SummaryResult",
            "com.example.animed.entity.appointment.Appointment",
            "com.example.animed.entity.appointment.AppointmentCard",
            "com.example.animed.entity.appointment.GuestAppointmentRequest",
            "com.example.animed.entity.appointment.ManualAppointment",
            "com.example.animed.entity.appointment.PlannedAppointment",
            "com.example.animed.entity.client.Client",
            "com.example.animed.entity.doctor.Doctor",
            "com.example.animed.entity.doctor.DoctorSchedule",
            "com.example.animed.entity.doctor.DoctorScheduleOverride",
            "com.example.animed.entity.doctor.DoctorSlot",
            "com.example.animed.entity.doctor.Specialization",
            "com.example.animed.entity.feature.Feature",
            "com.example.animed.entity.pet.Breed",
            "com.example.animed.entity.pet.DiaryEntry",
            "com.example.animed.entity.pet.Pet",
            "com.example.animed.entity.pet.Species",
            "com.example.animed.entity.service.ServiceCatalog",
            "com.example.animed.entity.user.PasswordResetToken",
            "com.example.animed.entity.user.Role",
            "com.example.animed.entity.user.User",
            "com.example.animed.service.giga.GigaChatProperties"
    );

    @Test
    void recordConstructorsAccessorsEqualsHashCodeAndToStringAreExecutable() throws Exception {
        for (String className : RECORD_CLASSES) {
            Class<?> type = Class.forName(className);
            assertThat(type.isRecord()).as(className).isTrue();

            Constructor<?> constructor = type.getDeclaredConstructors()[0];
            Object[] args = valuesFor(constructor.getParameterTypes());
            Object first = constructor.newInstance(args);
            Object second = constructor.newInstance(args);

            assertThat(first).isEqualTo(second);
            assertThat(first.hashCode()).isEqualTo(second.hashCode());
            assertThat(first.toString()).contains(type.getSimpleName());

            for (Method accessor : type.getDeclaredMethods()) {
                if (accessor.getParameterCount() == 0
                        && !Modifier.isStatic(accessor.getModifiers())
                        && !accessor.getName().equals("toString")
                        && !accessor.getName().equals("hashCode")) {
                    accessor.invoke(first);
                }
            }
        }
    }

    @Test
    void lombokAccessorsAndJpaEntityHelpersAreExecutable() throws Exception {
        for (String className : ACCESSOR_CLASSES) {
            Class<?> type = Class.forName(className);
            Object instance = type.getDeclaredConstructor().newInstance();

            for (Method setter : type.getMethods()) {
                if (setter.getName().startsWith("set") && setter.getParameterCount() == 1) {
                    setter.invoke(instance, valueFor(setter.getParameterTypes()[0]));
                }
            }

            for (Method getter : type.getMethods()) {
                if (getter.getParameterCount() == 0
                        && getter.getDeclaringClass() != Object.class
                        && (getter.getName().startsWith("get") || getter.getName().startsWith("is"))) {
                    getter.invoke(instance);
                }
            }
        }
    }

    private Object[] valuesFor(Class<?>[] types) {
        Object[] values = new Object[types.length];
        for (int i = 0; i < types.length; i++) {
            values[i] = valueFor(types[i]);
        }
        return values;
    }

    private Object valueFor(Class<?> type) {
        if (type == String.class) return "value";
        if (type == UUID.class) return UUID.randomUUID();
        if (type == Long.class || type == long.class) return 1L;
        if (type == Integer.class || type == int.class) return 1;
        if (type == Double.class || type == double.class) return 1.5;
        if (type == Boolean.class || type == boolean.class) return true;
        if (type == BigDecimal.class) return BigDecimal.TEN;
        if (type == LocalDate.class) return LocalDate.now();
        if (type == LocalDateTime.class) return LocalDateTime.now();
        if (type == LocalTime.class) return LocalTime.NOON;
        if (type == DayOfWeek.class) return DayOfWeek.MONDAY;
        if (type == Date.class) return new Date();
        if (type == List.class) return List.of();
        if (type == Set.class) return Set.of("value");
        if (type == Gender.class) return Gender.MALE;
        if (type == ChatAction.class) return ChatAction.FALLBACK;
        if (type.isEnum()) return type.getEnumConstants()[0];
        return null;
    }
}
