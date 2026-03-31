package com.bytehop.controller;

import com.bytehop.constants.AppConstants;
import com.bytehop.dto.FileMetadata;
import com.bytehop.exception.FileShareNotFoundException;
import com.bytehop.exception.FileTooLargeException;
import com.bytehop.model.ApiResponse;
import com.bytehop.service.FileSharerService;
import com.bytehop.utils.PortUtils;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.mvc.method.annotation.StreamingResponseBody;

import java.io.*;
import java.net.Socket;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

@Slf4j
@RestController
@RequestMapping("/api")
public class FileController {

    private final FileSharerService fileSharerService;

    @Value("${bytehop.upload.dir}")
    private String uploadDir;

    @Value("${bytehop.upload.max-size}")
    private long maxFileSize;

    public FileController(FileSharerService fileSharerService) {
        this.fileSharerService = fileSharerService;
    }

    @GetMapping("/health")
    public ResponseEntity<ApiResponse<String>> health() {
        String status = AppConstants.MSG_HEALTH_OK
                + " Active shares: " + fileSharerService.getActiveShareCount();
        return ResponseEntity.ok(ApiResponse.success(status));
    }

    @PostMapping("/upload")
    public ResponseEntity<ApiResponse<FileMetadata>> uploadFile(
            @RequestParam("file") MultipartFile file) {

        log.info("Upload request — name: '{}', size: {} bytes",
                file.getOriginalFilename(), file.getSize());

        if (file.isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(AppConstants.MSG_FILE_EMPTY));
        }

        if (file.getSize() > maxFileSize) {
            throw new FileTooLargeException(
                    "File is " + PortUtils.readableFileSize(file.getSize())
                            + ". Maximum allowed size is "
                            + PortUtils.readableFileSize(maxFileSize) + ".");
        }

        try {
            Path uploadPath = Paths.get(uploadDir);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            String originalFilename = (file.getOriginalFilename() != null
                    && !file.getOriginalFilename().isBlank())
                    ? file.getOriginalFilename()
                    : AppConstants.DEFAULT_FILENAME;

            String storedFilename = UUID.randomUUID()
                    + AppConstants.UUID_SEPARATOR
                    + originalFilename;

            Path filePath = uploadPath.resolve(storedFilename);
            file.transferTo(filePath.toFile());

            int port = fileSharerService.offerFile(filePath.toString());

            FileMetadata metadata = new FileMetadata(
                    port,
                    originalFilename,
                    file.getSize(),
                    PortUtils.readableFileSize(file.getSize()),
                    file.getContentType() != null
                            ? file.getContentType()
                            : "application/octet-stream"
            );

            log.info("Upload complete — '{}' ready on port {}", originalFilename, port);

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success(AppConstants.MSG_UPLOAD_SUCCESS, metadata));

        } catch (IOException e) {
            log.error("Upload failed: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(AppConstants.MSG_UPLOAD_FAILED));
        }
    }

    @GetMapping("/download/{port}")
    public ResponseEntity<StreamingResponseBody> downloadFile(
            @PathVariable int port) {

        log.info("Download request — port: {}", port);

        if (!fileSharerService.isPortActive(port)) {
            throw new FileShareNotFoundException(
                    "No active file share for code: " + port
                            + ". It may have expired or the code is wrong.");
        }

        try {
            Socket socket = new Socket("localhost", port);
            InputStream socketInput = socket.getInputStream();
            String filename = readFilenameHeader(socketInput);

            log.info("Streaming '{}' from port {}", filename, port);

            StreamingResponseBody responseBody = outputStream -> {
                try {
                    byte[] buffer = new byte[AppConstants.TRANSFER_BUFFER_SIZE];
                    int bytesRead;
                    long totalStreamed = 0;
                    while ((bytesRead = socketInput.read(buffer)) != -1) {
                        outputStream.write(buffer, 0, bytesRead);
                        totalStreamed += bytesRead;
                    }
                    outputStream.flush();
                    log.info("Streamed '{}' — {} bytes", filename, totalStreamed);
                } catch (IOException e) {
                    log.error("Streaming error port {}: {}", port, e.getMessage());
                } finally {
                    try {
                        socketInput.close();
                        socket.close();
                    } catch (IOException e) {
                        log.warn("Error closing socket port {}: {}", port, e.getMessage());
                    }
                }
            };

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.set(HttpHeaders.CONTENT_DISPOSITION,
                    "attachment; filename=\"" + filename + "\"");

            return new ResponseEntity<>(responseBody, headers, HttpStatus.OK);

        } catch (IOException e) {
            log.error("Socket connect failed for port {}: {}", port, e.getMessage(), e);
            throw new FileShareNotFoundException(AppConstants.MSG_DOWNLOAD_FAILED);
        }
    }

    private String readFilenameHeader(InputStream input) throws IOException {
        StringBuilder sb = new StringBuilder();
        int b;
        while ((b = input.read()) != -1) {
            if ((char) b == '\n') break;
            sb.append((char) b);
        }
        String header = sb.toString().trim();
        if (header.startsWith(AppConstants.FILENAME_HEADER_PREFIX)) {
            return header.substring(
                    AppConstants.FILENAME_HEADER_PREFIX.length()).trim();
        }
        return AppConstants.DEFAULT_FILENAME;
    }

}