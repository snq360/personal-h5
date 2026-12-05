# 个人主页 H5

移动端个人信息页面，纯静态（HTML / CSS / JS + `data.json`），可直接用 GitHub Pages 公网访问。

## 功能

- 主页展示姓名、头像、简介、所在地、技能、项目、社交链接、附加信息。
- 右上角版本号徽章**始终固定在最上层**；连续点击 **20 次**进入后台编辑面板。
- 后台可修改页面上所有文字信息，保存后写入本机浏览器 `localStorage`，并导出 `data.json`；把导出的 JSON 提交回仓库即可更新线上页面。

## 目录

```
index.html
data.json
assets/style.css
assets/app.js
```

## 本地预览

直接用浏览器打开 `index.html`，或在本目录起静态服务：

```bash
python3 -m http.server 8080
```

## 更新线上内容

1. 进入后台（点版本号 20 次），改完点「保存并更新页面」，浏览器会下载 `data.json`。
2. 用该文件替换仓库根目录 `data.json`，提交推送。
3. GitHub Pages 刷新后即生效。

## 说明

后台编辑只保存在当前浏览器；纯静态页面没有服务端数据库，跨设备同步需要提交 `data.json` 到仓库。
