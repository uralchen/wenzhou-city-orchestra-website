# 温州城交交响乐团官网 & 温城交乐队学院系统

> 双系统合一的全栈 Web 应用：**对外宣传官网** + **学院教务管理系统**。

| 维度 | 当前状态 |
|------|---------|
| 功能完整度 | 约 85%（官网与学院系统可内网试用） |
| 生产就绪度 | 约 70%（代码与脚本已就绪，待云数据库 / OSS / 服务器） |
| 推荐部署方式 | **VPS / 云服务器**（不推荐 Vercel 等无状态平台） |

---

## 项目简介

本项目服务于温州城交交响乐团，包含两个逻辑独立、共用代码库的子系统：

### A. 公开官网（品牌与宣传）

面向公众展示乐团信息、演出公告、媒体内容、合作伙伴，并提供咨询与邮件订阅入口。

主要页面：`/`、`/about`、`/concerts`、`/musicians`、`/media`、`/partners`、`/contact`

### B. 温城交乐队学院（教务管理）

面向学生、教师、教务处、学务处的内部管理系统，涵盖选课、成绩、课表、权限、审计等完整教务流程。

主要入口：`/academy/login` → 按角色进入对应门户

> **核心原则**：公开官网 = 品牌展示；学院系统 = 教学管理。静态展示内容走 JSON，业务数据走数据库，两者不混用。

---

## 技术栈

| 层级 | 技术 |
|------|------|
| 框架 | Next.js 14（App Router）+ React 18 |
| 样式 | TailwindCSS 3 |
| 数据库 | Prisma 6 + **SQLite**（开发）→ **PostgreSQL**（生产目标） |
| 认证 | NextAuth 4（Credentials + JWT Session） |
| 权限 | RBAC（7 种角色 + 14 项细粒度权限） |
| 校验 | Zod |
| 邮件 | Resend（可选） |
| 人机验证 | Cloudflare Turnstile（可选） |

---

## 快速开始（本地开发）

### 前置要求

- Node.js >= 18
- npm

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

```bash
cp .env.example .env.local
```

编辑 `.env.local`，至少设置 `NEXTAUTH_SECRET`（可用 `openssl rand -base64 32` 生成）。

### 3. 初始化数据库

```bash
npx prisma generate
npx prisma migrate deploy   # 或 npx prisma db push（仅开发）
```

### 4. 导入种子数据（可选）

```bash
npx tsx scripts/seed-admin.ts    # 管理员账号与角色权限
npx tsx scripts/seed-teachers.ts # 示例教师数据
npm run seed                     # 其他基础数据
```

> ⚠️ 种子脚本在开发环境未设置 `SEED_PASSWORD` 时仍可能写入 `123456`。本地现有账号已改为强密码；上线前请用 `npm run admin:set-password` 再确认一遍。

### 5. 启动开发服务器

```bash
npm run dev
```

访问 [http://localhost:3000](http://localhost:3000)

### 6. 生产模式本地验证

```bash
npm run build
npm run start
```

---

## 主要访问地址

### 公开官网

| 页面 | 地址 |
|------|------|
| 首页 | http://localhost:3000 |
| 关于乐团 | http://localhost:3000/about |
| 演出公告 | http://localhost:3000/concerts |
| 乐团成员 | http://localhost:3000/musicians |
| 媒体库 | http://localhost:3000/media |
| 联系我们 | http://localhost:3000/contact |

### 学院系统

| 页面 | 地址 | 需登录 |
|------|------|--------|
| 学院主页 | http://localhost:3000/academy | 否 |
| 在线报名 | http://localhost:3000/academy/apply | 否 |
| 统一登录 | http://localhost:3000/academy/login | — |
| 学生门户 | http://localhost:3000/academy/student | 是 |
| 教师门户 | http://localhost:3000/academy/teacher | 是 |
| 教务处后台 | http://localhost:3000/academy/admin | 是 |
| 学务处后台 | http://localhost:3000/academy/student-affairs | 是 |
| 内容管理 | http://localhost:3000/academy/admin/content-map | 是（仅 dean/devops） |

### 开发工具

```bash
npx prisma studio   # 可视化数据库管理（http://localhost:5555）
```

---

## 角色与测试账号

登录入口：`/academy/login`（`/login` 会自动重定向至此）

| 角色 | 说明 | 种子账号示例 | 密码 |
|------|------|-------------|------|
| dean | 院长，最高权限 | `dean` | 本地已改为强密码，不再使用 `123456` |
| devops | 开发/运维，含内容管理 | `devops` | 同上 |
| academic_office | 教务处 | `academic` | 同上 |
| academic_assistant | 教务助理 | `assistant` | 同上 |
| teacher | 教师 | `teacher` / `T01` | 同上 |
| student | 学生 | `student` / `2025001` | 同上 |
| student_affairs | 学务处 | `student_affairs` | 同上 |

---

## 项目结构

```
├── app/                        # Next.js 页面与 API 路由
│   ├── page.tsx                # 官网首页
│   ├── about/ concerts/ ...    # 公开页面
│   ├── academy/                # 学院系统（学生/教师/教务/学务）
│   └── api/                    # REST API（70+ 路由）
├── components/                 # 可复用 UI 组件
├── lib/
│   ├── services/               # 业务逻辑层
│   ├── repositories/           # 数据访问层
│   ├── auth/                   # 认证与权限校验
│   ├── storage/                # 本地 / 阿里云 OSS 上传
│   └── permissions/            # RBAC 权限定义
├── data/
│   ├── content-map.json        # 官网 CMS 内容（首页/关于/演出/媒体等）
│   ├── musicians.json          # 乐团成员（已与 Content Map 真实成员对齐）
│   └── events.json             # 演出数据（已与 Content Map 对齐）
├── prisma/
│   ├── schema.prisma           # 数据库模型（开发为 SQLite）
│   ├── migrations/             # 数据库迁移
│   └── dev.db                  # SQLite 开发数据库（不入库）
├── public/uploads/             # 本地上传文件（配置 OSS 后自动改走云存储）
├── deploy/nginx.conf           # Nginx 反代模板
├── docker-compose.yml          # 本地/服务器 PostgreSQL
├── Dockerfile                  # 生产镜像
├── scripts/                    # 种子、迁移、备份、部署
├── middleware.ts               # 路由保护、权限与限流
└── .env.example                # 环境变量模板
```

---

## 环境变量说明

完整模板见 [`.env.example`](./.env.example)。

| 变量 | 必填 | 说明 |
|------|------|------|
| `DATABASE_URL` | 是 | 本地：`file:./dev.db`；生产：PostgreSQL 连接串 |
| `NEXTAUTH_SECRET` | 是 | JWT 签名密钥，生产必须用强随机值 |
| `NEXTAUTH_URL` | 是 | 站点完整 URL，如 `https://your-domain.com` |
| `RESEND_API_KEY` | 否 | 咨询表单邮件通知 |
| `RESEND_FROM` | 否 | 发件人地址 |
| `CONTACT_RECEIVER` | 否 | 咨询邮件收件人 |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | 否 | Turnstile 前端密钥 |
| `TURNSTILE_SECRET_KEY` | 否 | Turnstile 后端密钥 |
| `OSS_REGION` 等 | 否 | 阿里云 OSS；未填则使用本地上传 |
| `POSTGRES_DATABASE_URL` | 否 | PostgreSQL 迁移目标连接串 |

**环境隔离要求**：

- 开发、测试、生产使用不同的数据库和密钥
- 所有敏感信息通过环境变量注入，**禁止硬编码**
- 生产环境 `NODE_ENV=production`
- CI/CD 密钥存入 GitHub Secrets 等加密存储

---

## 内容管理

官网展示内容通过 **Content Map** 管理，后台入口：

`/academy/admin/content-map`（需 dean 或 devops 角色）

| 数据源 | 用途 | 位置 |
|--------|------|------|
| `data/content-map.json` | 首页、关于、演出、学院介绍等展示内容 | 文件 + API |
| `data/musicians.json` | 乐团成员页备用数据（前台优先读 Content Map） | 静态 JSON |
| Prisma 数据库 | 学生、教师、课程、成绩等业务数据 | SQLite / PostgreSQL |

详细规范见 [`未命名文件夹/CONTENT-MAP.md`](./未命名文件夹/CONTENT-MAP.md)。

---

## 生产部署

### ⚠️ 重要：为什么不推荐 Vercel

本项目当前架构**不适合**部署到 Vercel 等无状态 Serverless 平台：

| 问题 | 原因 |
|------|------|
| SQLite 数据丢失 | Serverless 文件系统临时，重启后数据清空 |
| 上传文件丢失 | `public/uploads/` 写入本地磁盘，无法持久化 |
| Content Map 无法保存 | `content-map.json` 同样写入本地文件系统 |
| Puppeteer PDF 导出失败 | Serverless 无法运行 Chromium |

### 推荐方案：VPS / 云服务器

适合阿里云 ECS、腾讯云 CVM 或任意 Linux VPS。

#### 部署步骤概览

```bash
# 1. 服务器安装 Node.js 18+、PM2、Nginx
# 2. 克隆代码并安装依赖
git clone <repo-url> /var/www/wcso
cd /var/www/wcso
npm ci

# 3. 配置生产环境变量（见 .env.example）
cp .env.example .env.local
# 编辑 .env.local：DATABASE_URL、NEXTAUTH_SECRET、NEXTAUTH_URL 等

# 4. 备份当前数据后构建启动
bash scripts/backup.sh
bash scripts/deploy.sh

# 5. 复制 Nginx 配置并启用 HTTPS
sudo cp deploy/nginx.conf /etc/nginx/sites-available/wcso
sudo ln -s /etc/nginx/sites-available/wcso /etc/nginx/sites-enabled/wcso
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d your-domain.com
```

也可用 Docker：

```bash
docker compose up -d db
docker build -t wcso .
docker run --env-file .env.local -p 3000:3000 wcso
```

---

## 上线前迁移计划

### 第一阶段：数据库迁移（P0，必须）

本地仍使用 SQLite。等 PostgreSQL（阿里云 RDS 或本机 Docker）就绪后执行：

```bash
# 可选：本机先起 PostgreSQL
docker compose up -d

# 在 .env.local 填写
# POSTGRES_DATABASE_URL="postgresql://wcso:wcso@localhost:5432/wcso"

npm run db:migrate-postgres
```

脚本会：导出 SQLite → 在 PostgreSQL 建表 → 导入数据。完成后把 `prisma/schema.prisma` 的 `provider` 改为 `"postgresql"`，并把 `DATABASE_URL` 换成 PostgreSQL 连接串。

### 第二阶段：文件存储迁移（P0，必须）

上传已支持阿里云 OSS。未配置 OSS 时仍保存到 `public/uploads/`。

在 `.env.local` 填写 `OSS_REGION`、`OSS_ACCESS_KEY_ID`、`OSS_ACCESS_KEY_SECRET`、`OSS_BUCKET` 后：

```bash
npm run uploads:sync-oss
```

会把现有图片/视频上传到 OSS，并改写 `content-map.json` 中的地址。之后后台新上传会直接进 OSS。

### 第三阶段：安全加固（P0，必须）

- [x] 为 `/api/upload` 添加登录鉴权
- [x] 种子脚本不再在生产环境写入默认密码 `123456`
- [x] 提供 `npm run admin:set-password` 批量更新现有后台密码
- [x] 移除 `lib/auth.ts` 中 `NEXTAUTH_SECRET` 的 fallback 默认值
- [x] 配置 Cloudflare Turnstile 人机验证（代码已接入，需填密钥）
- [x] 提供 Nginx 反代模板与 Let's Encrypt 步骤（需在服务器执行）
- [x] 登录 / 订阅 / 咨询接口增加速率限制
- [x] 生产环境拒绝弱 `NEXTAUTH_SECRET`
- [ ] 管理后台考虑 IP 白名单或 VPN 访问
- [x] 将现有数据库中的 `123456` 管理员密码改为强密码

### 第四阶段：内容与功能完善（P1）

- [x] 替换 `data/musicians.json` 占位成员为真实数据，并与 Content Map 打通
- [x] 统一品牌文案（「温州交响乐团」→「温州城交交响乐团」）
- [x] 修复邮件订阅功能并添加确认/退订流程
- [ ] 配置 Resend 邮件服务（咨询通知与订阅确认）
- [x] 添加 `robots.txt` 和 `sitemap.xml`
- [x] 媒体库补充现有演出与成员影像

### 第五阶段：运维保障（P1）

- [x] 配置 GitHub Actions CI（lint + build）
- [x] 提供 `npm run backup`（SQLite 文件或 `pg_dump`）
- [ ] OSS 跨区域复制或版本控制
- [ ] 接入 Sentry 异常监控
- [x] 提供 PM2 配置与部署脚本

---

## 上线前验收清单

### 第 1 周进度（已完成于代码）

- [x] 替换乐团成员占位数据，改为读取 Content Map 中的真实成员
- [x] 演出页与详情页改为读取 Content Map，下线虚构曲目示例
- [x] 统一品牌文案为「温州城交交响乐团」
- [x] 隐藏测试公告 / 测试音乐会 / 占位团员
- [x] `/api/upload` 增加内容管理权限校验
- [x] 移除 NextAuth 弱密钥回退
- [x] Prisma 改为读取 `DATABASE_URL`
- [x] 种子脚本禁止在生产环境使用 `123456`
- [x] 订阅确认邮件与退订页
- [x] `robots.txt` / `sitemap.xml`
- [x] `.gitignore` 忽略 `.next` 与本地数据库

### 第 2 周进度（已完成于代码）

- [x] 上传支持阿里云 OSS，未配置时回退本地 `public/uploads`
- [x] 教师照片 / 学生导入 / 课表导入统一走存储层
- [x] SQLite 导出与 PostgreSQL 迁移脚本
- [x] 本地 `docker-compose` PostgreSQL 配置
- [x] 现有文件同步到 OSS 的脚本
- [x] 批量更新后台密码脚本

### 第 3 周进度（已完成于代码，服务器步骤待云资源）

- [x] Dockerfile + Nginx 反代模板 + 部署/备份脚本
- [x] 安全响应头
- [x] 登录 / 订阅 / 咨询限流
- [x] 生产环境弱密钥检查
- [x] 媒体库补上现有照片与视频
- [ ] 购买/绑定域名并启用 HTTPS
- [ ] 在云服务器上执行 `bash scripts/deploy.sh`

### 功能测试

- [ ] 所有导航链接可正常访问
- [ ] 首页视频轮播、公告、订阅表单正常
- [ ] 咨询表单提交并保存（邮件通知可选）
- [ ] 学院登录：学生 / 教师 / 管理员各角色可进入对应门户
- [ ] 选课、成绩录入与审批、课表查看/导出
- [ ] Content Map 编辑后前台即时生效
- [ ] 权限隔离：各角色无法访问未授权页面

### 兼容性

- [ ] Chrome / Safari / Firefox / Edge 正常显示
- [ ] 手机端响应式布局无破版

### 安全

- [ ] HTTPS 证书有效
- [x] 无默认弱密码账户（本地已轮换）
- [x] 上传接口已鉴权
- [x] 公开表单已接入人机验证（需配置 Turnstile 密钥后生效）
- [ ] 管理后台未对公网完全暴露（或已加访问限制）

### SEO 与性能

- [x] 各页面 title / description 已设置
- [x] 图片有 alt 属性（媒体库与成员页）
- [ ] PageSpeed 基础检测通过

---

## 建议上线时间表

| 阶段 | 状态 | 工作内容 |
|------|------|---------|
| 第 1 周 | ✅ 代码完成 | 替换占位内容；完成 PostgreSQL + OSS 方案 |
| 第 2 周 | ✅ 代码完成 | 迁移脚本、OSS 上传、订阅/安全加固、密码轮换 |
| 第 3 周 | ⏳ 待上服务器 | VPS 部署 + 域名 + HTTPS；内部验收 |
| 上线后 | — | 监控运行状态；收集反馈；迭代优化 |

**分阶段上线建议**：

1. **近期（2–3 周）**：先上线公开官网，学院系统仅内网使用
2. **中期（1–2 月）**：学院系统内部试用稳定后，再全面开放

---

## 已知限制与待办

| 项目 | 状态 | 说明 |
|------|------|------|
| 乐团成员页 | ✅ 已接 Content Map | 展示池如淮、侯陌遥、陈湘予、赵光雯等真实成员 |
| 三套教师数据源 | ⚠️ 部分统一 | 公开成员页已接 Content Map；学院教师仍读数据库 |
| 文件上传无鉴权 | ✅ 已修复 | `/api/upload` 需内容管理权限 |
| 订阅确认邮件 | ⚠️ 代码已完成 | 需配置 Resend 后才会真正发信 |
| 媒体库 | ✅ 已有内容 | 展示现有演出视频与成员照片 |
| Puppeteer PDF | ⚠️ 仅限 VPS | Serverless 无法运行 |
| 自动化测试 | ⚠️ 有 CI lint + build | 仍无单元测试 / E2E |
| 支付/票务 | — | 未开发，暂无计划 |
| 云资源 | ❌ 待开通 | 需阿里云 OSS、PostgreSQL、ECS/VPS |

---

## 常用命令

```bash
npm run dev              # 开发服务器（端口 3000）
npm run build            # 生产构建
npm run start            # 生产模式启动
npm run seed             # 导入基础种子数据
npm run db:export        # 导出 SQLite 数据
npm run db:migrate-postgres  # 迁移到 PostgreSQL
npm run uploads:sync-oss # 把本地 uploads 同步到 OSS
npm run admin:set-password   # 批量更新后台密码（需 ADMIN_PASSWORD）
npm run backup           # 备份数据库、上传文件与 Content Map
npm run deploy           # 生产构建并用 PM2 启动
npm run lint             # ESLint
npx tsx scripts/seed-admin.ts   # 导入管理员账号
npx prisma studio        # 数据库可视化
npx prisma generate
npx prisma migrate deploy # 应用迁移（生产）
```

---

## 相关文档

| 文档 | 说明 |
|------|------|
| [`未命名文件夹/AGENTS.md`](./未命名文件夹/AGENTS.md) | 项目架构规则与开发规范 |
| [`未命名文件夹/CONTENT-MAP.md`](./未命名文件夹/CONTENT-MAP.md) | 内容管理架构说明 |
| [`未命名文件夹/RBAC.md`](./未命名文件夹/RBAC.md) | 权限系统设计 |
| [`未命名文件夹/DATABASE.md`](./未命名文件夹/DATABASE.md) | 数据库设计 |
| [`docs/LEAD-MANAGEMENT.md`](./docs/LEAD-MANAGEMENT.md) | 咨询线索管理 |
| [`TEACHER_MANAGEMENT_GUIDE.md`](./TEACHER_MANAGEMENT_GUIDE.md) | 教师管理操作指南 |
| [`SCHEDULE_MANAGEMENT_GUIDE.md`](./SCHEDULE_MANAGEMENT_GUIDE.md) | 课表管理指南 |

---

## 许可证

本项目为温州城交交响乐团内部使用，未经授权请勿对外分发。
