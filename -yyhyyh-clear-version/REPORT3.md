# 综合实验报告

## 项目概述

本项目是一个基于 Node.js + Express + MongoDB 的全功能个人博客系统「Blog Plus」，支持文章增删改查、富文本编辑、评论互动、管理员鉴权、深色模式等功能。项目采用 MVC 架构，前后端一体（EJS 服务端渲染），总计 50+ 个文件，代码量约 3000 行。

---

## 任务 1：项目架构重构

**基本信息**

提交编号：4c2e406

提交人员：姚雨杭

任务耗时：1 小时

**执行过程**

1. 分析原有单文件 server.js（95 行），提取 MVC 分层结构
2. 创建 config/、models/、controllers/、routes/、middleware/、utils/ 目录
3. 将数据库连接抽到 config/db.js，数据模型迁到 models/Article.js
4. 将 8 个路由处理函数提取到 controllers/articleController.js
5. 创建 routes/articleRoutes.js 管理路由，routes/index.js 聚合
6. 新建 app.js 组装 Express 中间件和应用配置
7. 精简 server.js 为入口文件（仅 13 行）
8. 安装 dotenv，创建 .env / config/env.js 管理环境变量
9. 将 5 个 EJS 模板中重复的 CSS 抽取到 public/css/style.css
10. 创建 views/partials/（head/nav/footer）三个可复用组件
11. 安装 nodemon，新增 dev 脚本

**完成效果**

项目从单文件 95 行的 MVP 成功升级为规范的 MVC 分层架构。各模块职责清晰：config 负责配置、models 管理数据、controllers 处理业务逻辑、routes 定义路由、middleware 提供横切关注点、utils 封装工具函数、views 专注页面渲染。目录结构如下图所示（可通过 `find . -not -path './node_modules/*' -type d` 查看）。执行 `npm run dev` 后应用正常启动，所有原有功能（文章 CRUD + 搜索 + 页面渲染）行为不变。

---

## 任务 2：安全与健壮性加固

**基本信息**

提交编号：3f833c2 / 97515c2

提交人员：姚雨杭

任务耗时：1 小时

**执行过程**

1. 安装 helmet、express-rate-limit、express-validator
2. 创建 middleware/errorHandler.js：实现 wrapAsync 异步错误捕获 + globalErrorHandler 全局错误处理（区分 Mongoose ValidationError/CastError/重复键/500）
3. 创建 middleware/validators.js：定义文章标题和描述校验规则、搜索关键词校验、handleValidationErrors 结果处理
4. 创建 views/error.ejs 错误展示页面（开发环境显示 stack trace）
5. 所有异步控制器包裹 wrapAsync，路由挂载校验中间件
6. app.js 添加 helmet() 安全头、全局限流（15 分钟 1000 次）、404 兜底、全局错误处理器
7. config/db.js 增加连接失败自动重试逻辑（3 次，指数退避 2s→4s→8s）

**完成效果**

应用健壮性显著提升。提交空标题时会返回中文错误提示"标题不能为空"；访问不存在的路径返回美观的 404 页面；MongoDB 连接失败时自动重试而非直接崩溃；安全响应头已由 Helmet 自动注入。限流逻辑调整为合理阈值，开发过程中不会误触。

---

## 任务 3：工程化建设

**基本信息**

提交编号：97515c2

提交人员：姚雨杭

任务耗时：1 小时

**执行过程**

1. 安装 ESLint + Prettier，创建 .eslintrc.js 和 .prettierrc 配置文件
2. 新增 npm scripts：lint、format、test、test:watch
3. 安装 pino + pino-http，创建 utils/logger.js（开发模式彩色输出，生产模式 JSON）
4. 全局替换 console.log → logger.info/warn/error
5. app.js 添加 pino-http 请求日志中间件
6. 安装 Jest + supertest + mongodb-memory-server
7. 创建 tests/unit/ 和 tests/integration/ 测试骨架

**完成效果**

项目具备专业的前端工程化能力。执行 `npm run lint` 可进行代码规范检查，`npm run format` 可自动格式化。每个 HTTP 请求均有结构化日志输出（方法、URL、状态码、响应时间）。测试用例全部通过，验证了路由和 404 处理的正确性。

---

## 任务 4：富文本编辑器与文章增强

**基本信息**

提交编号：cef8b3e / ac45064

提交人员：姚雨杭

任务耗时：1.5 小时

**执行过程**

1. 安装 sanitize-html + quill，将 Quill 资源拷入 public/vendor/
2. 增强 models/Article.js：新增 content（HTML 富文本）、tags（标签数组）、coverImage（封面图 URL）
3. 创建 utils/sanitize.js：配置 sanitize-html 白名单，过滤 XSS
4. 创建 public/js/editor.js：Quill 初始化，工具栏含标题/加粗/列表/引用/代码块/链接/图片
5. 更新 articleController：创建/编辑文章时接收 content 和 tags
6. 更新 hello.ejs / edit.ejs：textarea 替换为 Quill 编辑器 + 标签输入 + 封面图 URL 输入
7. 更新 article.ejs：渲染 HTML 正文 + 引入 highlight.js 代码高亮 + 标签徽章 + 格式化时间
8. 更新 articles.ejs：卡片显示标签和时间，列表按 createdAt 倒序排列

**完成效果**

文章编辑从纯文本 textarea 升级为 Quill 富文本编辑器，支持加粗、斜体、下划线、标题层级、有序/无序列表、引用块、代码块、插入链接和图片。代码块自动语法高亮。文章支持标签分类和封面图。页面展示效果大幅提升。

---

## 任务 5：评论系统

**基本信息**

提交编号：1a5f0c3 / 5fad74d

提交人员：姚雨杭

任务耗时：1 小时

**执行过程**

1. 创建 models/Comment.js：nickname + content + article 引用
2. 创建 controllers/commentController.js：createComment / deleteComment
3. 创建 routes/commentRoutes.js，挂载 express-validator 校验
4. 更新 articleController.viewArticle 加载评论
5. 更新 article.ejs：底部评论区 + 评论表单（昵称 + 内容）
6. 后续增强：Comment 模型新增 parent（嵌套回复）+ likes（评论点赞）
7. 新增 replyComment 和 likeComment 接口（cookie 防重复点赞）
8. article.ejs 增加回复表单（默认隐藏，点击展开）+ 评论点赞按钮

**完成效果**

文章底部支持访客评论和回复讨论。回复以缩进形式显示并标注"回复 @xxx"。每条评论可独立点赞。删除父评论时子回复一并删除。评论以圆角边框卡片展示，视觉清晰。

---

## 任务 6：用户系统 —— 管理员登录鉴权

**基本信息**

提交编号：1a2800c / 0220071

提交人员：姚雨杭

任务耗时：1 小时

**执行过程**

1. 安装 express-session、connect-mongo、bcryptjs
2. 创建 models/User.js：username + password（bcrypt 哈希）+ role
3. 创建 middleware/auth.js：attachUser（注入视图）+ requireAdmin（鉴权守卫）
4. app.js 配置 session（MongoDB 存储，7 天有效期）
5. 新增 /login、/logout、/me 路由
6. 创建 views/login.ejs：管理员登录表单 + 游客入口
7. 创建 seed.js：自动创建管理员账号 admin/admin123
8. 保护增删改路由：requireAdmin 中间件，游客跳转登录页
9. 导航栏显示登录状态（用户名 / "游客模式"）
10. 文章列表页游客只能阅读，管理员显示编辑和删除按钮

**完成效果**

系统支持管理员/游客双模式。管理员登录后可编辑和删除任意文章及评论；游客可以阅读、写文章、评论、点赞。登录态通过 session 持久化，7 天内免登录。管理员默认账号为 admin/admin123。

---

## 任务 7：深色模式与主题配色

**基本信息**

提交编号：b99ae93 / 104ecac / 0f4c385

提交人员：姚雨杭

任务耗时：1 小时

**执行过程**

1. 重构 CSS：引入 CSS 自定义属性（--bg, --card-bg, --text, --accent 等 30+ 变量）
2. 新增 [data-theme="dark"] 规则覆盖所有变量 + 暗色专用组件样式
3. 创建 public/js/theme.js：localStorage 记忆 + 点击切换 + 页面加载恢复
4. 导航栏添加暗色切换按钮
5. 全局配色改为浅粉系：Hero 渐变粉色、底部导航粉底粉框、页面背景浅粉
6. 四个功能亮点卡片分别使用浅粉/浅蓝/浅绿/浅黄
7. 文章列表和详情页统一粉色背景

**完成效果**

用户点击 🌙 按钮即可切换深色/亮色模式，浏览器记忆偏好，刷新不丢失。亮色模式采用浅粉主题，暗色模式采用深蓝紫配色，所有组件（导航、卡片、按钮、输入框、Quill 编辑器、评论）均完美适配。

---

## 任务 8：图片系统与"我的"页面

**基本信息**

提交编号：1b6cab8 / ec0e8a5 / 5fad74d

提交人员：姚雨杭

任务耗时：1.5 小时

**执行过程**

1. 创建 public/f/、public/images/、public/头像/ 图片文件夹
2. 首页 Hero 区域添加圆框头像轮播（public/f/ 中的 4 张图，2 秒淡入淡出切换）
3. 首页添加"📸 风采展示"轮播区域（public/images/ 自动读取，3.5 秒切换，圆点导航）
4. 创建 /me 路由 + views/profile.ejs
5. 管理员模式：真实头像（txtx.png）+ 粉色圆框 + 四组站点统计 + 个人文章列表
6. 游客模式：另一头像 + 灰色圆框 + 站点统计 + 登录引导
7. 各模块统一圆角边框白色卡片样式
8. 创建 /tutorial 路由 + views/tutorial.ejs 使用教程页面
9. 底栏新增"教程"和"我的"按钮

**完成效果**

首页"Welcome to Blog Plus!"左侧有圆框头像自动轮播；风采展示区四张图轮播切换；"我的"页面管理员和游客双模式，头像真实照片，统计数据直观；教程页面以粉色左边条卡片形式展示完整使用指引。整体视觉效果现代、温馨。

---

## 任务 9：底部导航栏与页面布局优化

**基本信息**

提交编号：bb29c9f / cba7549

提交人员：姚雨杭

任务耗时：1 小时

**执行过程**

1. 创建底部固定导航栏 .bottom-nav：首页/文章/写文章/关于/教程/我的/登录
2. 导航按钮浅粉背景 + 粉色边框 + 毛玻璃效果
3. 顶栏改为极简 header：Blog 名称 + 游客/管理员状态 + "我的"入口 + 暗色按钮
4. 文章列表改为三列网格布局，整张卡片可点击即读
5. 文章卡片使用 flexbox 对齐，标题/描述/标签/元信息在同行卡片中高度一致
6. 添加页面转场动画（View Transitions API + body 淡入）
7. 限流阈值调高至 1000 次/15 分钟

**完成效果**

导航从传统顶部栏改为顶部极简 header + 底部导航条的现代布局。底部导航固定显示，风格类似移动端 App。文章列表采用三列卡片网格，比单列布局信息密度更高。页面切换有淡入淡出动画效果，交互流畅。

---

## 总结

本项目从最初 95 行单文件 MVP 出发，经过 9 个任务、16 次提交的系统性迭代，最终打造出一个功能完备、架构清晰、界面美观的全功能博客系统。项目涵盖 MVC 架构设计、安全防护、工程化工具链、富文本编辑、评论互动、用户鉴权、深色模式、图片轮播等多个方面，代码总量约 3000 行，目录结构 50+ 文件，可作为云应用开发课程的完整作品。

---

## 效果展示

![效果展示1](blog-enhancement-new/效果展示图/QQ_1784009057840.png)

![效果展示2](blog-enhancement-new/效果展示图/QQ_1784009072872.png)

![效果展示3](blog-enhancement-new/效果展示图/QQ_1784009087098.png)

![效果展示4](blog-enhancement-new/效果展示图/QQ_1784009133145.png)

![效果展示5](blog-enhancement-new/效果展示图/QQ_1784009150509.png)

![效果展示6](blog-enhancement-new/效果展示图/QQ_1784009595326.png)

![效果展示7](blog-enhancement-new/效果展示图/QQ_1784009620377.png)

![效果展示8](blog-enhancement-new/效果展示图/QQ_1784009643062.png)

![效果展示9](blog-enhancement-new/效果展示图/QQ_1784015257442.png)

