# data/ 目录规范

依据 `readme/CONTENT-MAP.md` 与 `readme/ARCHITECTURE.md`。

## 允许存放（静态展示内容）

- `content-map.json` — 网站 CMS 内容（首页、导航、介绍、合作伙伴、媒体、联系、SEO 等）
- `events.json` — 演出活动展示
- `musicians.json` — 乐团成员展示
- `orchestra.json` — 乐团介绍

`content-map.json` 推荐顶层字段：`site`、`navigation`、`homepage`、`about`、`concerts`、`partners`、`academy`、`media`、`contact`、`seo`

## 禁止存放（业务数据，应使用 Prisma 数据库）

以下文件已从项目中移除，请勿重新添加：

- `students.json` — 学生档案
- `courses.json` — 课程数据
- `teachers.json` — 教师业务数据

成绩、课表、权限、工作流状态等业务数据一律使用数据库。
