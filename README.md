# 编程孙老师的微信小程序作品站

双击 `design/index.html` 即可本地浏览首页、四个产品详情页和关于与联系。正文和链接直接写在 HTML 中，网页运行时无需框架、依赖或后端。

## 发布到 GitHub Pages

GitHub Pages 从 `main` 分支的 `/docs` 目录发布。日常编辑 `design/`，然后运行 `node scripts/prepare-pages.mjs`，将更新的源码和 `docs/` 一起提交并推送。脚本补齐规范网址和分享标签，生成 `sitemap.xml`，并移除本地预览用的 `noindex`。

如果正式网址发生变化，运行 `node scripts/prepare-pages.mjs https://你的正式站点地址/` 重新生成发布文件。站点位于项目子路径时，通过站长工具提交该子路径下的站点地图。

## 上线后

用正式地址在 Google Search Console 和 Bing Webmaster Tools 提交 `sitemap.xml`，按页核对索引状态，再观察产品名和功能相关查询的曝光与点击。核对公开页面的正文和图片可以直接访问，并用微信真机扫码验证四个小程序入口。
