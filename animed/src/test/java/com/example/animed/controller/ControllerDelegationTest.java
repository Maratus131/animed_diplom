package com.example.animed.controller;

import com.example.animed.controller.admin.AdminBotController;
import com.example.animed.controller.admin.AdminController;
import com.example.animed.controller.admin.AdminPromptsController;
import com.example.animed.controller.ai.ChatController;
import com.example.animed.controller.ai.GigaChatController;
import com.example.animed.controller.appointment.AppointmentCardController;
import com.example.animed.controller.appointment.AppointmentController;
import com.example.animed.controller.appointment.GuestAppointmentRequestController;
import com.example.animed.controller.client.ClientController;
import com.example.animed.controller.doctor.DoctorController;
import com.example.animed.controller.doctor.DoctorSlotController;
import com.example.animed.controller.pet.BreedController;
import com.example.animed.controller.pet.PetController;
import com.example.animed.controller.pet.PetDiaryController;
import com.example.animed.controller.pet.SpeciesController;
import com.example.animed.controller.service.ServiceCatalogController;
import com.example.animed.controller.user.AuthController;
import com.example.animed.controller.user.PasswordResetController;
import com.example.animed.controller.user.UserController;
import com.example.animed.dto.admin.AdminDashboardStatsDto;
import com.example.animed.dto.appointment.AppointmentCardDtoResponse;
import com.example.animed.dto.appointment.AppointmentDtoResponse;
import com.example.animed.dto.appointment.CreateAppointmentDtoRequest;
import com.example.animed.dto.appointment.CreateGuestAppointmentRequestDto;
import com.example.animed.dto.appointment.GuestAppointmentRequestDtoResponse;
import com.example.animed.dto.appointment.ProcessGuestAppointmentRequestDto;
import com.example.animed.dto.appointment.UpdateAppointmentCardRequest;
import com.example.animed.dto.bot.FeatureDto;
import com.example.animed.dto.bot.FeatureUpsertRequest;
import com.example.animed.dto.bot.ServiceFeatureWeightDto;
import com.example.animed.dto.bot.ServiceFeatureWeightUpsertRequest;
import com.example.animed.dto.chat.ChatAction;
import com.example.animed.dto.chat.ChatMessageRequest;
import com.example.animed.dto.chat.ChatMessageResponse;
import com.example.animed.dto.client.ClientDtoResponse;
import com.example.animed.dto.client.RegisterClientDto;
import com.example.animed.dto.client.RegisterClientDtoResponse;
import com.example.animed.dto.client.UpdateClientDtoRequest;
import com.example.animed.dto.doctor.DoctorDtoResponse;
import com.example.animed.dto.doctor.DoctorScheduleDtoResponse;
import com.example.animed.dto.doctor.DoctorScheduleOverrideDtoResponse;
import com.example.animed.dto.doctor.DoctorScheduleOverrideRequest;
import com.example.animed.dto.doctor.DoctorScheduleRequest;
import com.example.animed.dto.doctor.DoctorSlotDtoResponse;
import com.example.animed.dto.doctor.GenerateDoctorSlotsRequest;
import com.example.animed.dto.pet.AddDiaryNoteRequest;
import com.example.animed.dto.pet.AddPetDtoRequest;
import com.example.animed.dto.pet.BreedDtoResponse;
import com.example.animed.dto.pet.DiaryNoteDto;
import com.example.animed.dto.pet.PetDtoResponse;
import com.example.animed.dto.pet.PetMedicalCardDto;
import com.example.animed.dto.pet.SpeciesDtoResponse;
import com.example.animed.dto.pet.UpdatePetDtoRequest;
import com.example.animed.dto.prompt.PromptContentDto;
import com.example.animed.dto.prompt.UpdatePromptRequest;
import com.example.animed.dto.service.ServiceCatalogDtoResponse;
import com.example.animed.dto.service.ServiceCatalogUpsertRequest;
import com.example.animed.dto.user.AuthResponse;
import com.example.animed.dto.user.CurrentUserResponse;
import com.example.animed.dto.user.LoginRequest;
import com.example.animed.dto.user.PasswordResetConfirmRequest;
import com.example.animed.dto.user.PasswordResetRequest;
import com.example.animed.dto.user.RefreshTokenRequest;
import com.example.animed.dto.user.UserDtoResponse;
import com.example.animed.entity.Gender;
import com.example.animed.configuration.AuthCookieHelper;
import com.example.animed.service.admin.AdminStatisticsService;
import com.example.animed.service.ai.ChatBotService;
import com.example.animed.service.appointment.AppointmentCardService;
import com.example.animed.service.appointment.AppointmentService;
import com.example.animed.service.appointment.GuestAppointmentRequestService;
import com.example.animed.service.bot.BotConfigService;
import com.example.animed.service.client.ClientService;
import com.example.animed.service.doctor.DoctorScheduleOverrideService;
import com.example.animed.service.doctor.DoctorScheduleService;
import com.example.animed.service.doctor.DoctorService;
import com.example.animed.service.doctor.DoctorSlotService;
import com.example.animed.service.giga.GigaChatService;
import com.example.animed.service.pet.PetDiaryService;
import com.example.animed.service.pet.PetDictionaryService;
import com.example.animed.service.pet.PetMedicalCardService;
import com.example.animed.service.pet.PetService;
import com.example.animed.service.prompt.PromptService;
import com.example.animed.service.service.ServiceCatalogService;
import com.example.animed.service.user.AuthService;
import com.example.animed.service.user.PasswordResetService;
import com.example.animed.service.user.UserService;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Set;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class ControllerDelegationTest {
    @Test
    void adminControllersDelegateAndReturnExpectedStatuses() {
        DoctorSlotService slotService = mock(DoctorSlotService.class);
        AdminStatisticsService statisticsService = mock(AdminStatisticsService.class);
        UUID doctorId = UUID.randomUUID();
        var stats = new AdminDashboardStatsDto(1, 2, 3, 4, 5, 1, 2, 3, 4, 1, 1, List.of(), List.of());
        when(statisticsService.getDashboardStats()).thenReturn(stats);
        var slot = slotDto(doctorId);
        when(slotService.generateSlotsForDoctor(any(), any())).thenReturn(List.of(slot));
        AdminController adminController = new AdminController(slotService, statisticsService);

        assertThat(adminController.getDashboardStats().getBody()).isEqualTo(stats);
        var generated = adminController.generateSlots(doctorId, new GenerateDoctorSlotsRequest(LocalDate.now(), LocalDate.now()));
        assertThat(generated.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        assertThat(generated.getBody()).containsExactly(slot);

        BotConfigService botService = mock(BotConfigService.class);
        AdminBotController botController = new AdminBotController(botService);
        when(botService.getAllFeatures()).thenReturn(List.of(new FeatureDto(1, "age", "Возраст")));
        when(botService.createFeature(any())).thenReturn(new FeatureDto(2, "pain", "Боль"));
        when(botService.updateFeature(any(), any())).thenReturn(new FeatureDto(2, "pain", "Боль"));
        when(botService.getServiceFeatureWeights(10L)).thenReturn(List.of(new ServiceFeatureWeightDto(1, "age", "Возраст", 5)));

        assertThat(botController.getAllFeatures().getBody()).hasSize(1);
        assertThat(botController.createFeature(new FeatureUpsertRequest("pain", "Боль")).getBody().id()).isEqualTo(2);
        assertThat(botController.updateFeature(2, new FeatureUpsertRequest("pain", "Боль")).getBody().code()).isEqualTo("pain");
        assertThat(botController.getServiceFeatureWeights(10L).getBody()).hasSize(1);
        assertThat(botController.deleteFeature(2).getStatusCode()).isEqualTo(HttpStatus.NO_CONTENT);
        assertThat(botController.replaceServiceFeatureWeights(10L, List.of(new ServiceFeatureWeightUpsertRequest(1, 5))).getStatusCode()).isEqualTo(HttpStatus.NO_CONTENT);
        verify(botService).deleteFeature(2);
        verify(botService).replaceServiceFeatureWeights(10L, List.of(new ServiceFeatureWeightUpsertRequest(1, 5)));

        PromptService promptService = mock(PromptService.class);
        when(promptService.loadOverride("intent.txt")).thenReturn(null);
        when(promptService.load("intent.txt")).thenReturn("base");
        AdminPromptsController promptsController = new AdminPromptsController(promptService);
        assertThat(promptsController.getPrompt("intent.txt").getBody()).isEqualTo(new PromptContentDto("intent.txt", "base", false));
        assertThat(promptsController.updatePrompt("intent.txt", new UpdatePromptRequest("new")).getBody().overridden()).isTrue();
    }

    @Test
    void appointmentControllersDelegateActionsWithAuthentication() {
        AppointmentService appointmentService = mock(AppointmentService.class);
        AppointmentController controller = new AppointmentController(appointmentService);
        Authentication auth = auth("admin", "ROLE_ADMIN");
        UUID appointmentId = UUID.randomUUID();
        UUID clientId = UUID.randomUUID();
        UUID doctorId = UUID.randomUUID();
        var response = appointmentDto(appointmentId, doctorId, clientId);
        when(appointmentService.createAppointment(any(), any(Boolean.class))).thenReturn(response);
        when(appointmentService.getAppointmentById(appointmentId, "admin", auth.getAuthorities())).thenReturn(response);
        when(appointmentService.getAppointmentsByClientId(clientId, "admin", auth.getAuthorities())).thenReturn(List.of(response));
        when(appointmentService.getAppointmentsByDoctorId(doctorId, "admin", auth.getAuthorities())).thenReturn(List.of(response));
        when(appointmentService.cancelAppointment(appointmentId, "admin", true)).thenReturn(response);
        when(appointmentService.completeAppointment(appointmentId, "admin", true)).thenReturn(response);
        when(appointmentService.markAppointmentNoShow(appointmentId, "admin", true)).thenReturn(response);

        var request = new CreateAppointmentDtoRequest(doctorId, clientId, UUID.randomUUID(), 1L, LocalDateTime.now(), null, "Причина", null);
        assertThat(controller.createAppointment(request, auth).getBody()).isEqualTo(response);
        assertThat(controller.getAppointmentById(appointmentId, auth).getBody()).isEqualTo(response);
        assertThat(controller.getAppointmentsByClientId(clientId, auth).getBody()).containsExactly(response);
        assertThat(controller.getAppointmentsByDoctorId(doctorId, auth).getBody()).containsExactly(response);
        assertThat(controller.cancelAppointment(appointmentId, auth).getBody()).isEqualTo(response);
        assertThat(controller.completeAppointment(appointmentId, auth).getBody()).isEqualTo(response);
        assertThat(controller.markAppointmentNoShow(appointmentId, auth).getBody()).isEqualTo(response);

        AppointmentCardService cardService = mock(AppointmentCardService.class);
        AppointmentCardController cardController = new AppointmentCardController(cardService);
        var card = new AppointmentCardDtoResponse(UUID.randomUUID(), appointmentId, null, null, doctorId, "Иван", "Ветров", null, clientId, "Анна", "Соколова", "7999", UUID.randomUUID(), "Барсик", Gender.MALE, 4.0, true, 1L, "Британская", 1L, LocalDateTime.now(), "NEW", "Причина", "Осмотр", null, null, null, null, null, null, null, null);
        when(cardService.createCard(appointmentId)).thenReturn(card);
        when(cardService.getCardByAppointmentId(appointmentId)).thenReturn(card);
        when(cardService.updateCard(any(), any())).thenReturn(card);
        assertThat(cardController.createCard(appointmentId).getStatusCode()).isEqualTo(HttpStatus.CREATED);
        assertThat(cardController.getCard(appointmentId).getBody()).isEqualTo(card);
        assertThat(cardController.updateCard(appointmentId, new UpdateAppointmentCardRequest(null, null, null, null, null, null, null)).getBody()).isEqualTo(card);

        GuestAppointmentRequestService guestService = mock(GuestAppointmentRequestService.class);
        GuestAppointmentRequestController guestController = new GuestAppointmentRequestController(guestService);
        var guestResponse = new GuestAppointmentRequestDtoResponse(UUID.randomUUID(), "Иван", "+7999", null, null, "NEW", LocalDateTime.now());
        when(guestService.createRequest(any())).thenReturn(guestResponse);
        when(guestService.getAllRequests()).thenReturn(List.of(guestResponse));
        when(guestService.processRequest(any(), any())).thenReturn(guestResponse);
        assertThat(guestController.createRequest(new CreateGuestAppointmentRequestDto("Иван", "+7999", null)).getBody()).isEqualTo(guestResponse);
        assertThat(guestController.getAllRequests().getBody()).containsExactly(guestResponse);
        assertThat(guestController.processRequest(guestResponse.id(), new ProcessGuestAppointmentRequestDto("ok")).getBody()).isEqualTo(guestResponse);
        assertThat(guestController.deleteRequest(guestResponse.id()).getStatusCode()).isEqualTo(HttpStatus.NO_CONTENT);
    }

    @Test
    void doctorAndServiceControllersDelegate() {
        DoctorService doctorService = mock(DoctorService.class);
        DoctorScheduleService scheduleService = mock(DoctorScheduleService.class);
        DoctorScheduleOverrideService overrideService = mock(DoctorScheduleOverrideService.class);
        DoctorController doctorController = new DoctorController(doctorService, scheduleService, overrideService);
        UUID doctorId = UUID.randomUUID();
        var doctor = doctorDto(doctorId);
        when(doctorService.createDoctor(any(), any(), any(), any(), any(), any(), any())).thenReturn(doctor);
        when(doctorService.getAllDoctors()).thenReturn(List.of(doctor));
        when(doctorService.getDoctorById(doctorId)).thenReturn(doctor);
        when(doctorService.updateDoctor(any(), any(), any(), any(), any(), any())).thenReturn(doctor);
        when(scheduleService.getDoctorSchedules(doctorId)).thenReturn(List.of(scheduleDto(doctorId)));
        when(scheduleService.upsertDoctorSchedule(any(), any())).thenReturn(scheduleDto(doctorId));
        when(overrideService.getDoctorScheduleOverrides(doctorId)).thenReturn(List.of(overrideDto(doctorId)));
        when(overrideService.upsertDoctorScheduleOverride(any(), any())).thenReturn(overrideDto(doctorId));

        assertThat(doctorController.createDoctor("Иван", "Ветров", 1, null, "doc", "password123", null).getStatusCode()).isEqualTo(HttpStatus.CREATED);
        assertThat(doctorController.getAllDoctors().getBody()).containsExactly(doctor);
        assertThat(doctorController.getDoctorById(doctorId).getBody()).isEqualTo(doctor);
        assertThat(doctorController.updateDoctor(doctorId, "Иван", "Ветров", 1, null, null).getBody()).isEqualTo(doctor);
        assertThat(doctorController.deleteDoctor(doctorId).getStatusCode()).isEqualTo(HttpStatus.NO_CONTENT);
        assertThat(doctorController.getDoctorSchedule(doctorId).getBody()).hasSize(1);
        assertThat(doctorController.upsertDoctorSchedule(doctorId, scheduleRequest()).getBody().doctorId()).isEqualTo(doctorId);
        assertThat(doctorController.getDoctorScheduleOverrides(doctorId).getBody()).hasSize(1);
        assertThat(doctorController.upsertDoctorScheduleOverride(doctorId, overrideRequest()).getBody().doctorId()).isEqualTo(doctorId);
        assertThat(doctorController.deleteDoctorScheduleOverride(doctorId, UUID.randomUUID()).getStatusCode()).isEqualTo(HttpStatus.NO_CONTENT);

        ServiceCatalogService catalogService = mock(ServiceCatalogService.class);
        ServiceCatalogController serviceController = new ServiceCatalogController(catalogService, doctorService);
        var catalog = new ServiceCatalogDtoResponse(1L, "Осмотр", "Описание", BigDecimal.TEN, 30, List.of(doctorId));
        when(catalogService.getAllServices()).thenReturn(List.of(catalog));
        when(catalogService.createService(any())).thenReturn(catalog);
        when(catalogService.updateService(any(), any())).thenReturn(catalog);
        when(doctorService.getDoctorsByServiceId(1L)).thenReturn(List.of(doctor));
        assertThat(serviceController.getAllServices().getBody()).containsExactly(catalog);
        assertThat(serviceController.getDoctorsByServiceId(1L).getBody()).containsExactly(doctor);
        assertThat(serviceController.createService(serviceRequest(doctorId)).getStatusCode()).isEqualTo(HttpStatus.CREATED);
        assertThat(serviceController.updateService(1L, serviceRequest(doctorId)).getBody()).isEqualTo(catalog);

        DoctorSlotService slotService = mock(DoctorSlotService.class);
        DoctorSlotController slotController = new DoctorSlotController(slotService);
        when(slotService.getSlotsByDoctorAndDate(any(), any())).thenReturn(List.of(slotDto(doctorId)));
        when(slotService.getAvailableSlotDatesByDoctorAndRange(any(), any(), any())).thenReturn(List.of(LocalDate.now()));
        assertThat(slotController.getSlotsByDoctorAndDate(doctorId, LocalDate.now()).getBody()).hasSize(1);
        assertThat(slotController.getAvailableSlotDatesByDoctorAndRange(doctorId, LocalDate.now(), LocalDate.now()).getBody()).hasSize(1);
    }

    @Test
    void clientPetDictionaryAndUserControllersDelegate() throws Exception {
        Authentication auth = auth("client", "ROLE_CLIENT");
        ClientService clientService = mock(ClientService.class);
        ClientController clientController = new ClientController(clientService);
        UUID clientId = UUID.randomUUID();
        var client = new ClientDtoResponse(clientId, "Анна", "Соколова", "a@test.local", "client", "7999");
        when(clientService.getAllClients()).thenReturn(List.of(client));
        when(clientService.getClientById(clientId, "client", auth.getAuthorities())).thenReturn(client);
        when(clientService.registerClient(any())).thenReturn(new RegisterClientDtoResponse(clientId, "Анна", "Соколова", "7999", UUID.randomUUID(), "client", "a@test.local"));
        when(clientService.updateClient(any(), any(), any(), any())).thenReturn(client);
        assertThat(clientController.getAllClients().getBody()).containsExactly(client);
        assertThat(clientController.getClientById(clientId, auth).getBody()).isEqualTo(client);
        assertThat(clientController.registerClient(new RegisterClientDto("client", "password123", "a@test.local", "Анна", "Соколова", "7999")).getBody().login()).isEqualTo("client");
        assertThat(clientController.updateClient(clientId, new UpdateClientDtoRequest("Анна", "Соколова", "7999", "a@test.local"), auth).getBody()).isEqualTo(client);

        PetService petService = mock(PetService.class);
        PetMedicalCardService medicalCardService = mock(PetMedicalCardService.class);
        PetController petController = new PetController(petService, medicalCardService);
        UUID petId = UUID.randomUUID();
        var pet = new PetDtoResponse(petId, "Барсик", LocalDate.now(), true, false, 4.0, 1L, "Британская", clientId, null, List.of(), "MALE");
        var medical = new PetMedicalCardDto(petId, List.of(), List.of(), List.of());
        when(petService.addPet(any(), any(), any(), any(), any())).thenReturn(pet);
        when(petService.getPetById(petId, "client", auth.getAuthorities())).thenReturn(pet);
        when(petService.getAllPetByClientId(clientId, "client", auth.getAuthorities())).thenReturn(List.of(pet));
        when(petService.updatePet(any(), any(), any(), any(), any())).thenReturn(pet);
        when(petService.addPetPhotos(any(), any(), any(), any())).thenReturn(List.of("url"));
        when(petService.deletePetPhoto(any(), any(), any(), any())).thenReturn(List.of());
        when(medicalCardService.getPetMedicalCard(petId, "client", auth.getAuthorities())).thenReturn(medical);
        assertThat(petController.addPet(new AddPetDtoRequest("Барсик", LocalDate.now(), true, false, 4.0, "Британская", "Кошка", clientId, Gender.MALE), null, null, auth).getBody()).isEqualTo(pet);
        assertThat(petController.getPetById(petId, auth).getBody()).isEqualTo(pet);
        assertThat(petController.getPetMedicalCard(petId, auth).getBody()).isEqualTo(medical);
        assertThat(petController.getPetsByClientId(clientId, auth).getBody()).containsExactly(pet);
        assertThat(petController.updatePet(petId, new UpdatePetDtoRequest("Барсик", LocalDate.now(), true, 4.0, false, "Британская", "Кошка", Gender.MALE), null, auth).getBody()).isEqualTo(pet);
        assertThat(petController.deletePet(petId, auth).getStatusCode()).isEqualTo(HttpStatus.NO_CONTENT);
        assertThat(petController.addPetPhotos(petId, List.of(), auth).getBody()).containsExactly("url");
        assertThat(petController.deletePetPhoto(petId, "url", auth).getBody()).isEmpty();

        PetDictionaryService dictionaryService = mock(PetDictionaryService.class);
        when(dictionaryService.getAllSpecies()).thenReturn(List.of(new SpeciesDtoResponse(1L, "Кошка")));
        when(dictionaryService.getBreedsBySpeciesId(1L)).thenReturn(List.of(new BreedDtoResponse(1L, "Британская")));
        assertThat(new SpeciesController(dictionaryService).getAllSpecies().getBody()).hasSize(1);
        assertThat(new BreedController(dictionaryService).getBreedsBySpeciesId(1L).getBody()).hasSize(1);

        PetDiaryService diaryService = mock(PetDiaryService.class);
        when(diaryService.getAllDiaryNoteByPetId(petId)).thenReturn(List.of(new DiaryNoteDto(LocalDateTime.now(), "note")));
        PetDiaryController diaryController = new PetDiaryController(diaryService);
        assertThat(diaryController.getDiary(petId).getBody()).hasSize(1);
        assertThat(diaryController.addDiaryNote(petId, new AddDiaryNoteRequest("note")).getStatusCode()).isEqualTo(HttpStatus.CREATED);

        UserService userService = mock(UserService.class);
        when(userService.getUsersAll()).thenReturn(List.of(new UserDtoResponse(UUID.randomUUID(), "admin", Set.of("Admin"))));
        assertThat(new UserController(userService).getAllUsers().getBody()).hasSize(1);
    }

    @Test
    void authPasswordResetAndAiControllersHandleSuccessAndFailureStatuses() {
        AuthService authService = mock(AuthService.class);
        AuthCookieHelper cookieHelper = new AuthCookieHelper();
        ReflectionTestUtils.setField(cookieHelper, "accessExpirationMinutes", 30L);
        ReflectionTestUtils.setField(cookieHelper, "refreshExpirationDays", 7L);
        ReflectionTestUtils.setField(cookieHelper, "cookieSecure", false);
        AuthController authController = new AuthController(authService, cookieHelper);
        MockHttpServletResponse servletResponse = new MockHttpServletResponse();
        when(authService.login(any())).thenReturn(new AuthResponse("access", "refresh", "admin"));

        assertThat(authController.login(new LoginRequest("admin", "password"), servletResponse).getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(servletResponse.getHeaders("Set-Cookie")).hasSize(2);

        MockHttpServletRequest request = new MockHttpServletRequest();
        MockHttpServletResponse refreshResponse = new MockHttpServletResponse();
        when(authService.refresh("refresh")).thenReturn(new AuthResponse("new-access", "new-refresh", "admin"));
        assertThat(authController.refresh(new RefreshTokenRequest("refresh"), request, refreshResponse).getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(authController.refresh(null, new MockHttpServletRequest(), new MockHttpServletResponse()).getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
        doThrow(new BadCredentialsException("bad")).when(authService).refresh("bad");
        assertThat(authController.refresh(new RefreshTokenRequest("bad"), new MockHttpServletRequest(), new MockHttpServletResponse()).getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
        assertThat(authController.logout(new MockHttpServletResponse()).getStatusCode()).isEqualTo(HttpStatus.NO_CONTENT);
        when(authService.getCurrentUser("admin")).thenReturn(new CurrentUserResponse(UUID.randomUUID(), Set.of("Admin"), null, null));
        assertThat(authController.getCurrentUser(auth("admin", "ROLE_ADMIN")).getBody().roles()).containsExactly("Admin");

        PasswordResetService passwordResetService = mock(PasswordResetService.class);
        PasswordResetController passwordResetController = new PasswordResetController(passwordResetService);
        when(passwordResetService.requestReset("a@test.local")).thenReturn(true);
        when(passwordResetService.requestReset("missing@test.local")).thenReturn(false);
        assertThat(passwordResetController.requestReset(new PasswordResetRequest("a@test.local")).getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(passwordResetController.requestReset(new PasswordResetRequest("missing@test.local")).getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
        assertThat(passwordResetController.confirmReset(new PasswordResetConfirmRequest("token", "password123")).getStatusCode()).isEqualTo(HttpStatus.NO_CONTENT);
        doThrow(new BadCredentialsException("bad")).when(passwordResetService).confirmReset("bad", "password123");
        assertThat(passwordResetController.confirmReset(new PasswordResetConfirmRequest("bad", "password123")).getStatusCode().value()).isEqualTo(400);

        ChatBotService chatBotService = mock(ChatBotService.class);
        ChatController chatController = new ChatController(chatBotService);
        when(chatBotService.handle("s1", "hello", null)).thenReturn(new ChatMessageResponse("s1", ChatAction.FALLBACK, "answer", null, null, false, false));
        assertThat(chatController.message(new ChatMessageRequest("s1", "hello"), null).getBody().message()).isEqualTo("answer");

        GigaChatService gigaChatService = mock(GigaChatService.class);
        GigaChatController gigaChatController = new GigaChatController(gigaChatService);
        when(gigaChatService.getAvailableModels()).thenReturn(List.of("GigaChat"));
        when(gigaChatService.generateResponse("hi", null)).thenReturn("hello");
        when(gigaChatService.getDefaultModel()).thenReturn("GigaChat");
        assertThat(gigaChatController.getAvailableModels().getBody()).containsExactly("GigaChat");
        assertThat(gigaChatController.generateResponse(new com.example.animed.dto.ai.GigaChatMessageRequest("hi", null)).getBody().model()).isEqualTo("GigaChat");
    }

    private Authentication auth(String name, String role) {
        Authentication authentication = mock(Authentication.class);
        java.util.Collection<org.springframework.security.core.GrantedAuthority> authorities = List.of(new SimpleGrantedAuthority(role));
        when(authentication.getName()).thenReturn(name);
        org.mockito.Mockito.doReturn(authorities).when(authentication).getAuthorities();
        return authentication;
    }

    private DoctorDtoResponse doctorDto(UUID doctorId) {
        return new DoctorDtoResponse(doctorId, "Иван", "Ветров", UUID.randomUUID(), 1, "Терапевт", null);
    }

    private DoctorScheduleDtoResponse scheduleDto(UUID doctorId) {
        return new DoctorScheduleDtoResponse(UUID.randomUUID(), doctorId, DayOfWeek.MONDAY, LocalTime.of(9, 0), LocalTime.of(18, 0), null, null, 30, true);
    }

    private DoctorScheduleRequest scheduleRequest() {
        return new DoctorScheduleRequest(DayOfWeek.MONDAY, LocalTime.of(9, 0), LocalTime.of(18, 0), null, null, 30, true);
    }

    private DoctorScheduleOverrideDtoResponse overrideDto(UUID doctorId) {
        return new DoctorScheduleOverrideDtoResponse(UUID.randomUUID(), doctorId, LocalDate.now().plusDays(1), true, LocalTime.of(9, 0), LocalTime.of(12, 0), null, null, 30);
    }

    private DoctorScheduleOverrideRequest overrideRequest() {
        return new DoctorScheduleOverrideRequest(LocalDate.now().plusDays(1), true, LocalTime.of(9, 0), LocalTime.of(12, 0), null, null, 30);
    }

    private DoctorSlotDtoResponse slotDto(UUID doctorId) {
        return new DoctorSlotDtoResponse(UUID.randomUUID(), doctorId, "Иван", "Ветров", LocalDate.now().plusDays(1), LocalTime.of(9, 0), LocalTime.of(9, 30), "AVAILABLE");
    }

    private ServiceCatalogUpsertRequest serviceRequest(UUID doctorId) {
        return new ServiceCatalogUpsertRequest("Осмотр", "Описание", BigDecimal.TEN, 30, List.of(doctorId));
    }

    private AppointmentDtoResponse appointmentDto(UUID appointmentId, UUID doctorId, UUID clientId) {
        return new AppointmentDtoResponse(appointmentId, doctorId, "Иван", "Ветров", clientId, UUID.randomUUID(), "Барсик", 1L, "Осмотр", BigDecimal.TEN, LocalDateTime.now(), "Причина", "NEW", LocalDateTime.now(), 30, true);
    }
}
