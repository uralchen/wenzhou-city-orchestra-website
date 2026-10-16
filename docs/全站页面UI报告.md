# 温州城交官网 & 学院系统  
## 全站页面 UI 报告

| 项目 | 内容 |
|------|------|
| 文档性质 | 各页面界面结构与视觉现状说明 |
| 编制依据 | 当前代码（`app/`、`components/`） |
| 编制日期 | 2026 年 10 月 |
| 范围 | 乐团官网公开页 + 学院公开页 + 四个工作台 |

---

## 1. 总览

本项目是**双系统合一**：

1. **乐团官网**：对外宣传（演出、成员、媒体、联系）  
2. **温城交乐队学院**：对外招生展示 + 对内教务/学务/师生门户  

### 1.1 三套页面壳

| 壳 | 触发条件 | 结构 |
|----|----------|------|
| 官网壳 | 路径**不以** `/academy` 开头 | 顶栏 Navbar + 页脚 Footer（`LayoutShell`） |
| 学院公开壳 | `/academy` 下非工作台路径 | 学院顶栏 + 学院页脚（`AcademyPublicLayout`） |
| 学院门户壳 | `/academy/admin`、`/student`、`/teacher`、`/student-affairs` | 左侧边栏 + 顶栏（`AcademyPortalLayout`） |

```mermaid
flowchart TD
  root[任意页面]
  root -->|非 academy| publicShell[官网壳 Navbar+Footer]
  root -->|academy 公开页| academyPublic[学院公开壳 顶栏+页脚]
  root -->|admin/student/teacher/student-affairs| portalShell[学院门户壳 侧栏+顶栏]
```

### 1.2 三套视觉语言（并存）

| 风格 | 典型特征 | 主要出现位置 |
|------|----------|--------------|
| 官网营销风 | 琥珀 / 橙 / 粉渐变、大圆角玻璃卡、emoji 圆标、入场动画 | 首页、关于、演出列表、合作伙伴 |
| 官网极简风 | `container-page`、slate 边框、少渐变 | 成员列表/详情、媒体库、联系、演出详情 |
| 学院风 | 蓝紫渐变玻璃卡；门户用 CSS 变量 `--color-academy-*` + 侧栏 | 学院公开页；教务/学务/师生后台 |

**结论：** 功能页已齐，但**品牌视觉尚未统一**，验收时能明显感到「有的页像宣传册，有的像后台工具」。

---

## 2. 乐团官网（逐页）

| 路由 | 用途 | 主要 UI 区块 | 视觉与交互 |
|------|------|--------------|------------|
| `/` | 品牌首页 | 全屏 Hero（视频轮播或占位）、公告网格、学院 CTA、近期演出、邮件订阅、三列特色 | 琥珀营销风；订阅表单 + 人机验证；按钮进学院登录/学院首页/演出 |
| `/about` | 乐团介绍 | 标题、简介大卡、核心成员网格、合作单位、统计 | 营销风；内容多来自 Content Map；成员照片可设裁切位置 |
| `/concerts` | 演出列表 | 图片 Hero、本季卡片网格、往期卡片网格、统计 | 营销风偏红粉；整卡可点进详情 |
| `/concerts/[id]` | 演出详情 | 左主文（封面、描述）+ 右信息/曲目侧栏 | **极简风**；CTA「咨询/购票」→ `/contact` |
| `/musicians` | 成员目录 | 标题 + 多列 `MusicianCard` | 极简风；点进个人页 |
| `/musicians/[id]` | 成员详情 | 左竖图 + 右姓名/角色/简介 | 极简风；只读 |
| `/media` | 媒体库 | 精选图片方格、精选视频（iframe 或 video） | 极简风；空态虚线框 |
| `/partners` | 合作单位 | 理念卡、伙伴网格、优势三列、洽谈双按钮 | 营销风偏绿；联系现指向 `/contact` |
| `/contact` | 乐团联系 | 左咨询表单、右电话邮箱地址/社交 | 极简风；表单来源标记为官网 |
| `/announcements` | 公告中心 | 公开公告卡 + 学院通知列表 | 蓝紫浅底；**未进主导航**，需直接输地址 |
| `/privacy` | 隐私政策 | 单栏 prose 文案 | 琥珀底 + 静态文字 |
| `/terms` | 服务条款 | 同隐私政策结构 | 静态文字 |
| `/unsubscribe` | 邮件退订 | 居中成功/失败结果 | 由邮件链接带 token 打开；无表单 |

**附注：**

- `/orchestra`：旧版纯 JSON 介绍页，与 `/about` 功能重叠，**不在主导航**。  
- 官网顶栏已接「登录 / 头像菜单」；进入 `/academy` 后改用学院顶栏。

---

## 3. 学院公开区（逐页）

| 路由 | 用途 | 主要 UI 区块 | 视觉与交互 |
|------|------|--------------|------------|
| `/academy` | 学院首页 | 全屏 Hero、通知、教师预览、特色、报名 CTA | 蓝紫营销风；**已登录**时 Hero 显示「欢迎，某某」+ 进入工作台 / 个人中心 |
| `/academy/about` | 学院介绍 | 简介、特色、历程等静态区块 | 同学院公开风格 |
| `/academy/teachers` | 教师团队 | 教师卡片网格、底部统计 | 卡片可点；只展示「允许官网显示」的教师 |
| `/academy/teachers/[id]` | 教师介绍 | 返回条、左图右文（职称/专业/简介/课程） | 详情页；无则 404 |
| `/academy/apply` | 在线报名 | 多段表单 + 成功页 | 提交进咨询线索，**不自动建学籍** |
| `/academy/login` | 统一登录 | 居中登录卡、可选登录背景 | 顶栏不显示登录按钮；登录后按角色跳转 |
| `/academy/account` | 个人中心 | 头像欢迎区、账号信息、角色快捷入口、退出 | 未登录会跳登录页 |
| `/academy/portal` | 角色入口 | 教师 / 教务 / 学务 / 学生 / 内容管理五卡 | **琥珀/玫瑰**色，与蓝紫公开页略有区分；无权限卡片灰显 |
| `/academy/contact` | （已废弃独立页） | 服务端跳转到 `/contact` | 对外联系统一归乐团官网 |

### 3.1 已登录配套 UI

| 组件 | 位置 | 行为 |
|------|------|------|
| `AcademyHeroActions` | 学院首页 Hero | 未登录：登录 + 报名；已登录：欢迎语 + 工作台 + 个人中心 |
| `UserAccountMenu` | 学院顶栏 / 官网顶栏 / 门户顶栏 | 未登录显示「登录」；已登录显示头像下拉（个人中心、工作台、退出） |
| 侧栏账户块 | 门户左侧底 | 点姓名进个人中心；可切换工作台 |

---

## 4. 学院四个工作台

门户共用模式：

- 左侧：按角色过滤的导航  
- 顶栏：分区标题 + 头像菜单  
- 内容区：面包屑 + 大标题 + 白卡（表格 / 表单 / Tabs / Dialog）  
- 列表页常见：`ErrorState`（加载失败）、`EmptyState`（无数据）、`TableBodyState`（表格内空/错）

### 4.1 学生中心 `/academy/student`

| 路由 | 用途 | 典型 UI |
|------|------|---------|
| `/academy/student` | 学生首页 | 欢迎区 + 功能卡片 + 学习概览 |
| `/academy/student/my-courses` | 我的课程 / 选课 | 已选列表 + 可选课组件 |
| `/academy/student/timetable` | 我的课表 | 周课表网格 |
| `/academy/student/grades` | 我的成绩 | 成绩列表；可导出 PDF |

**已知 UI 问题：** 学生首页部分按钮仍跳转旧路径 `/student`、`/notifications`，与侧栏正确路径 `/academy/student/...` 不一致，验收时易点错。

### 4.2 教师中心 `/academy/teacher`

| 路由 | 用途 | 典型 UI |
|------|------|---------|
| `/academy/teacher` | 工作台 | 教师信息卡、最近活动、四个入口卡 |
| `/academy/teacher/course` | 我的课程 | 课程管理组件 |
| `/academy/teacher/schedule` | 我的课表 | 课表表格式展示 |
| `/academy/teacher/students` | 学生列表 | 搜索 + 列表 |
| `/academy/teacher/grades` | 成绩管理 | 录入并提交审核 |

### 4.3 教务处 `/academy/admin`

| 路由 | 用途 | 典型 UI |
|------|------|---------|
| `/academy/admin` | 仪表盘 | 统计卡、待办、活动流（部分数字仍可能为演示占位） |
| `/academy/admin/enrolment-window` | 选课窗口 | 开关全局/个人/班级窗口 |
| `/academy/admin/courses` | 课程管理 | 表格 + 批量导入 |
| `/academy/admin/schedule` | 课表管理 | 网格编辑、上传、导出 PDF |
| `/academy/admin/grades` | 成绩审核 | 待审 / 已审列表、批量通过驳回 |
| `/academy/admin/push-available` | 推送可选课 | 勾选学生与课程 |
| `/academy/admin/teachers` | 教师管理 | Tabs：列表 / 导入 / 课程分配 |
| `/academy/admin/students` | 学生花名册 | **只读**表格（建档在学务处） |
| `/academy/admin/inquiries` | 咨询管理 | 筛选、详情、跟进状态 |
| `/academy/admin/notices` | 公告管理 | 发布/分类公告 |
| `/academy/admin/content-map` | 内容管理 | 三栏：目录 / 编辑 / 预览（含照片定位） |
| `/academy/admin/permissions` | 权限查看 | 角色与权限标签 |
| `/academy/admin/audit` | 审计日志 | 操作时间线表格 |

### 4.4 学务处 `/academy/student-affairs`

| 路由 | 用途 | 典型 UI |
|------|------|---------|
| `/academy/student-affairs` | 仪表盘 | 人数、请假、奖惩、通知概览 |
| `/academy/student-affairs/students` | 学生管理 | 搜索、分页、添加/编辑弹窗、导入入口 |
| `/academy/student-affairs/students/upload` | 批量导入 | 上传预览与确认 |
| `/academy/student-affairs/leaves` | 请假管理 | 列表与审批 |
| `/academy/student-affairs/rewards` | 奖惩记录 | 表格 + 创建 |
| `/academy/student-affairs/notifications` | 学务通知 | 通知编辑发布 |
| `/academy/student-affairs/settings` | 设置 | 学务相关配置 |

---

## 5. 共享组件与导航备注

| 组件 | 作用 |
|------|------|
| `Navbar` / `Footer` | 官网壳 |
| `VideoCarousel` | 首页视频 |
| `AnnouncementCard` | 可展开公告卡 |
| `SubscriptionForm` | 邮件订阅 |
| `MusicianCard` | 成员缩略卡 |
| `InquiryForm` | 官网联系 / 学院报名共用咨询组件 |
| `AcademyPublicHeader` | 学院公开顶栏 |
| `UserAccountMenu` | 全站账号菜单 |
| `AcademySidebar` | 门户侧栏（按权限过滤菜单） |
| `ErrorState` / `EmptyState` / `TableBodyState` | 管理端统一空态与错误态 |

**导航备注：**

- `/announcements` 可访问，但主导航未挂链接。  
- 学院顶栏「联系我们」指向乐团 `/contact`。  
- 内容管理（content-map）仅院长 / 运维角色可见。

---

## 6. UI 结论与风险

1. **视觉不统一**  
   官网同时存在「琥珀营销」与「slate 极简」；学院公开偏蓝紫，角色入口偏琥珀，后台偏工具风。对外展示时建议优先统一官网首页与学院首页的第一屏观感。

2. **管理端偏功能、精致度一般**  
   教务 / 学务 / 教师页以表格、表单、Tabs 为主，交互完整度高于视觉打磨；适合内部使用，不宜当作对外设计样板。

3. **学生中心入口链接风险**  
   学生首页部分按钮仍指向旧路径 `/student` 等，与侧栏 `/academy/student/...` 不一致，影响流畅度，上线前应修正。

4. **演示占位痕迹**  
   个别仪表盘数字、教师工作台「最近活动」在数据不足时可能显示示例文案；验收应以真实课程、课表、成绩为准。

5. **整体可用判断**  
   - 对外浏览与报名、联系：**可用**（本地预览）  
   - 学院登录与各工作台框架：**可用**  
   - 作为正式公网品牌站：**建议先统一关键公开页视觉，再对外宣传**

---

## 7. 建议演示顺序（看 UI）

1. 官网 `/` → `/concerts` → `/musicians` → `/contact`  
2. 学院 `/academy`（未登录 / 已登录各看一次 Hero）  
3. `/academy/teachers` → 点进某位老师详情  
4. 登录后：`/academy/account` → `/academy/portal` → 进教务或学务扫一眼侧栏与表格页  

---

## 8. 文档说明

本报告只描述**界面结构与视觉现状**，不涉及服务器采购与密码。页面若后续改版，以代码为准同步更新本文件。
