# 荆州学院 · 社团星河

这是《Web 前端开发课程设计》第 4 个选题「大学社团网站」的完整静态网站。
**作者：那年夏天**
纯 **HTML5 + CSS3 + 原生 JavaScript**，不需要后端、不需要安装任何依赖，直接传到 GitHub 就能通过 GitHub Pages 生成公开链接。

---

## 一、网站包含什么

| 页面 | 文件 | 说明 |
|---|---|---|
| 首页 | `index.html` | 自动轮播、数据展示、社团筛选、近期活动、新闻预览、报名入口 |
| 社团列表 | `clubs.html` | 分类筛选 + 关键词搜索 |
| 社团详情 | `club-detail.html?id=music` | 根据网址参数自动加载对应社团内容 |
| 新闻列表 | `news.html` | 按分类筛选动态 |
| 新闻详情 | `news-detail.html?id=n1` | 根据网址参数自动加载文章 |
| 报名页 | `join.html` | 表单校验、字数统计、成功弹窗、浏览器本地保存 |
| 错误页 | `404.html` | GitHub Pages 友好提示，可返回首页 |

技术点覆盖课程要求：语义化标签、Flex/Grid 布局、响应式适配、轮播、筛选、表单校验、弹窗、页面切换、统一视觉风格。

**体验优化（第二版新增）**
- 顶栏滚动阴影与轻微收缩、右下角「回到顶部」按钮
- 内容滚动进入视口时的渐入动画（不支持时自动降级为直接显示）
- 详情页导航高亮修正，`aria-current` 与键盘焦点样式提升无障碍体验
- 报名表单增加 500 字计数，提交成功弹窗自动聚焦并支持 Esc 关闭
- 每页加入 Open Graph 分享信息，发到微信/QQ 时显示标题与简介
- 新增 `404.html`，访客打开错误链接时能看到统一风格的提示页

---

## 二、目录结构

```text
大学社团网站/
├─ index.html            首页
├─ clubs.html            社团列表
├─ club-detail.html      社团详情
├─ news.html             新闻列表
├─ news-detail.html      新闻详情
├─ join.html             报名表单
├─ README.md             本说明
├─ css/
│  └─ style.css          全站样式
├─ js/
│  ├─ data.js            社团、新闻、活动数据（改内容就改这里）
│  └─ main.js            全部交互逻辑
└─ assets/
   ├─ logo.svg           站点图标
   ├─ covers/            社团封面图（本地 SVG，不会失效）
   └─ hero/              首页轮播插画（本地 SVG）
```

---

## 三、本地预览

直接双击 `index.html` 就能看。如果想用本地服务器（推荐，和线上环境一致）：

```bash
cd "D:/WorkBuddy/大学社团网站"
python -m http.server 8000
```

然后打开浏览器访问 <http://localhost:8000>。

> 注意：表单数据只保存在你当前浏览器的 `localStorage`，这是课程设计演示站，没有真实后端。

---

## 四、上传到 GitHub 并生成访问链接（新手步骤）

### 第 1 步：注册 / 登录 GitHub
打开 <https://github.com>，注册并登录。

### 第 2 步：新建仓库
1. 点右上角 `+` → `New repository`
2. `Repository name` 填一个英文名字，例如 `club-website`
3. 选择 **Public**（公开，别人才访问得到）
4. **不要**勾选 `Add a README file`
5. 点 `Create repository`

### 第 3 步：上传网站文件
在仓库页面点 `uploading an existing file`（或 `Add file` → `Upload files`），
把本文件夹里的**所有文件和子文件夹**拖进去，也就是：

- 7 个 `.html` 文件（含 `404.html`）
- `README.md`
- `css` 文件夹
- `js` 文件夹
- `assets` 文件夹

点 `Commit changes` 提交。

> 也可以装 GitHub Desktop 拖拽上传，操作更直观。

### 第 4 步：开启 GitHub Pages
1. 在仓库页面点上方 `Settings`
2. 左侧找到 `Pages`
3. `Build and deployment` → `Source` 选 **Deploy from a branch**
4. `Branch` 选 `main`，后面的文件夹选 `/(root)`
5. 点 `Save`

### 第 5 步：拿到链接
等 1-2 分钟刷新页面，顶部会出现绿色提示：
`Your site is live at https://你的用户名.github.io/club-website/`

把这个链接发给别人就能访问了。

---

## 五、怎么改网站内容

1. 改社团名称、简介、成员数：打开 `js/data.js`，修改 `window.CLUBS` 数组。
2. 改新闻文章：打开 `js/data.js`，修改 `window.NEWS` 数组。
3. 改近期活动：打开 `js/data.js`，修改 `window.EVENTS` 数组。
4. 改颜色：打开 `css/style.css`，最上面 `:root` 里的 `--primary`、`--accent` 等变量。
5. 改封面图：替换 `assets/covers/` 里对应的 SVG，并在 `data.js` 中改文件名。

改完后重新上传到 GitHub，刷新链接即可看到新内容（一般几十秒内生效）。

---

## 六、浏览器兼容性

已在 Chrome / Edge 现代内核下设计，使用标准 HTML5 / CSS3 / ES6 语法，不使用任何框架或 CDN 资源。
响应式断点：1024px（平板）、768px（手机导航折叠）、520px（小屏单列）。
图片全部为本地 SVG，断网或图床失效都不会出现空白图。
