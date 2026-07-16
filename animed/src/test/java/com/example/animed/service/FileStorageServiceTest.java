package com.example.animed.service;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.mock.web.MockMultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class FileStorageServiceTest {
    @TempDir
    Path tempDir;

    String originalUserDir;

    @AfterEach
    void restoreUserDir() {
        if (originalUserDir != null) {
            System.setProperty("user.dir", originalUserDir);
        }
    }

    @Test
    void saveImageStoresMultipartFileAndPrepareUrlBuildsStaticUrl() {
        originalUserDir = System.getProperty("user.dir");
        System.setProperty("user.dir", tempDir.toString());
        FileStorageService service = new FileStorageService();
        MockMultipartFile file = new MockMultipartFile("file", "avatar.jpg", "image/jpeg", "bytes".getBytes());

        String relativePath = service.saveImage(file, "pets/avatars");

        assertThat(relativePath).startsWith("pets/avatars/").endsWith(".jpg");
        assertThat(Files.exists(tempDir.resolve("uploads").resolve(relativePath))).isTrue();
        assertThat(service.prepareUrl("http://localhost:8080", relativePath))
                .startsWith("http://localhost:8080/static/pets/avatars/");
        assertThat(service.prepareUrl("http://localhost:8080", "http://cdn/image.jpg")).isEqualTo("http://cdn/image.jpg");
        assertThat(service.prepareUrl("http://localhost:8080", null)).isNull();
    }

    @Test
    void saveImageReturnsNullForEmptyFileAndDefaultsExtension() {
        originalUserDir = System.getProperty("user.dir");
        System.setProperty("user.dir", tempDir.toString());
        FileStorageService service = new FileStorageService();

        assertThat(service.saveImage(null, "pets/avatars")).isNull();
        assertThat(service.saveImage(new MockMultipartFile("file", new byte[0]), "pets/avatars")).isNull();

        String relativePath = service.saveImage(new MockMultipartFile("file", "avatar", "image/png", "bytes".getBytes()), "pets/avatars");
        assertThat(relativePath).endsWith(".png");
    }

    @Test
    void deleteFileIgnoresUnsafePathsAndDeletesSafeRelativeFiles() throws Exception {
        originalUserDir = System.getProperty("user.dir");
        System.setProperty("user.dir", tempDir.toString());
        FileStorageService service = new FileStorageService();
        Path file = tempDir.resolve("uploads/pets/photos/photo.jpg");
        Files.createDirectories(file.getParent());
        Files.writeString(file, "content");

        service.deleteFile(null);
        service.deleteFile("");
        service.deleteFile("http://cdn/photo.jpg");
        service.deleteFile("/absolute/photo.jpg");
        service.deleteFiles(null);
        service.deleteFiles(List.of());
        service.deleteFiles(List.of("pets/photos/photo.jpg"));

        assertThat(Files.exists(file)).isFalse();
        assertThatThrownBy(() -> service.deleteFile("../outside.txt"))
                .isInstanceOf(IllegalArgumentException.class);
    }
}
