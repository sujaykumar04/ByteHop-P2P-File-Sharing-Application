package com.bytehop.service;

import com.bytehop.constants.AppConstants;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.attribute.BasicFileAttributes;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.stream.Stream;

@Slf4j
@Service
@EnableScheduling
public class FileCleanupService {

    @Value("${bytehop.upload.dir}")
    private String uploadDir;

    @Scheduled(fixedDelay = 600_000)
    public void cleanupExpiredFiles() {
        log.debug("Running scheduled file cleanup...");
        Path uploadPath = Paths.get(uploadDir);
        if (!Files.exists(uploadPath)) {
            log.debug("Upload directory does not exist yet, skipping cleanup.");
            return;
        }
        Instant cutoff = Instant.now()
                .minus(AppConstants.FILE_EXPIRY_MINUTES, ChronoUnit.MINUTES);
        int deletedCount = 0;
        try (Stream<Path> files = Files.list(uploadPath)) {
            for (Path filePath : files.toList()) {
                try {
                    BasicFileAttributes attrs =
                            Files.readAttributes(filePath, BasicFileAttributes.class);
                    if (attrs.creationTime().toInstant().isBefore(cutoff)) {
                        File file = filePath.toFile();
                        if (file.delete()) {
                            log.info("Cleanup: deleted '{}'", file.getName());
                            deletedCount++;
                        }
                    }
                } catch (Exception e) {
                    log.warn("Cleanup: could not process '{}': {}",
                            filePath.getFileName(), e.getMessage());
                }
            }
        } catch (Exception e) {
            log.error("Cleanup job failed: {}", e.getMessage());
        }
        if (deletedCount > 0) {
            log.info("Cleanup: deleted {} expired file(s).", deletedCount);
        } else {
            log.debug("Cleanup: no expired files found.");
        }
    }

}