# URL Shortener

轻量级短链服务 | Lightweight URL Shortening Service

## 功能特性 | Features

- ✅ 生成短链接 | Generate short URLs
- ✅ 重定向到原链接 | Redirect to original URLs
- ✅ 访问统计 | Access statistics
- ✅ 自定义短链 | Custom short codes
- ✅ 链接过期管理 | URL expiration management
- ✅ 内存/文件存储 | Memory/File storage
- ✅ RESTful API | RESTful API

## 快速开始 | Quick Start

### 安装依赖 | Install Dependencies

```bash
npm install
```

### 开发模式 | Development

```bash
npm run dev
```

### 生产模式 | Production

```bash
npm run build
npm start
```

## API 接口 | API Endpoints

### 创建短链接 | Create Short URL

```bash
POST /api/shorten
Content-Type: application/json

{
  "url": "https://example.com/very/long/url",
  "customCode": "my-custom",  // optional
  "expiryHours": 24            // optional
}
```

Response:
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "shortCode": "abc123",
    "originalUrl": "https://example.com/...",
    "clicks": 0,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "expiresAt": "2024-01-02T00:00:00.000Z",
    "fullShortUrl": "http://localhost:3000/abc123"
  }
}
```

### 重定向 | Redirect

```bash
GET /:shortCode
```

自动重定向到原链接 | Auto-redirect to original URL

### 获取统计 | Get Statistics

```bash
# Get single URL stats
GET /api/stats/:shortCode

# Get all stats summary
GET /api/stats

# Get all URLs
GET /api/urls

# Get top URLs by clicks
GET /api/stats (includes topUrls)

# Get recent URLs
GET /api/stats (includes recentUrls)
```

### 删除链接 | Delete URL

```bash
DELETE /api/urls/:id
```

## 环境变量 | Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `3000` |
| `BASE_URL` | Base URL for short links | `http://localhost:${PORT}` |
| `FILE_STORAGE` | Enable file storage (`true`/`false`) | `false` |
| `STORAGE_PATH` | Path to storage file | `./data/urls.json` |

### 使用示例 | Usage Examples

```bash
# Memory storage (default)
node dist/index.js

# File storage
FILE_STORAGE=true STORAGE_PATH=./data/urls.json node dist/index.js

# Custom port
PORT=8080 node dist/index.js

# Production with base URL
BASE_URL=https://short.example.com PORT=3000 node dist/index.js
```

## Docker 部署 | Docker Deployment

### 构建镜像 | Build Image

```bash
docker build -t url-shortener .
```

### 运行容器 | Run Container

```bash
# Memory storage
docker run -p 3000:3000 url-shortener

# File storage with persistent volume
docker run -p 3000:3000 \
  -v $(pwd)/data:/app/data \
  -e FILE_STORAGE=true \
  -e STORAGE_PATH=/app/data/urls.json \
  url-shortener
```

### Docker Compose

```bash
docker-compose up -d
```

## 项目结构 | Project Structure

```
url-shortener/
├── src/
│   ├── index.ts      # Server entry point
│   ├── shortener.ts  # Short URL generation
│   ├── redirect.ts   # Redirect handling
│   ├── stats.ts      # Statistics
│   └── storage.ts    # Data storage
├── data/             # Storage directory (file mode)
├── dist/             # Compiled JavaScript
├── package.json
├── tsconfig.json
├── Dockerfile
└── README.md
```

## 技术栈 | Tech Stack

- **Runtime**: Node.js
- **Language**: TypeScript
- **Framework**: Express
- **Storage**: Memory / JSON file
- **UUID**: uuid package

## 开发 | Development

```bash
# Install dependencies
npm install

# Compile TypeScript
npm run build

# Run with nodemon (auto-reload)
npm run dev

# Run tests (if implemented)
npm test
```

## License

ISC
