package com.bytehop.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class FileMetadata {

    private int port;
    private String originalFilename;
    private long fileSizeBytes;
    private String fileSizeReadable;
    private String contentType;

}
