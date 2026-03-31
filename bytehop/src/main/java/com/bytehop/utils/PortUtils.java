package com.bytehop.utils;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.net.ServerSocket;
import java.util.Random;
import java.util.Set;

@Component
public class PortUtils {

    @Value("${bytehop.port.range-start}")
    private int rangeStart;

    @Value("${bytehop.port.range-end}")
    private int rangeEnd;

    private final Random random = new Random();

    public int generatePort() {
        return random.nextInt(rangeEnd - rangeStart) + rangeStart;
    }

    public boolean isPortAvailable(int port) {
        try (ServerSocket socket = new ServerSocket(port)) {
            socket.setReuseAddress(true);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    public int findAvailablePort(Set<Integer> usedPorts) {
        int port;
        int attempts = 0;
        do {
            port = generatePort();
            attempts++;
            if (attempts > 100) {
                throw new RuntimeException(
                        "Could not find a free port after 100 attempts.");
            }
        } while (usedPorts.contains(port) || !isPortAvailable(port));
        return port;
    }

    public static String readableFileSize(long bytes) {
        if (bytes < 1024) return bytes + " B";
        if (bytes < 1024 * 1024) return String.format("%.1f KB", bytes / 1024.0);
        if (bytes < 1024 * 1024 * 1024) return String.format("%.1f MB", bytes / (1024.0 * 1024));
        return String.format("%.1f GB", bytes / (1024.0 * 1024 * 1024));
    }

}