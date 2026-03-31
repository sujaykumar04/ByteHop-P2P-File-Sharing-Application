# ByteHop 🚀
### P2P File Sharing Application

ByteHop enables direct peer-to-peer file transfers between devices using invite codes mapped to dynamic TCP ports. No cloud storage. No file size restrictions beyond configuration. Files transfer directly between peers via socket streams.

---

## Tech Stack

**Backend**
- Java 21 + Spring Boot 3.5
- Raw TCP Socket Programming
- Dynamic port allocation (49152–65535)
- ThreadPoolExecutor for concurrent transfers
- StreamingResponseBody for zero-memory-buffer file delivery
- Spring MVC REST APIs

**Frontend**
- Next.js 14 + TypeScript
- Framer Motion animations
- Tailwind CSS + Glassmorphism
- Axios for API communication
- React Dropzone for file handling

---

## How It Works

1. **Sender** uploads a file → backend saves to temp directory
2. Backend assigns a random **ephemeral port** as the invite code
3. A `ServerSocket` opens on that port in a dedicated thread
4. **Receiver** enters the invite code → backend opens a `Socket` to that port
5. File bytes stream directly from sender's socket to receiver's HTTP response
6. Temp file is deleted after transfer — no storage used

---

## Architecture
```
Sender (Browser)
      │
      │ POST /api/upload (multipart)
      ▼
Spring Boot Backend ──► saves file to temp dir
      │                ──► assigns port 54231
      │                ──► starts ServerSocket(54231)
      │
      │ returns { port: 54231 }
      ▼
Sender shares code "54231" with Receiver

Receiver (Browser)
      │
      │ GET /api/download/54231
      ▼
Spring Boot Backend ──► opens Socket("localhost", 54231)
      │                ──► streams bytes → HTTP response
      │
      ▼
File downloads on Receiver's device
```

---

## Local Demo Setup

### Prerequisites
- Java 21+
- Node.js 18+
- Maven

### Run Backend
```bash
cd bytehop_Backend
./mvnw spring-boot:run
```
Backend starts on `http://localhost:8080`

### Run Frontend
```bash
cd bytehop_Frontend
npm install
npm run dev
```
Frontend starts on `http://localhost:3000`

### Cross-Device Demo (Same WiFi)
1. Find your machine's local IP — **System Settings → WiFi → Details → IP Address**
2. On another device connected to the same WiFi, open: `http://[YOUR-IP]:3000`
3. Upload from one device, receive on the other using the invite code

---

## Key Features
- 🚀 Rocket launch animation on file send
- 🌌 Animated space background with stars and meteors
- 🌙 Dark / Light mode
- 📡 Real-time transfer animations
- 🔒 No tracking, no accounts, no cloud storage
- ♻️ Auto cleanup of expired files after 30 minutes
- ⚡ Supports up to 100MB files
- 🔄 50 concurrent transfers via bounded thread pool

---

## Project Structure
```
ByteHop/
├── bytehop_Backend/
│   └── src/main/java/com/bytehop/
│       ├── controller/FileController.java
│       ├── service/FileSharerService.java
│       ├── service/FileCleanupService.java
│       ├── config/CorsConfig.java
│       ├── utils/PortUtils.java
│       ├── model/ApiResponse.java
│       ├── dto/FileMetadata.java
│       ├── exception/
│       └── constants/AppConstants.java
│
└── bytehop_Frontend/
    └── src/app/
        ├── page.tsx
        ├── layout.tsx
        ├── globals.css
        └── components/
            ├── FileUpload.tsx
            ├── FileDownload.tsx
            ├── InviteCode.tsx
            ├── SpaceBackground.tsx
            ├── ThemeToggle.tsx
            └── CustomCursor.tsx
```

---

## Author
**Sujay Kumar** — [GitHub](https://github.com/sujaykumar04) · [LinkedIn](https://linkedin.com/in/sujaykumar)

