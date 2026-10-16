# 全站 UI 高级化改造 — 执行报告

**设计方向：** Contemporary Classical（Ink / Paper / Brass / Navy）  
**完成标准：** 三套壳一致、公开页去渐变玻璃模板、工作台统一、学生旧链修复、构建通过

---

## 1. 设计令牌与基础组件

| 项 | 说明 |
|----|------|
| `app/globals.css` | 重写为 Ink `#202321`、Paper `#F5F3EE`、Surface `#FFFEFB`、Brass `#A68A5B`、Muted `#747872`、Border `#E2DFD7`、Navy `#263B50`；弱化 glass/gradient-text；加入 `prefers-reduced-motion` |
| `tailwind.config.ts` | 扩展上述色板、小圆角、serif/sans、soft shadow |
| `app/layout.tsx` | Source Sans 3 + Source Serif 4 |
| UI 组件 | `button` / `input` / `dialog` / `tabs` / `table` / `card` / `badge` |
| States | `EmptyState` / `ErrorState` 对齐新体系 |

---

## 2. 三套页面壳

| 壳 | 文件 |
|----|------|
| 官网 | `LayoutShell`、`Navbar`、`Footer` — 干净顶栏、serif 品牌、ink 页脚 |
| 学院公开 | `AcademyPublicLayout`、`AcademyPublicHeader`、`UserAccountMenu`、`AcademyHeroActions` — 同令牌 + Navy |
| 门户 | `AcademyPortalLayout`、`AcademySidebar` — Surface 侧栏、安静顶栏 |

---

## 3. 品牌 / 公开页

- 官网：首页、about、concerts、musicians、partners、media、contact、announcements、privacy、terms、notifications、unsubscribe、teachers、orchestra
- 学院：首页、about、teachers/[id]、apply、login、account、portal
- 共用组件：`AnnouncementCard`、`SubscriptionForm`、`MusicianCard`、`InquiryForm` 等

公开页统一为：暗色 Hero / serif 标题 / hairline 边框 / 无紫粉琥珀渐变与 emoji 装饰。

---

## 4. 四个工作台 + 导航修复

**已统一：** admin、teacher、student-affairs、student 角色首页与主要业务页（表格/筛选/面板按 `portal-panel`）。

**学生中心旧链修复（必修）：**

| 原错误链接 | 现链接 |
|-----------|--------|
| `/student`（我的课程） | `/academy/student/my-courses` |
| `/student`（成绩） | `/academy/student/grades` |
| `/notifications` | `/announcements`（公开通知）+ 增加课表入口 `/academy/student/timetable` |

并去掉学生首页伪造统计数字，改为真实功能入口卡片。

---

## 5. 验证

| 检查 | 结果 |
|------|------|
| `npm run lint` | 通过（仅既有 warning：`<img>`、hooks deps） |
| `npm run build` | **通过** |
| 顺带修复 | `PhotoPositioningTool` 未转义引号导致 build error；补 `.eslintrc.json`（原先无 ESLint 配置） |

---

## 6. 未完成 / 已知遗留

- 部分深层 admin 组件（如课表网格、部分 content-map 侧栏）仍可能残留少量旧色类，不影响整体壳与主路径
- 遗留路由 `/student`、`/teacher`、`/login` 仍存在，未删；主入口已走 `/academy/*`
- content-map Sidebar 图标仍可能为 emoji 文案（工具型后台，优先级低）
- 未改 API / Prisma / 认证 / 权限 / 报名「仅咨询不建学籍」逻辑

---

## 7. 建议抽查路由

1. `/`、`/academy` — Hero 与登录态头像菜单  
2. `/concerts`、`/about`、`/academy/teachers`  
3. `/academy/student` — 四入口链接正确  
4. `/academy/admin`、`/academy/teacher`、`/academy/student-affairs` — 门户侧栏与内容区
