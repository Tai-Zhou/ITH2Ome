# ITH<sub>2</sub>Ome

[![Version](https://vsmarketplacebadges.dev/version-short/astro-tai.ith2ome.svg?label=Version)](https://marketplace.visualstudio.com/items?itemName=astro-tai.ith2ome)
[![VS Marketplace Installs](https://vsmarketplacebadges.dev/installs-short/astro-tai.ith2ome.svg?label=VS+Marketplace+Installs)](https://marketplace.visualstudio.com/items?itemName=astro-tai.ith2ome)
[![Open VSX Downloads](https://img.shields.io/open-vsx/dt/astro-tai/ith2ome?label=Open+VSX+Downloads)](https://open-vsx.org/extension/astro-tai/ith2ome)
[![License](https://img.shields.io/badge/license-MIT-blue)](https://github.com/tai-zhou/ith2ome/blob/main/LICENSE)

[IT之家](https://www.ithome.com)第三方插件，划水特供版。*IT, H<sub>2</sub>O, and me.*

A third-party extension for browsing [ITHome](https://www.ithome.com), a Chinese technology portal.

- [功能](#功能)
  - [视图](#视图)
  - [查看内容](#查看内容)
  - [启动](#启动)
- [账户与隐私](#账户与隐私)
- [常见问题](#常见问题)
  - [给文章打分后人数没有增加/分数不对](#给文章打分后人数没有增加分数不对)
  - [已支持/反对的评论，刷新之后仍显示未操作](#已支持反对的评论刷新之后仍显示未操作)
- [更新日志](#更新日志)
- [帮助本项目](#帮助本项目)
- [许可证](#许可证)

## 功能
### 视图

本插件包含“通行证”、“搜索”、“最新”、“热榜”、“热评”与“日历”六个视图：
* 通行证：通过 `cookie` 登录，可显示登录天数、经验等级、签到等信息。自动刷新时间间隔为 `3600` 秒，即一小时。
* 搜索：文章标题搜索。
* 最新：最新发布文章，可自定义屏蔽词、关键词和自动刷新时间。列表中的专题可展开查看专题内的子文章。
* 热榜：点击工具栏按钮切换阅读榜、热议榜和打分榜。启动时默认显示阅读榜，可通过 `ith2ome.defaultHotType` 设置。每个榜单按日、周、月分组，每组显示 12 篇文章，默认展开日榜，可同时展开多个分组。每天自动刷新。
* 热评：按点赞数排列，一次显示全部热评。悬浮可预览评论图片、作者、支持和反对数等信息，点击可打开对应文章。每天自动刷新。
* 日历：事件日历，可以按日期跳转。自动刷新时间间隔为 `86400` 秒，即一天。

### 查看内容

对于“最新”、“热榜”与“热评”三个视图，鼠标悬浮可预览新闻相关信息，点击可在编辑器内查看内容，点击每条内容右侧图标可在浏览器中查看完整内容（建议将IT之家网址加入受信任的域以避免弹窗）。查看内容支持：
* 文章正文
* 文章打分
* 相关文章
* 用户评论
  * 地址、机型
  * 支持反对，反对多于支持时可自动模糊
  * 自定义黑名单

### 启动

本插件仅在打开视图时触发启动。

## 账户与隐私

您可通过以下步骤获取您的账户 `cookie`：

1. 在浏览器中打开 [https://my.ruanmei.com/](https://my.ruanmei.com/)；
2. 登录您的账户；
3. 在通行证页面打开开发者工具，并选择控制台（Console）；
4. 输入 `document.cookie`；
5. 复制 `user=hash=` 之后的部分，例如 `user=hash=20110515TOPOSINF`，则复制 `20110515TOPOSINF`；
6. 粘贴至插件输入框中；
7. `cookie` 会保存到 [`ExtensionContext.secrets`](https://code.visualstudio.com/api/references/vscode-api#ExtensionContext.secrets) 中，[不进行同步](https://code.visualstudio.com/api/extension-capabilities/common-capabilities#data-storage)。

除上述 `cookie` 外，本插件**不保存**任何用户信息，**不记录、上传、保存**任何用户使用数据。分享时，本插件会将文本内容写入系统剪贴板，**不包含**读取剪贴板功能。[VS Code](https://marketplace.visualstudio.com/items?itemName=astro-tai.ith2ome) 和 [Open VSX](https://open-vsx.org/extension/astro-tai/ith2ome) 插件市场发布版本的上传均由 [GitHub Action](.github/workflows/publish.yml) 完成，与本页面公开代码内容一致。

## 常见问题
### 给文章打分后人数没有增加/分数不对

之家服务器会有一定的延迟，还请您稍后刷新确认。若打分失败，本插件会弹出错误提示。

### 已支持/反对的评论，刷新之后仍显示未操作

目前使用的接口只有传递用户 Bearer Token 时，才能在页面刷新时获取用户评论投票状态。您可通过再次点击，刷新投票状态。

本插件目前没有使用 Bearer Token 的计划。

## 更新日志

您可以点击查看[更新日志](CHANGELOG.md)。

## 帮助本项目

作者为学习了解 `TypeScript` 而创建了本项目，并以“面向搜索引擎编程”（Search Engine Oriented Programming, SEOP）和“面向人工智能编程”（Artificial Intelligence Oriented Programming, AIOP）的方法实现。首次接触 `TypeScript` 与 VS Code 插件开发，漏洞与错误在所难免，敬请谅解。您可以通过[创建 issue](https://github.com/Tai-Zhou/ITH2Ome/issues/new/choose) 或是[提交 PR](https://github.com/Tai-Zhou/ITH2Ome/compare) 的方式帮助改进本项目。如果您喜欢本项目，还请您在 [GitHub 项目主页](https://github.com/Tai-Zhou/ITH2Ome)给一颗星星，在 [VS Code](https://marketplace.visualstudio.com/items?itemName=astro-tai.ith2ome) 或 [Open VSX](https://open-vsx.org/extension/astro-tai/ith2ome) 插件市场留下您的宝贵评论。作者会在工作学业之余更新维护本项目，还请您保持耐心。

## 许可证

本项目基于 [MIT 许可证](LICENSE)发行。
