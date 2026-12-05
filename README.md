# 个人主页 H5（液态玻璃 · 宝塔式后台）

移动端个人信息页面，纯静态（HTML / CSS / JS + `data.json`），部署在 GitHub 后可通过公网 H5 直接访问。

## 功能

- 主页：姓名、头像、一句话简介、所在地、个人介绍、技能标签、项目、社交链接、附加信息。
- 社交按钮：支持 GitHub / QQ / Telegram / 邮箱 / 自定义网站类型与副标题；桌面左侧竖排、手机底部横排的快捷联系栏自动展示已填写的链接，未填链接的条目不在主页显示。
- **页面上所有可见文字都可在后台修改**：个人资料、技能、项目、社交、附加信息，以及「技能 / 项目 / 社交 / 关于我」栏目标题和项目链接文案。
- 视觉：深色极光渐变背景 + 液态玻璃（Glassmorphism）毛玻璃卡片、漂浮光斑、高光描边与柔和阴影；主题色、渐变、玻璃透明度、圆角都可在后台调整。
- 右上角版本号徽章**始终固定在最上层**（`position: fixed`，最高层级）；连续点击 **20 次**进入后台编辑面板。
- 后台为宝塔面板式布局：左侧导航 + 右侧分区——概览、个人资料、技能标签、项目管理、社交链接、附加信息、页面文案、外观主题、数据管理（导出 / 导入 / 恢复默认）。
- 已内置 `robots.txt`、`sitemap.xml`、Open Graph 标签和 `schema.org/Person` 结构化数据，便于搜索引擎与 AI 检索收录。

## 目录

```
index.html
data.json
robots.txt
sitemap.xml
.nojekyll
assets/style.css
assets/app.js
```

## 部署到公网（GitHub Pages）

1. 确认仓库是 **Public**（公开）。
2. 打开仓库页面 → **Settings** → 左侧 **Pages**。
3. **Build and deployment → Source** 选 **Deploy from a branch**；**Branch** 选 `main`、目录 `/ (root)`，点 **Save**。
4. 等待 1–2 分钟，访问：

   `https://snq360.github.io/personal-h5/`

   该链接在手机和电脑浏览器打开即可直接看到页面，无需登录。

## 本地预览

```bash
python3 -m http.server 8080
```

浏览器打开 `http://127.0.0.1:8080`。

## 更新线上内容

1. 进入后台（点版本号 20 次），改完点「保存并更新页面」，在「数据管理」导出 `data.json`。
2. 用该文件替换仓库根目录 `data.json`，提交推送。
3. GitHub Pages 刷新后即生效。

## 说明

- 后台编辑只保存在当前浏览器；纯静态页面没有服务端数据库，跨设备同步需要提交 `data.json` 到仓库。
- 20 击计数是前端入口，不是真正的服务端鉴权。
- 新站点收录需要等待搜索引擎爬虫访问；`robots.txt` 和 `sitemap.xml` 已就位，可在 GitHub 仓库主页补充简介和 Topics，提高被检索到的概率。
