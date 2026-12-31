# ITH<sub>2</sub>Ome

[![Version](https://vsmarketplacebadges.dev/version-short/astro-tai.ith2ome.svg?label=Version)](https://marketplace.visualstudio.com/items?itemName=astro-tai.ith2ome)
[![VS Marketplace Installs](https://vsmarketplacebadges.dev/installs-short/astro-tai.ith2ome.svg?label=VS+Marketplace+Installs)](https://marketplace.visualstudio.com/items?itemName=astro-tai.ith2ome)
[![Open VSX Downloads](https://img.shields.io/open-vsx/dt/astro-tai/ith2ome?label=Open+VSX+Downloads)](https://open-vsx.org/extension/astro-tai/ith2ome)
[![License](https://img.shields.io/badge/license-MITNC--1.0-red)](https://github.com/tai-zhou/ith2ome/blob/main/LICENSE)

[IT之家](https://www.ithome.com)第三方插件，划水特供版。*IT, H<sub>2</sub>O, and me.*

A third-party extension for browsing [ITHome](https://www.ithome.com), a Chinese technology portal.

![在 VS Code 侧边栏浏览 IT之家资讯，在编辑器中阅读文章和评论](https://raw.githubusercontent.com/Tai-Zhou/ITH2Ome/main/img/article.png)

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
* 通行证：登录后显示昵称，支持手动刷新。
* 搜索：登录后可搜索文章标题。
* 最新：最新发布文章，可自定义屏蔽词、关键词和自动刷新时间。列表中的专题可展开查看专题内的子文章。
* 热榜：点击工具栏按钮切换阅读榜、热议榜和打分榜。启动时默认显示阅读榜，可通过 `ith2ome.defaultHotType` 设置。每个榜单按日、周、月分组，每组显示 12 篇文章，默认展开日榜，可同时展开多个分组。每天自动刷新。
* 热评：按点赞数排列，一次显示全部热评。悬浮可预览评论图片、作者、支持和反对数等信息，点击可打开对应文章。每天自动刷新。
* 日历：事件日历，可以按日期跳转。自动刷新时间间隔为 `86400` 秒，即一天。

### 查看内容

在“最新”和“热榜”中，将鼠标悬停在文章标题上即可预览缩略图、发布时间和摘要。

![在“最新”列表中悬停预览文章](https://raw.githubusercontent.com/Tai-Zhou/ITH2Ome/main/img/preview.png)

点击“最新”、“热榜”或“热评”中的条目可在编辑器内阅读文章，点击条目右侧的地球图标可在浏览器中打开（建议将 IT之家网址加入受信任的域以避免弹窗）。查看内容支持：
* 文章正文
* 文章打分
* 相关文章
* 用户评论
  * 用户等级、地区、机型
  * 评论图片、引用和楼中楼回复
  * 支持反对，反对多于支持时可自动模糊
  * 自定义黑名单

<img src="https://raw.githubusercontent.com/Tai-Zhou/ITH2Ome/main/img/comment.png" width="633" alt="文章评论区中的楼中楼回复、图片、引用和模糊评论">

### 启动

本插件仅在打开视图时触发启动。

## 账户与隐私

目前仅支持旧版软媒通行证的 `userHash`。已登录的用户可以继续使用，无需重新登录。旧版通行证页面已跳转至 IT之家，暂未找到获取新 `userHash` 的方法。

如果您保留了旧版 `userHash`，请点击“使用 userHash 登录通行证”，仅输入原 Cookie 中 `user=hash=` 后的值。请勿粘贴完整 Cookie 或 Bearer Token。

`userHash` 会保存到 [`ExtensionContext.secrets`](https://code.visualstudio.com/api/references/vscode-api#ExtensionContext.secrets) 中，[不进行同步](https://code.visualstudio.com/api/extension-capabilities/common-capabilities#data-storage)。

除上述 `userHash` 外，本插件**不保存**任何用户信息，**不记录、上传、保存**任何用户使用数据。分享时，本插件会将文本内容写入系统剪贴板，**不包含**读取剪贴板功能。[VS Code](https://marketplace.visualstudio.com/items?itemName=astro-tai.ith2ome) 和 [Open VSX](https://open-vsx.org/extension/astro-tai/ith2ome) 插件市场发布版本的上传均由 [GitHub Action](.github/workflows/publish.yml) 完成，与本页面公开代码内容一致。

## 常见问题
### 给文章打分后人数没有增加/分数不对

之家服务器会有一定的延迟，还请您稍后刷新确认。若打分失败，本插件会弹出错误提示。

### 已支持/反对的评论，刷新之后仍显示未操作

目前使用的接口只有传递用户 Bearer Token 时，才能在页面刷新时获取用户评论投票状态。您可通过再次点击，刷新投票状态。

## 更新日志

您可以点击查看[更新日志](CHANGELOG.md)。

## 帮助本项目

作者为学习了解 `TypeScript` 而创建了本项目，并以“面向搜索引擎编程”（Search Engine Oriented Programming, SEOP）和“面向人工智能编程”（Artificial Intelligence Oriented Programming, AIOP）的方法实现。首次接触 `TypeScript` 与 VS Code 插件开发，漏洞与错误在所难免，敬请谅解。您可以通过[创建 issue](https://github.com/Tai-Zhou/ITH2Ome/issues/new/choose) 或是[提交 PR](https://github.com/Tai-Zhou/ITH2Ome/compare) 的方式帮助改进本项目。如果您喜欢本项目，还请您在 [GitHub 项目主页](https://github.com/Tai-Zhou/ITH2Ome)给一颗星星，在 [VS Code](https://marketplace.visualstudio.com/items?itemName=astro-tai.ith2ome) 或 [Open VSX](https://open-vsx.org/extension/astro-tai/ith2ome) 插件市场留下您的宝贵评论。作者会在工作学业之余更新维护本项目，还请您保持耐心。

## 许可证

本项目基于 [MIT + NO CLAUDE License (MITNC-1.0)](LICENSE) 发行。
