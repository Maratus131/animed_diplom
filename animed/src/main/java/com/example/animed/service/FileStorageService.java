package com.example.animed.service;

import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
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
            if (!uploadDir.exists()) uploadDir.mkdirs();

            String extension = StringUtils.getFilenameExtension(file.getOriginalFilename());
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
}