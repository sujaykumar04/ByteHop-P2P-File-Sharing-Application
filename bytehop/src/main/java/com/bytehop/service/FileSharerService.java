package com.bytehop.service;

import com.bytehop.constants.AppConstants;
import com.bytehop.utils.PortUtils;
import jakarta.annotation.PreDestroy;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.*;
import java.net.ServerSocket;
import java.net.Socket;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.*;

@Slf4j
@Service
public class FileSharerService {

    private final Map<Integer, String> activeShares = new ConcurrentHashMap<>();

    private final ThreadPoolExecutor socketThreadPool = new ThreadPoolExecutor(
            10,
            AppConstants.MAX_SOCKET_THREADS,
            60L,
            TimeUnit.SECONDS,
            new LinkedBlockingQueue<>(100),
            new ThreadPoolExecutor.CallerRunsPolicy()
    );

    private final PortUtils portUtils;

    @Value("${bytehop.socket.timeout}")
    private int socketTimeout;

    public FileSharerService(PortUtils portUtils) {
        this.portUtils = portUtils;
    }

    public int offerFile(String filePath) {
        Set<Integer> usedPorts = activeShares.keySet();
        int port = portUtils.findAvailablePort(usedPorts);
        activeShares.put(port, filePath);
        log.info("File registered on port {}: {}", port, new File(filePath).getName());
        socketThreadPool.submit(() -> startSocketServer(port));
        log.debug("Thread pool — active: {}, queue: {}, completed: {}",
                socketThreadPool.getActiveCount(),
                socketThreadPool.getQueue().size(),
                socketThreadPool.getCompletedTaskCount());
        return port;
    }

    public boolean isPortActive(int port) {
        return activeShares.containsKey(port);
    }

    public int getActiveShareCount() {
        return activeShares.size();
    }

    private void startSocketServer(int port) {
        String filePath = activeShares.get(port);
        if (filePath == null) {
            log.error("No file found for port {}", port);
            return;
        }
        log.info("Socket server waiting on port {} for: {}",
                port, new File(filePath).getName());
        try (ServerSocket serverSocket = new ServerSocket(port)) {
            serverSocket.setSoTimeout(socketTimeout);
            Socket clientSocket = serverSocket.accept();
            log.info("Downloader connected from {} on port {}",
                    clientSocket.getInetAddress(), port);
            new FileSenderRunnable(clientSocket, filePath, port).run();
        } catch (java.net.SocketTimeoutException e) {
            log.warn("Port {} timed out — no downloader connected within {}ms",
                    port, socketTimeout);
        } catch (IOException e) {
            log.error("Socket server error on port {}: {}", port, e.getMessage());
        } finally {
            cleanup(port);
        }
    }

    private void cleanup(int port) {
        String filePath = activeShares.remove(port);
        if (filePath != null) {
            File file = new File(filePath);
            if (file.exists() && file.delete()) {
                log.info("Temp file deleted: {}", filePath);
            }
        }
        log.info("Port {} released", port);
    }

    @PreDestroy
    public void shutdown() {
        log.info("Shutting down FileSharerService...");
        socketThreadPool.shutdown();
        try {
            if (!socketThreadPool.awaitTermination(10, TimeUnit.SECONDS)) {
                socketThreadPool.shutdownNow();
            }
        } catch (InterruptedException e) {
            socketThreadPool.shutdownNow();
            Thread.currentThread().interrupt();
        }
    }

    private static class FileSenderRunnable implements Runnable {

        private final Socket clientSocket;
        private final String filePath;
        private final int port;

        FileSenderRunnable(Socket clientSocket, String filePath, int port) {
            this.clientSocket = clientSocket;
            this.filePath = filePath;
            this.port = port;
        }

        @Override
        public void run() {
            File file = new File(filePath);
            String filename = extractOriginalFilename(file.getName());
            log.info("Sending '{}' to {} via port {}",
                    filename, clientSocket.getInetAddress(), port);
            try (FileInputStream fis = new FileInputStream(file);
                 OutputStream out = clientSocket.getOutputStream()) {
                String header = AppConstants.FILENAME_HEADER_PREFIX
                        + filename
                        + AppConstants.HEADER_TERMINATOR;
                out.write(header.getBytes());
                byte[] buffer = new byte[AppConstants.TRANSFER_BUFFER_SIZE];
                int bytesRead;
                long totalSent = 0;
                while ((bytesRead = fis.read(buffer)) != -1) {
                    out.write(buffer, 0, bytesRead);
                    totalSent += bytesRead;
                }
                out.flush();
                log.info("Sent '{}' — {} bytes", filename, totalSent);
            } catch (IOException e) {
                log.error("Error sending file on port {}: {}", port, e.getMessage());
            } finally {
                try {
                    clientSocket.close();
                } catch (IOException e) {
                    log.warn("Error closing socket port {}: {}", port, e.getMessage());
                }
            }
        }

        private String extractOriginalFilename(String storedName) {
            int idx = storedName.indexOf(AppConstants.UUID_SEPARATOR);
            if (idx != -1 && idx < storedName.length() - 1) {
                return storedName.substring(idx + 1);
            }
            return storedName;
        }
    }

}
