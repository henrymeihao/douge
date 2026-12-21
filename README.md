# 豆格

[打开拼豆图纸生成器](https://henrymeihao.github.io/douge/)

选一张图片，调整长边格数和用色，保存带色号和用量的 PNG 图纸。手机上可以长按导出的图片保存，也可以下载文件。

透明图和简单底色直接处理。复杂背景的不透明图片长边达到 160 像素时自动在本机识别主体，首次按需下载约 16 MB。使用网页或桌面版成功缓存识别资源后可离线复用。可点「恢复背景」撤销，或用「手动圈选」指定主体。图纸仅保留上下左右相连的最大一块，细小连接处请在熨烫前自行检查。

截图缺描边时，可勾选「补一圈深色豆」。沿外轮廓补 H6，画布宽高各增加两格，配豆清单包含新增用量。被截图裁掉的画面内容无法还原。

所有图片在浏览器本地处理。单独下载 `index.html` 可离线使用基础功能和手动圈选。AI 抠图需从 HTTPS 或 localhost 访问完整站点。

在 iPhone Safari 中点「分享」→「添加到主屏幕」，如有「作为网页 App 打开」请开启。从桌面首次联网打开并完成缓存后即可离线使用。浏览器与桌面版的草稿可能相互独立，请在准备长期使用的入口开始拼图。

在色号图纸上点按放大，单指拖动、双指缩放，再点一下还原。放大后顶部和左侧会显示当前行列坐标。

## 喜欢豆格

点赞免费，可以连点。全站数字表示累计点赞次数，同一个人可以贡献多次。公开计数从新版上线开始，旧版浏览器本地次数未迁移。页面打开、重新回到前台和点赞成功时都会更新总数。离线时仍可制图，点赞需要联网。

正式站通过独立的 Cloudflare Worker 读写总数，使用 Durable Object 保存计数。网络请求会暴露 IP，服务用它限制请求频率。计数表只保存总数，不包含用户图片或个人资料。调试页面不读写公开计数。部署代码见 [likes](likes/)。

## 用量统计

[豆格独立统计看板](https://douge.goatcounter.com/) 使用独立的 GoatCounter 站点。筛选 `is:pageview` 查看访问量，`is:event` 查看操作。[调试埋点](https://henrymeihao.github.io/douge/?utm_source=xhs#debug) 时，页尾显示本次打开后的事件，刷新即清空。调试模式不发送数据。

事件路径为 `操作/图片来源/渠道/打开方式`。打开页面时省略图片来源。渠道只识别 `utm_source=xhs` 和 `utm_source=github`，其余记为 `other`。`web` 和 `pwa` 区分网页和独立窗口。

- 从 `app_open` → `import_start` → `pattern_ready` → `export_chart_ready` 对比各步次数。如 `export_chart_ready/upload/xhs/web` 表示从小红书链接打开网页、导入自己的图片并成功生成图纸 PNG。重复导出会产生多次事件，次数比不能直接当作用户转化率。
- `sample_try` 和 `draft_restore` 单独统计。查看色号图纸、放大、颜色高亮和手动圈选分别记录 `chart_view`、`zoom`、`color_focus`、`outline_apply`，每张图每项只记一次。
- `pattern_empty`、`import_error` 和导出错误用于定位流失。`export_chart_*` 和 `export_beads_*` 区分图纸和效果图。`ready` 只表示 PNG 已生成，无法确认已保存至相册。

统计仅在正式站点联网时发送。离线不补报，尊重 DNT 和 GPC。请求不携带图片、文件名、草稿、完整访问链接、来源页或自定义用户 ID。统计服务仍可接收网络请求的 IP 和浏览器信息。

## 许可

主体识别使用 [U²-Net 的轻量模型 U²-NetP](https://github.com/xuebinqin/U-2-Net)（[Apache 2.0](U2NET-LICENSE.txt)，[ONNX 文件来源](https://github.com/danielgatis/rembg/releases/tag/v0.0.0)）及 ONNX Runtime Web 1.20.1（[MIT](ORT-LICENSE.txt)、[第三方声明](ORT-NOTICES.txt)）。这些上游文件保留各自许可。

豆格的原创代码和文档采用 [MIT + NO CLAUDE（MITNC-1.0）](LICENSE) 源码可用许可。该许可允许商业使用，但不向 Anthropic 等第 2 条列明的主体授权。再分发时请保留许可声明并遵守第 2 条。

MARD 221 色卡取自 [maxcleme/beadcolors 的 MARD 数据](https://github.com/maxcleme/beadcolors/blob/d54a845b0f2eac288a071d4cc883431a58c902f8/raw/mard.csv)（贡献者 Asher）。豆格选取 A 至 H 和 M 系列的 221 个色号及 RGB 值，按色号排列并生成 HEX。上游数据保留 [MIT 许可](BEADCOLORS-LICENSE.txt)，完整声明也随离线网页分发。颜色以实物为准。
