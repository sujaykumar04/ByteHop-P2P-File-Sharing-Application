package com.bytehop.constants;

public final class AppConstants {

    private AppConstants() {}

    // ── Socket Wire Protocol ───────────────────────────
    public static final String FILENAME_HEADER_PREFIX = "Filename: ";
    public static final String HEADER_TERMINATOR = "\n";

    // ── File Transfer ──────────────────────────────────
    public static final int TRANSFER_BUFFER_SIZE = 8192;

    // ── Upload ─────────────────────────────────────────
    public static final String DEFAULT_FILENAME = "unnamed-file";
    public static final String UUID_SEPARATOR = "_";

    // ── Cleanup ────────────────────────────────────────
    public static final long FILE_EXPIRY_MINUTES = 30;

    // ── Thread Pool ────────────────────────────────────
    public static final int MAX_SOCKET_THREADS = 50;

    // ── API Messages ───────────────────────────────────
    public static final String MSG_UPLOAD_SUCCESS = "File uploaded! Share this invite code.";
    public static final String MSG_FILE_EMPTY = "No file selected. Please choose a file.";
    public static final String MSG_UPLOAD_FAILED = "Failed to process upload. Please try again.";
    public static final String MSG_DOWNLOAD_FAILED = "Could not retrieve file. Code may be invalid or expired.";
    public static final String MSG_HEALTH_OK = "ByteHop is running!";

}