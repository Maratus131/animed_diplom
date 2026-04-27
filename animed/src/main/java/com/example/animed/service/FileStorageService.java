package com.example.animed.service;

import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Collection;
import java.util.UUID;

@Service
public class FileStorageService {

    private final String ROOT = "uploads";

    public String saveImage(MultipartFile file, String folder) {
        if (file == null || file.isEmpty()) {
            return null;
        }
        try {
            String projectDir = System.getProperty("user.dir");
            File uploadDir = new File(projectDir + "/" + ROOT + "/" + folder);

            if (!uploadDir.exists() && !uploadDir.mkdirs()) {
                throw new RuntimeException("Не удалось создать папку: " + uploadDir.getAbsolutePath());
            }

            String originalFilename = file.getOriginalFilename();
            String extension = StringUtils.getFilenameExtension(originalFilename);

            if (extension == null || extension.isBlank()) {
                extension = "png";
            }

            String filename = UUID.randomUUID() + "." + extension;
            File destination = new File(uploadDir, filename);

            file.transferTo(destination);

            return folder + "/" + filename;

        } catch (IOException e) {
            throw new RuntimeException("Ошибка сохранения файла", e);
        }
    }

    public String prepareUrl(String baseUrl, String imagePath) {
        if (imagePath == null || imagePath.isEmpty() || imagePath.startsWith("http")) {
            return imagePath;
        }
        String path = imagePath.startsWith("/") ? imagePath : "/" + imagePath;
        return baseUrl + "/static" + path;
    }

    public void deleteFile(String relativePath) {
        if (relativePath == null
                || relativePath.isBlank()
                || relativePath.startsWith("http")
                || relativePath.startsWith("/")) {
            return;
        }

        try {
            Path rootPath = Paths.get(System.getProperty("user.dir"), ROOT)
                    .toAbsolutePath()
                    .normalize();

            Path filePath = rootPath.resolve(relativePath)
                    .normalize();

            if (!filePath.startsWith(rootPath)) {
                throw new IllegalArgumentException("Invalid file path: " + relativePath);
            }

            Files.deleteIfExists(filePath);
        } catch (IOException e) {
            throw new RuntimeException("Не удалось удалить файл: " + relativePath, e);
        }
    }

    public void deleteFiles(Collection<String> relativePaths) {
        if (relativePaths == null || relativePaths.isEmpty()) {
            return;
        }

        relativePaths.forEach(this::deleteFile);
    }

}
