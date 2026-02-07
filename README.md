# YouTube Transcript API (REST-only)

RESTful API lấy transcript + metadata cơ bản từ YouTube.

## Yêu cầu

- Node.js 18+

## Chạy local (Android/Termux ok)

```bash
npm install
npm run dev
```

Server: `http://localhost:8386`

## API nhanh

**GET** `/api/ytb-transcript?videoId=VIDEO_ID`  
**GET** `/api/ytb-transcript?url=YOUTUBE_URL`  
Tùy chọn: `lang` (mặc định `en`), `fallback` (`true`/`false`)

Ví dụ:
```bash
curl "http://localhost:8386/api/ytb-transcript?videoId=dQw4w9WgXcQ"
```

**GET** `/api/ytb-transcript?action=languages&videoId=VIDEO_ID`

## Cloudflare Tunnel (public URL)

```bash
cloudflared tunnel --url http://127.0.0.1:8386
```

URL public có dạng `https://xxxx.trycloudflare.com`.  
Gọi API:
```bash
curl "https://xxxx.trycloudflare.com/api/ytb-transcript?videoId=dQw4w9WgXcQ"
```

## Ghi chú

- Chỉ còn RESTful API (không có UI).
- CORS bật sẵn trong `next.config.js`.
