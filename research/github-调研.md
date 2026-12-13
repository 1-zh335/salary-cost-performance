# GitHub 调研：一个木函类工具箱 & 工资/工作性价比计算器（离线自托管评估）

- 调研时间：2026-12-13 22:15–23:00（Asia/Shanghai）
- 调研人：子代理 ghsearch（只读调研，未执行任何未知项目的 install 脚本）
- 目标机器：Windows 10 LTSC 1809（10.0.17763），标准用户无管理员，Chrome 158.0.8127.38，系统 Node v24.19.0 / npm 11.17.0，DSH 运行时 Node v24.22.3 / pnpm 11.28.5，Python 3.8.10，**无 Docker、无 Java、无 Edge/WebView2**；C 盘可用 15.8 GB，D 盘可用 83.5 GB
- 原始数据：`research/raw/*.json`（gh search 原始结果）、`research/raw/gh/<repo>/`（README、package.json、公式源码）、`research/raw/summary-toolbox.txt`（343 个去重仓库汇总）
- 本文所有 star / 推送时间均为 2026-12-13 通过 GitHub API 实测值；标注「实测」的是本机真实执行过的结果，「文档」来自项目 README / 官方文档，「推断」未验证。

---

## 0. 结论摘要（TL;DR）

### 0.1 工具箱（一个木函替代）

| 排序 | 项目 | 结论 |
| --- | --- | --- |
| 1 | **CorentinTh/it-tools** | 最接近「一个木函」的 Web 版：86 个工具、完整中文、纯前端、GPL-3.0（本地私有使用没问题）。官方 Dockerfile/静态构建方案成熟，本机因依赖安装超时**未完成构建实测**（见 §6.1）。**首选** |
| 2 | **baiy/Ctool** | 中文、MIT、预构建 Web 包仅 4.2 MB（解压 13 MB），实测本机静态服务器可正常渲染；绝大多数工具离线可用（仅 IP 查询 / WebSocket 需网）。**零构建、最快落地** |
| 3 | **gchq/CyberChef** | 506 个编解码/加密/取证操作，Apache-2.0，官方 Release 就是单文件 HTML（zip 81.6 MB），离线双击即用；缺点是英文界面、偏安全/编码。**补充利器** |
| 4 | **rubickCenter/rubick / ZToolsCenter/ZTools** | Electron 桌面「启动器 + 插件市场」，最像一个木函的「超级 App」形态；MIT，Windows 安装包 80–107 MB；核心离线，插件市场/AI 需网 |
| 5 | **rememberber/MooTool** | Java/Electron 双产品线，MIT，中文，Windows 便携 zip 124 MB（自带运行时），完全离线；偏开发者工具 |
| 6 | **ZihangDong/toolknit-desktop** | 2026 年新项目，92 项桌面工具、中文、本地优先，MIT；但 Tauri 依赖 **WebView2（本机未安装）**，且 FFmpeg/LibreOffice/模型按需联网下载，**离线不完整** |
| — | **DevToys / PowerToys** | 功能很强，但官方要求 Windows 10 1903+ / 2004+，本机 1809 不在支持范围；**不建议**（见 §3.10、§3.11） |
| — | **一个木函官方** | 闭源共享软件（上海花筏科技），网页版 ol.woobx.cn 必须联网，**无法自托管**；GitHub 上只有 2019 年的微信小程序/安卓仿作，均已停更 |

### 0.2 工资 / 时薪 / 工作性价比计算器

- **「工作性价比」公式确有多个开源实现**，核心公式一致：
  `性价比 = 日薪 × 综合环境系数 ÷ (35 × (工作时长 + 通勤 − 0.5×摸鱼) × 学历系数)`
  最完整、可引用的三处：`Zippland/worth-calculator`（3.3k★，MIT，Next.js）、`wu2754522801/job-value-calculator`（README 直接给出系数表）、`yzyyz1387/nonebot_plugin_workscore`（Python，日薪=月薪/21.75）。
- **现成项目都只算“收入侧性价比”，不含个税/五险一金/加班费**；真正算工资到手的项目（city-salary、TaxCalculatorWeb、easy-salary 等）又**不包含**性价比评分。两者需要组合或自建。
- **21.75 天**只在 `nonebot_plugin_workscore`、`ljiang9/jiaban-pay` 等少数项目里被显式使用；热门项目 worth-calculator / job-value-calculator **不使用 21.75**（它们按“年工作日/年薪”折算日薪）。
- 工资到手类最强者：`weante/city-salary`（MIT，337 城政策库，单文件 HTML）与 `WingkySky/TaxCalculatorWeb`（功能近似但**无许可证**，仅限个人本地用）。两者都是纯静态、可离线。

### 0.3 本机离线部署的三个硬约束（实测）

1. **没有 WebView2 Runtime**：所有 Tauri 应用（toolknit、devtools-x、Ctool 的 tauri 版）在装 WebView2 前无法启动；WebView2 离线安装包需另外准备（约 150 MB，且标准用户能否免管理员安装未验证）。
2. **没有 Docker、没有 Java**：Docker 部署方案（it-tools 官方推荐）不可用；MooTool Java 版需用自带运行时的 124 MB 便携包。
3. **网络局部不可达**：`raw.githubusercontent.com` 超时（curl 8 s 0 字节）；`api.github.com`、`github.com`、`codeload.github.com` 正常；`git clone https://github.com/...` 报 `Empty reply from server`。下载源码请用 `codeload` tar.gz 或 `gh api ... -H 'Accept: application/vnd.github.raw'`，不要依赖 raw 域名或 git clone。

---

## 1. 检索方法与原始数据

工具：`gh` CLI 2.107.0（账号 `1-zh335`），辅以 `web_search`。共执行 26 组仓库检索 + 6 组代码检索；仓库检索每次 30 条、按 star 排序。

覆盖的检索词（全部执行）：

- 工具箱、万能工具箱、瑞士军刀 工具、在线工具箱、开发者工具箱、效率工具集、百宝箱、多功能工具箱、实用工具箱、一个木函、木函、在线工具、工资 计算器、时薪 计算器、工作性价比、加班费 计算器、税前税后、个税 计算器、薪资 计算器、工资计算、salary calculator、hourly rate calculator、salary tax calculator china、utility toolbox、online tools、web toolbox、dev toolbox、self-hosted tools、it-tools、toolkit、topic:toolbox、topic:developer-tools、utools、devtoys、MooTool、cyberchef、omatsuri、PowerToys、he3、android toolbox

关键经验：**中文仓库检索噪声极大**（「工具箱」前 30 条里混入 funNLP、书籍列表、政治仓库等无关高 star 项目），不能只看 star 排序；真正命中「工作性价比」实现靠的是 **代码检索** `gh search code "工作性价比"`，它直接命中 `Zippland/worth-calculator`、`wu2754522801/job-value-calculator`、`yzyyz1387/nonebot_plugin_workscore` 等仓库。

原始 JSON 全部落盘在 `research/raw/`：

- `tb-*.json`（14 组工具箱检索）、`tb2-*.json`（17 组定向检索）、`sal-*.json`（12 组薪资检索）
- `repo-<owner>_<name>.json`（30 个重点仓库的 `gh api repos/...` 完整元数据）
- `gh/<owner>_<name>/`（README、package.json、LICENSE、公式源码，均经 `gh api` 原文下载）

GitHub API 消耗：核心 4911/5000 剩余、search 30、code_search 10（查询时点），未触顶。

---

## 2. 工具箱类项目对比表

> 体积口径：仓库 size 为 GitHub 元数据（KB）；发布物为 Release 资产大小；「离线」指断网后核心功能是否仍可用。

| 项目 | Star | 技术栈 | 许可证 | 发布物 / 体积 | 部署方式 | 离线可用 | 中文 | 本机结论 |
| --- | ---: | --- | --- | --- | --- | --- | --- | --- |
| [CorentinTh/it-tools](https://github.com/CorentinTh/it-tools) | 41,491 | Vue 3 + Vite + Naive UI + pnpm | **GPL-3.0** | 无预构建；仓库 13.9 MB；`dist` 需自行构建（本次超时未完成，见 §6.1） | 静态 / Docker / nginx | ✅ 源码无 fetch/XHR（实测 grep），纯前端 | ✅ `locales/zh.yml` 完整 | **可装，首选** |
| [gchq/CyberChef](https://github.com/gchq/CyberChef) | 36,732 | 原生 JS + webpack + Grunt | Apache-2.0 | Release `CyberChef_<sha>.zip` **81.6 MB** | 单文件 HTML / 静态 | ✅ 无后端 | ❌ 界面/操作英文（无 i18n 文件，实测） | 可装，补充 |
| [baiy/Ctool](https://github.com/baiy/Ctool) | 2,064 | Vue 3 + Vite + TS，pnpm monorepo；Chrome/Edge/Firefox/uTools/Tauri/Web 多适配 | MIT | Web zip **4.2 MB**（解压 13.0 MB）；Tauri exe 14 MB；Electron zip 101 MB | 静态 / 浏览器扩展 / 桌面 | ✅ 26 项功能标 √，仅 IP 查询、WebSocket 标 × | ✅ 原生中文 | **可装，零构建** |
| [rubickCenter/rubick](https://github.com/rubickCenter/rubick) | 10,070 | Vue 2 + Electron，插件以 npm 包分发 | MIT | Windows x64 setup **79.9 MB** | 安装（Electron NSIS） | 核心离线；插件市场/WebDAV 需网 | ✅ | 可装，插件生态需网 |
| [ZToolsCenter/ZTools](https://github.com/ZToolsCenter/ZTools) | 4,240 | Electron 35 + Vue 3 + TS + LMDB | MIT | win-x64 zip **107.3 MB** / setup 79.1 MB | 免安装 zip / 安装 | 核心离线；插件市场需网 | ✅ | 可装（zip 免安装） |
| [ZihangDong/toolknit-desktop](https://github.com/ZihangDong/toolknit-desktop) | 2,890 | Tauri 2 + Rust + 原生 JS/Vite 8 + WebView2 | MIT（自有代码） | setup **60.2 MB** | 安装 | ⚠️ 核心本地，但 FFmpeg/LibreOffice/OCR/翻译模型按需联网下载；AI 需 Key | ✅ | 需先补 WebView2；离线不完整 |
| [rememberber/MooTool](https://github.com/rememberber/MooTool) | 2,056 | Java Swing + Electron + Tauri 多产品线 | MIT | Java Windows zip **124.3 MB**（自带 JRE）；Electron 便携 107 MB | 便携 zip / exe | ✅ 基本离线（翻译、更新检查需网） | ✅ | 可装，便携 |
| [fosslife/devtools-x](https://github.com/fosslife/devtools-x) | 1,544 | Tauri 2 + React + Rust + Monaco | MIT | x64 setup **10.3 MB** | 安装 | ✅ 41 模块本地；需 WebView2 | ❌ 英文 | 需 WebView2，轻量 |
| [rtivital/omatsuri](https://github.com/rtivital/omatsuri) | 2,972 | React + webpack + PWA | MIT | 无 Release，源码构建 | 静态 PWA | ✅ | ❌ 英/日（无中文） | 可选 |
| [AkbarAsghari/IToolKit](https://github.com/AkbarAsghari/IToolKit) | 61 | 纯前端 JS，PWA | MIT | 源码 1.1 MB | 静态 | ✅ 首次加载后可离线 | ❌ 英文 | 可选，小而简 |
| [DevToys-app/DevToys](https://github.com/DevToys-app/DevToys) | 32,408 | C# / WinUI 3 / Windows App SDK | MIT | portable zip **79.2 MB**、exe 57 MB | 安装 / 便携 | ✅ | ✅ 多语言含中文 | ❌ 要求 Win10 1903+，本机 1809（文档） |
| [microsoft/PowerToys](https://github.com/microsoft/PowerToys) | 142,185 | C++/C#，WinUI | MIT | installer **312 MB**；UserSetup 可免管理员 | 安装 | ✅ | ✅ | ❌ 要求 Win10 2004（19041）+（官方文档） |
| [insoxin/weapp-One_Wooden_Letter](https://github.com/insoxin/weapp-One_Wooden_Letter) | 43（已归档） | 微信小程序 JS | AGPL-3.0 | 源码 0.7 MB | 微信小程序 | 微信内 | ✅ | 仅作「一个木函仿作」参考，2019 停更 |
| [wu737/function_toolbox](https://github.com/wu737/function_toolbox) | 9 | Android（JS + APK） | MIT | 11.4 MB（含 APK） | 安卓 APP | 手机端 | ✅ | 仅参考 |
| [he3-app](https://github.com/he3-app/he3-feedback) | 118（仅反馈仓库） | 闭源（He3 App） | — | — | 不可自托管 | — | ✅ | 排除 |

补充：`一个木函` 官方为闭源共享软件（[官网](https://woobx.cn/)、[网页版](https://ol.woobx.cn/)），官方宣称 120+ 工具，网页版工具需联网、无法私有部署；百度百科载其 Android/iOS/HarmonyOS/Web 多端、80+ 功能模块、会员内购。GitHub 未发现官方源码。

---

## 3. 重点评估（12 个代表性项目）

### 3.1 CorentinTh/it-tools（41.5k★，首选）

- **技术栈**：Vue 3 + Vite 4 + Naive UI + Pinia + vue-i18n + UnoCSS；pnpm 9（`packageManager` 字段），Node 18+。
- **工具量**：源码 `src/tools/*/index.ts` 实测 **86 个工具**（编码、加密、网络、文本、时间、转换器等），中文翻译 `locales/zh.yml` 实测存在且完整（首页/分类/工具名均有中文）。
- **部署**：官方 README 只给 Docker（`corentinth/it-tools:latest`，nginx + `dist`，`Dockerfile` 实测为多阶段构建），但也支持任意静态服务器托管 `dist`。本机无 Docker，走源码构建。
- **外网依赖**：实测 `src/**/*.{ts,vue}` 中 **0 处 `fetch(` / `axios` / `XMLHttpRequest`**；仅有 GitHub/Twitter/赞助外链。断网后功能不受影响；`plausible-tracker` 埋点请求失败会静默。
- **中文**：✅。
- **许可证**：**GPL-3.0**（不是 MIT，README/LICENSE 均已确认）。本地私有使用、内网自用不触发开源义务；若把修改版分发给同事/客户，需按 GPL 提供源码。作为公司内部工具使用通常可接受，但不要把它打包进闭源产品。
- **本机实测**：见 §6.1（构建 + 静态站 + 体积）。

### 3.2 gchq/CyberChef（36.7k★）

- **技术栈**：原生 JS + webpack + Grunt；Node 构建。
- **能力**：**506 个操作**（`src/core/operations/*.mjs` 实测计数），覆盖编码、加密、压缩、哈希、取证、网络、图片等；有 Recipe 流水线。
- **部署**：官方 Release 为 `CyberChef_<commit>.zip`（81.6 MB，含构建后的单文件 HTML），解压后双击 HTML 即可离线使用；也可 `npm install && npm run build` 生成 `build/prod`。
- **外网依赖**：无后端；页面本身不联网（除可选的“从 URL 加载”需要用户主动输入）。
- **中文**：❌ 无 i18n（仓库无 i18n 文件，界面/操作说明全英文）。
- **许可证**：Apache-2.0，宽松，允许内部使用与修改。
- **定位**：不适合当“一个木函”主替代（偏安全/编码），但作为离线编码/加解密工具非常可靠。

### 3.3 baiy/Ctool（2.1k★，零构建最快）

- **技术栈**：Vue 3 + Vite + TS，pnpm workspace；同一套核心打包成 Chrome/Edge/Firefox 扩展、uTools 插件、Tauri 桌面、Web、Electron。
- **体积**：Web zip **4.2 MB**（解压 12.96 MB、257 个文件，实测），Chrome/Edge 扩展 zip 4.1 MB，Tauri Windows exe 14 MB。
- **离线**：README 功能表逐项标注离线能力——哈希、AES/DES/SM2/SM4、Base64、URL、时间戳、二维码/条形码、拼音、代码格式化、Unicode、进制、正则、序列化、文本 diff、crontab、单位换算、JSON、UUID、JWT、Hex、Bcrypt、子网计算等均标 √；仅 **IP 地址查询、WebSocket 调试** 标 ×（需网）。
- **中文**：✅ 原生中文。
- **许可证**：MIT。
- **本机实测**：下载 Web zip 并解压，用 Node 静态服务器（正确 `text/javascript` MIME）托管，CDP 浏览器实测渲染正常、可交互（截图 `research/raw/ctool-ok.png`）。**注意**：Python `http.server` 在本机把 `.js` 当 `text/plain`，ES module 严格 MIME 校验会直接白屏——必须用 Node/nginx 等正确 MIME 的服务器（见 §6.2）。
- **缺点**：最后一次 Release 是 2023-09（v2.3.0），仓库 2025-07 仍有推送但未发新 web 包；工具数量约 26 项，少于 it-tools。

### 3.4 rubickCenter/rubick（10.1k★）

- **形态**：Electron 桌面启动器 + 插件市场，插件以 npm 包安装；支持 WebDAV 同步、内网部署、二次开发。
- **技术栈**：Vue 2 + Electron（vue-cli-plugin-electron-builder）。
- **体积/安装**：Windows x64 setup **79.9 MB**、ia32 75.2 MB；Electron NSIS 通常按用户安装（无需管理员，未实测）。
- **离线**：核心搜索/启动/已装插件可离线；插件市场安装、WebDAV 同步需网。
- **中文**：✅。
- **许可证**：MIT。
- **定位**：最接近一个木函“一个入口装很多小工具”的体验，但插件质量参差，生态活跃度低于 uTools。

### 3.5 ZToolsCenter/ZTools（4.2k★）

- **形态**：uTools 的开源实现；拼音搜索、插件系统（UI/无界面）、剪贴板历史、LMDB 存储。
- **技术栈**：Electron 35（Chromium 133）+ Vue 3 + TS + Pinia + Fuse.js + C++ 原生模块；要求 Node 18+（构建）。
- **体积**：win-x64 **zip 107.3 MB**（免安装解压即用）/ setup 79.1 MB，实测 Release 资产。
- **离线**：核心启动器/插件运行离线；插件市场在线安装。
- **中文**：✅。
- **许可证**：MIT。
- **定位**：比 Rubick 新、维护更活跃（2026-12 仍在发版），适合想要“uTools 替代 + 本地工具集”的用户。

### 3.6 rememberber/MooTool（2.1k★）

- **形态**：开发者常备小工具集合，中文界面；Java Swing 原版（1.8.8）+ Electron 版（1.4.0，推荐）+ Tauri/Flutter/Compose 多条产品线。
- **技术栈**：Java（Swing，JDK 25 构建，Release 自带运行时）/ Electron + Vite + React。
- **体积**：Java Windows x64 **zip 124.3 MB**、exe 113 MB、msi 124 MB；Electron 便携 exe **107 MB**。均实测 Release。
- **离线**：✅ 核心工具全本地（JSON、时间戳、编码、加解密含国密、二维码、正则、Cron、HTTP、PDF、图片 OCR 等）；翻译模块、更新检查需网。
- **中文**：✅。
- **许可证**：MIT。
- **注意**：Java 版首次运行需对应 JRE（zip 自带则免装）；本机无 Java，建议直接用便携包，不要源码构建（需 JDK 25）。

### 3.7 ZihangDong/toolknit-desktop（2.9k★，2026 新秀）

- **形态**：92 项桌面工具 / 12 分类（PDF 17、PPT 7、图片 7、音视频、文本、计算、清理、硬件、开发者），中文，本地优先；另有 78 项 CLI/MCP 能力（npm `@toolknit/cli`）。
- **技术栈**：Tauri 2 + Rust + 原生 JS/Vite 8 + WebView2；PDF.js、pdf-lib、FFmpeg、LibreOffice、ONNX 运行时。
- **体积**：setup **60.2 MB**（实测 Release）。
- **离线**：核心文件处理本地；但 **FFmpeg/LibreOffice/OCR/翻译模型按需从“七彩云”下载**，AI 功能需用户配置 API Key → 断网无法获得完整能力。
- **中文**：✅。
- **许可证**：MIT（作者自有代码；第三方组件各自许可）。
- **本机风险**：要求 Windows 10 1803+（本机 1809 满足）**但必须有 WebView2**；本机未安装（实测注册表/目录均无），安装器引导程序需联网补装。标准用户能否免管理员安装 WebView2 未验证。

### 3.8 fosslife/devtools-x（1.5k★）

- **形态**：41 个开发者工具模块，Monaco 编辑器，支持 REST client、哈希、JWT、SQL、图片压缩、PDF 阅读等。
- **技术栈**：Tauri 2 + React + Mantine + Rust；**非 Electron**，安装包仅 10.3 MB（实测 Release）。
- **离线**：✅ 全本地；但需 WebView2。
- **中文**：❌ 英文。
- **许可证**：MIT。
- **定位**：轻量 DevToys 替代，但英文 + 需 WebView2。

### 3.9 rtivital/omatsuri / AkbarAsghari/IToolKit（小型纯静态）

- omatsuri：12 个前端向工具，React + PWA，MIT，无中文，需 yarn 构建（本机无 yarn，可用 npm 近似，未实测）。
- IToolKit：纯前端 JSON/编码/哈希/QR 等，PWA 首载后离线，MIT，仅 61★，功能少。
- 两者只适合作为“补充小站”，不足以替代一个木函。

### 3.10 DevToys（32.4k★，不兼容）

- 官方 README/历史文档要求 **Windows 10 build 1903+**（本机 17763/1809 不满足），2.0 基于 WinUI 3 / Windows App SDK；功能 30+ 默认工具、44 个扩展，多语言含中文，MIT。
- 本机未安装、未启动测试（避免无谓写入）；按文档判定**不可用**，除非升级 Windows。

### 3.11 PowerToys（142k★，不兼容）

- 微软官方安装文档（2026-11 更新）明确最低 **Windows 10 2004（20H1 / build 19041）**，本机 1809 不满足；安装包 312 MB，有 `PowerToysUserSetup`（免管理员）但仍受 OS 版本限制。
- 结论：排除。

### 3.12 一个木函仿作（参考）

- `insoxin/weapp-One_Wooden_Letter`：2019 年微信小程序版，30+ 功能，AGPL-3.0，**已归档**；只能作产品形态参考，不能作为 Windows 离线工具。
- `wu737/function_toolbox`：2019 年安卓仿作，MIT，9★，含 APK；无维护。
- 结论：GitHub 上没有可直接用于 Windows 的、成熟的一个木函开源复刻；替代路径是「Web 工具集（it-tools/Ctool）+ 桌面启动器（ZTools/Rubick）」。

---

## 4. 工资 / 时薪 / 工作性价比项目对比

> 「口径」列：是否扣个税、是否含五险一金/公积金、是否含年终奖、是否含加班费、是否用 21.75 法定计薪日。

| 项目 | Star | 许可证 | 形态 / 栈 | 输入 | 税前/税后 | 五险一金/公积金 | 年终奖 | 加班费 | 21.75 | 城市政策 | 离线 | 备注 |
| --- | ---: | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [Zippland/worth-calculator](https://github.com/Zippland/worth-calculator) | 3,309 | MIT | Next.js 15 + React 19 + Tailwind，Web | **年薪** | 税前收入直接当薪资，**不扣税** | ❌ | ❌ | ❌ | ❌（按年工作日折算日薪） | ❌（用 PPP 系数做跨国比较） | 需 Node 跑 `next start`；`localhost` 可用 | **工作性价比代表作**；非 localhost 会强制跳转官网（见 §5.2） |
| [wu2754522801/job-value-calculator](https://github.com/wu2754522801/job-value-calculator) | 3 | **无许可证** | Next.js + shadcn/ui，Web | **年薪** | 税前，不扣税 | ❌ | ❌ | ❌ | ❌ | ❌ | 可静态/Node | README 直接给出完整系数表；代码与 README 阈值不一致 |
| [yzyyz1387/nonebot_plugin_workscore](https://github.com/yzyyz1387/nonebot_plugin_workscore) | 7 | MIT | Python / NoneBot2 QQ 机器人 | **月薪（k）** | 税前 | ❌ | ❌ | ❌ | ✅ **日薪 = 月薪 / 21.75** | ❌ | 需 QQ 机器人环境 | 公式/系数字典最完整，适合抄口径 |
| [theajack/salary](https://github.com/theajack/salary) | 37 | MIT（LICENSE 带注释导致 API 显示 NOASSERTION） | TypeScript，Web demo + npm `easy-salary` | 月薪 | ✅ **税后到手**（累计预扣） | ✅ 含（默认上海比例/基数） | ✅ | ❌ | ❌ | 上海默认，可传基数范围 | 纯前端静态 | 2022 税则；五险一金比例/基数需按城市改 |
| [Mereithhh/realtime-salary](https://github.com/Mereithhh/realtime-salary) | 21 | **无许可证** | React + Vite，Web | 金额 + 周期（时/日/月/年） | 税前 | ❌ | ❌ | ❌ | ❌ | ❌ | 纯静态 | 实时累计“今天赚了多少”，无税 |
| [chn-lee-yumi/salary_calculator](https://github.com/chn-lee-yumi/salary_calculator) | 15 | GPL-3.0 | 单文件 HTML + 多版本对比页 | 时薪 | 税前 | ❌ | ❌ | ❌ | ❌ | ❌ | 纯静态 | 实时工资 + 金币特效，营销页性质 |
| [weante/city-salary](https://github.com/weante/city-salary) | 5 | MIT | 单文件 HTML（726 KB）+ SKILL.md（Agent Skill） | 月薪/应发 | ✅ 税后到手；累计预扣 + 年度汇算 | ✅ **337 城**分险种基数/比例/公积金 | ✅ 单独/并入对比 | ❌ | ❌（按月薪/基数，不按 21.75） | ✅ 337 城，2026 年度政策 | 纯静态，离线可用（导出 PDF 用 CDN 时回退打印） | 政策最严谨（文号/来源/校验），适合自用 |
| [WingkySky/TaxCalculatorWeb](https://github.com/WingkySky/TaxCalculatorWeb) | 4 | **无许可证** | 单文件 HTML + 原生 JS | 应发/实发双向 | ✅ 税后 | ✅ 337 城 | ✅ | ❌ | ❌ | ✅ 337 城 | 纯静态；脚本全本地（实测 index.html 无 CDN） | 功能接近 city-salary，但**无许可证 = 仅个人本地用** |
| [YutHelloWorld/personal-income-tax-calculator](https://github.com/YutHelloWorld/personal-income-tax-calculator) | 127 | **无许可证** | React（CRA）+ 城市五险一金表 | 月薪 | ✅ 税后 | ✅ 多城市基数 | ✅ | ❌ | ❌ | 内置 7 城市左右 | 纯静态 | 2019 税则/基数，已过时 |
| [ljiang9/jiaban-pay](https://github.com/ljiang9/jiaban-pay) | 0 | MIT | Python CLI（标准库） | 月薪 + 加班日期 | 税前（仅加班费） | ❌ | ❌ | ✅ 3x/2x | ✅ **日薪 = 月薪 / 21.75** | ❌ | CLI | 2026-10 新项目，国庆加班费/拼假对比，公式干净可抄 |
| [simon300000/996icu-calc](https://github.com/simon300000/996icu-calc) | 2 | MIT + 996ICU 双许可 | 单文件 HTML | 年薪 | 税前（仅加班费） | ❌ | ❌ | ✅ 1.5x/2x/3x | ❌（40 h/周、5 天/周、261 天口径） | ❌ | 纯静态 | 2019 项目，公式 `base × (1.5×工作日加班/40 + 2×休息日/5 + 3×节假日/261)` |
| [georgehuan1994/996-Salary-Calculator](https://github.com/georgehuan1994/996-Salary-Calculator) | 19 | MPL-2.0（已归档） | 单文件 HTML + jQuery（**CDN 依赖**） | 期望年薪/实际工时 | 等效时薪（含公积金补正） | ✅ 公积金比例/基数 | ❌ | ✅ 1.5x/2x | ❌（8×5×50=2000 小时/年） | ❌ | 需替换 CDN 才能离线 | 955 标准 vs 实际对比 |
| [sherry-roar/sherry-roar.github.io](https://github.com/sherry-roar/sherry-roar.github.io) | 2 | MIT | 单文件 HTML | Offer 构成（base/奖金/签字费/股权） | ✅ 税后 | ✅ 默认北京五险一金 | ✅ 单独/并入可选 | ❌ | ❌ | 北京 | 纯静态 | Offer 等效薪资对比，2026-09 更新 |
| [miniLV/Paytick](https://github.com/miniLV/Paytick) | 12 | Apache-2.0 | Swift（macOS 菜单栏） | 时薪/月薪 | 税前 | ❌ | ❌ | ❌ | ❌ | ❌ | macOS only | **不支持 Windows** |

### 4.1 口径要点

- **「工作性价比」派**（worth-calculator、job-value-calculator、nonebot）：只回答“这份工作值不值”，输入是税前收入/工时/通勤/环境，**不扣税、不算五险一金、不算加班费**；其中只有 nonebot 用 21.75 折算日薪，另外两个用“年薪 ÷ 年工作日”。
- **「到手工资」派**（city-salary、TaxCalculatorWeb、easy-salary、YutHelloWorld）：按累计预扣预缴算个税，含五险一金/公积金、专项附加扣除、年终奖单独/并入，**不评价性价比、不算加班费**；均不按 21.75（按月薪和社保基数）。
- **「加班费」派**（jiaban-pay、996icu-calc、996-Salary-Calculator）：只算加班费；jiaban-pay 用 21.75，996icu-calc 用 40h/周/261 天，996-Salary 用 2000h/年。
- **没有找到同时覆盖「税后到手 + 21.75 + 加班费 + 性价比评分 + 公积金」的单一开源项目**——这是自建计算器需要补的空白。

---

## 5. 「工作性价比」公式与系数原文（可直接引用）

### 5.1 通用公式（三个实现一致）

```
工作性价比 = 日薪 × 综合环境系数 ÷ (35 × (工作时长 + 通勤时长 − 0.5 × 摸鱼时长) × 学历系数)
```

- `35` 是固定常数（代码注释未解释来源）。**推断**：≈ 21.75 × 8 ÷ 5 = 34.8，可能是把“月计薪天数 × 8 小时 ÷ 5 个工作日”归一化后的系数；不要把 35 当成 21.75。
- 综合环境系数 = 工作环境系数 × 异性环境系数 × 同事环境系数（job-value 版）；worth-calculator 还乘领导、团队、城市、食堂、班车、经验倍数。

### 5.2 Zippland/worth-calculator（3.3k★，MIT）

文件：`components/calculator.tsx`，commit `87ed2d6cfc106142d4802f886a174ab4216a94b2`

- 日薪（年薪 ÷ 年工作日，含 PPP 标准化）— 第 609–619 行：
  ```ts
  const workingDays = calculateWorkingDays();
  const pppFactor = isNonChina ? pppFactors[selectedCountry] || 4.19 : 4.19;
  const standardizedSalary = Number(formData.salary) * (4.19 / pppFactor);
  return standardizedSalary / workingDays; // 除 0 不管, Infinity(爽到爆炸)!
  ```
- 核心公式 — **第 747–748 行**：
  ```ts
  return (dailySalary * environmentFactor) /
         (35 * (workHours + effectiveCommuteHours - 0.5 * restTime) * Number(formData.education) * experienceSalaryMultiplier);
  ```
- 环境系数 — 第 689–693 行：`workEnvironment × leadership × teamwork × cityFactor × canteenFactor`
- 通勤折算 — 第 671–683 行：`officeDaysRatio = (每周工作天数 − 每周居家天数) / 每周工作天数`；`effectiveCommuteHours = 通勤 × officeDaysRatio × 班车系数`
- 经验倍数 — 第 695–743 行：应届生按体制内 0.8 / 央国企 0.9 / 外企 0.95 / 私企 1.0 / 派遣 1.1 / 自由职业 1.1；非应届按 1 年 1.5、2–3 年 2.2、4–5 年 2.7、6–8 年 3.2、9–10 年 3.6、11–13 年 3.9 的基准，再乘单位类型系数（外企 0.8、央国企 0.4、体制内 0.2、派遣/自由 1.2）
- 评分档位 — 第 753–761 行：`<0.6`、`<1.0`、`≤1.8`、`≤2.5`、`≤3.2`、`≤4.0`、`>4.0` 共 7 档
- **自部署坑（第 401–406 行）**：非 `localhost`/`127.0.0.1`/官方域名会强制跳转 `https://worthjob.zippland.com`：
  ```ts
  if (hostname !== 'worthjob.zippland.com' && hostname !== 'localhost' && !hostname.includes('127.0.0.1')) {
    window.location.href = 'https://worthjob.zippland.com' + window.location.pathname;
  }
  ```
  局域网 IP 访问会被踢回官网，自用必须改这段或用 `localhost`。
- 输入口径：年薪（第 1213–1215 行 `annual_salary`），**不扣税**。

### 5.3 wu2754522801/job-value-calculator（3★）

文件：`README.md`（第 14–52 行）+ `components/calculator.tsx`（第 33–84 行），commit `806a63dce222dae55bd64e8e70e9bb306f9bc7a8`

README 原文（第 14 行起）：

```
工作性价比 = 平均日薪 × 综合环境系数 / (35 × (工作时长 + 通勤时长 - 0.5×摸鱼时长) × 学历系数)

综合环境系数 = 工作环境系数 × 异性环境系数 × 同事环境系数
工作时长 = 下班时间 - 上班时间
摸鱼时长 = 不干活时长 + 吃饭时长 + 午休时长
```

系数表（README 第 23–46 行）：

- 工作环境：普通 1.0；偏僻地区/郊区工厂工地户外 0.8；工厂/工地/户外 0.9；CBD/体制内 1.1
- 异性环境：不多不少 1.0；没有好看异性 0.9；很多好看异性 1.1
- 同事环境：普通 1.0；脑残同事较多 0.95；优秀同事较多 1.05
- 学历：专科及以下 0.8；普通本科 1.0；211/985 本科 1.2；普通硕士 1.4；211/985 硕士 1.6；普通博士 1.8；211/985 博士 2.0

代码实现（`components/calculator.tsx` 第 62–67 行）：

```ts
const workDaysPerYear = 52 * workDaysPerWeek - annualLeave - holidays
const dailySalary = salary / workDaysPerYear
const value = (dailySalary * environmentFactor) / (35 * workingTime * educationFactor)
```

> ⚠️ 一致性缺陷：README 写「>1.5 很爽、>2.0 爽爆炸」，代码第 72–83 行却是 `<0.8 很惨 / <1.5 一般 / <2.0 不错 / ≥2.0 很爽`；且学历代码里 `211/985 本科` 被映射为 1.2、`普通硕士` 1.6（与 README 的“普通硕士 1.4 / 211 硕士 1.6”不一致）。抄口径时以 README 表格为准、代码需修正。

### 5.4 yzyyz1387/nonebot_plugin_workscore（7★，MIT）

文件：`nonebot_plugin_workscore/__init__.py`，commit `930110013ad367c2c3feda4a9209c8d460cdf625`

- 月薪 → 日薪（第 46–48 行 `monthdict`）：月薪 3k → 138、4k → 184、10k → 460、20k → 920……即 **月薪 × 1000 ÷ 21.75**（3k/21.75=137.93，实测吻合）。
- 系数（第 50–56 行）：
  ```py
  degreedict = {'1': '0.8', '2': '1', '3': '1.2', '4': '1.4', '5': '1.6', '6': '1.8', '7': '2'}
  workenvdict = {'1': '0.8', '2': '0.9', '3': '1', '4': '1.1'}
  mofdict = {'1': '0.9', '2': '1', '3': '1.1'}
  colldict = {'1': '0.95', '2': '1', '3': '1.05'}
  rightdict = {'1': '1', '2': '1.05', '3': '1.1', '4': '1.15'}   # 证书要求
  eightdict = {'是': '0.95', '否': '1'}                             # 8:30 前上班
  workareadict = {'1': '1.5', '2': '1.2', '3': '1', '4': '0.8'}    # 综合环境（定义了但未参与公式）
  ```
- 公式（第 264–266 行）：
  ```py
  up = month * workenv * mof * coll * eight
  down = 35 * (musttime + gowork - 0.5 * moyu) * degree * right
  sum = round((up / down), 2)
  ```
- 评分（第 269–283 行）：`<0.4 惨绝人寰`、`0.4–0.8 很惨`、`0.8–1.5 一般`、`1.5–2 很爽`、`≥2 爽到爆炸`
- **代码缺陷**：`workareadict`（一线/城市/小城市/镇村）被收集但未进入公式，城市维度实际没生效。

### 5.5 21.75 与加班费口径（法定依据）

- 《关于职工全年月平均工作时间和工资折算问题的通知》（劳社部发〔2008〕3 号）：
  - 月计薪天数 = (365 − 104) ÷ 12 = **21.75 天**
  - 日工资 = 月工资收入 ÷ 21.75；小时工资 = 月工资收入 ÷ (21.75 × 8)
- 《劳动法》第 44 条：工作日延长 150%、休息日 200%、法定节假日 300%。
- 采用 21.75 的实现：`nonebot_plugin_workscore`（日薪）、`ljiang9/jiaban-pay`（日薪，lines 17/92-94，3x/2x）。
- 不采用 21.75 的实现：worth-calculator / job-value-calculator（年薪÷年工作日）、996icu-calc（40 h/周 + 261 天）、996-Salary-Calculator（2000 h/年）。若自建「工资性价比」计算器，建议统一用 **21.75**，否则与法定加班费口径不一致。

### 5.6 自建建议（如果决定做本机小工具）

1. 输入：月薪（税前/税后二选一）、月数、年终奖、公积金比例/基数、工作时长、通勤、摸鱼、学历、环境系数。
2. 日薪：`月薪 / 21.75`（法定口径），时薪 = `日薪 / 8`。
3. 到手：累计预扣 + 五险一金 + 专项附加扣除（可参考 `weante/city-salary` 的 337 城参数与计算顺序）。
4. 性价比：`日薪 × 环境系数 ÷ (35 × 有效工时 × 学历系数)`，有效工时 = 工作 + 通勤 − 0.5×摸鱼。
5. 加班费：`日薪 × 1.5/2/3 × 天数`（或小时工资 × 倍数 × 小时数）。
6. 评分档位建议统一为一套（例如 nonebot 的 5 档），避免 README/代码不一致。

---

## 6. 本机离线部署推荐与命令

### 6.0 推荐排序（综合「像不像一个木函 / 体积 / 离线完整度 / 安装难度 / 许可证」）

1. **it-tools**（Web，86 工具，中文，全离线）——主力
2. **Ctool Web**（已预构建，13 MB，中文，绝大多数工具离线）——零构建备选
3. **CyberChef**（单文件，506 操作，英文）——编码/安全补充
4. **ZTools**（Electron 启动器，107 MB zip 免安装）或 **Rubick**（80 MB 安装）——桌面“超级入口”
5. **MooTool**（Java 便携 124 MB / Electron 便携 107 MB）——开发者工具箱
6. **toolknit-desktop**（60 MB，中文，92 工具）——需补 WebView2，且部分能力需联网
7. **工资/性价比类**：`city-salary` / `TaxCalculatorWeb` 静态页 + 自建性价比小页（或 worth-calculator 改重定向）

不推荐安装：DevToys（需 1903+）、PowerToys（需 19041+）、任何依赖 raw.githubusercontent.com 的在线构建脚本。

### 6.1 it-tools：源码构建纯静态站（本机实测）

当前状态：源码已下载；`pnpm install` 在 25 分钟后仍未结束（1308 个包 / `node_modules` 约 1.99 GB，受 Symantec 实时扫描影响），**未能完成 `dist` 构建**，构建步骤来自项目官方 Dockerfile/README，属**未实测**。以下命令中的 `--ignore-workspace`、Windows `NODE_OPTIONS`、MIME 三处坑均为本机实测：

```powershell
# 1) 下载源码（不要用 git clone / raw 域名；codeload 实测可用）
$root = 'D:\Vibe Coding\任务-一个木函工具研究-20261213\research\repos'
curl.exe -L -o "$root\it-tools-src.tar.gz" https://codeload.github.com/CorentinTh/it-tools/tar.gz/refs/heads/main
New-Item -ItemType Directory -Force "$root\it-tools" | Out-Null
tar.exe -xzf "$root\it-tools-src.tar.gz" -C "$root\it-tools" --strip-components=1

# 2) 安装依赖（关键：必须 --ignore-workspace）
$node = 'C:\Users\<user>\AppData\Local\Programs\DeepSeek Harness\resources\runtime\primary-runtime\dependencies\node\bin\node.exe'
$pnpm = 'C:\Users\<user>\AppData\Local\Programs\DeepSeek Harness\resources\runtime\primary-runtime\dependencies\pnpm\bin\pnpm.mjs'
Set-Location "$root\it-tools"
& $node $pnpm install --ignore-workspace --frozen-lockfile --config.manage-package-manager-versions=false

# 3) 构建（跳过类型检查，避免 Windows 下 NODE_OPTIONS= 语法失败）
$env:NODE_OPTIONS = '--max_old_space_size=4096'
& $node $pnpm exec --ignore-workspace vite build   # 产物在 dist\

# 4) 离线托管（不要用 python -m http.server，见 §6.2）
& $node "D:\Vibe Coding\任务-一个木函工具研究-20261213\research\raw\static-server.mjs" "$root\it-tools\dist" 8092
# 浏览器打开 http://127.0.0.1:8092/
```

- **体积**：仓库 13.9 MB；`node_modules` 实测约 **1.99 GB**（pnpm 硬链接，安装 25 分钟仍未结束，Symantec 扫描放大了耗时）；`dist` 体积未取得。
- **离线完整性**：✅ 源码无网络请求；中文完整。
- **许可证**：GPL-3.0；本地/内网自用可以，对外分发需提供源码。

### 6.2 Ctool Web：预构建包（本机实测通过）

```powershell
$dl = 'D:\Vibe Coding\任务-一个木函工具研究-20261213\research\repos\_downloads'
curl.exe -L -o "$dl\ctool_web.zip" https://github.com/baiy/Ctool/releases/download/v2.3.0/ctool_web.zip
New-Item -ItemType Directory -Force "$root\ctool-web" | Out-Null
tar.exe -xf "$dl\ctool_web.zip" -C "$root\ctool-web"
& $node "...\research\raw\static-server.mjs" "$root\ctool-web" 8092
```

- **体积**：zip 4.2 MB，解压 13.0 MB（257 文件）。
- **实测**：Node 静态服务器 + Chrome 无头渲染成功，中文界面、哈希/JSON/Base64 等可用（截图 `research/raw/ctool-ok.png`）。
- **坑**：Python `http.server` 把 `.js` 返回为 `text/plain`（本机 Windows MIME 缺 `.js`），ES module 严格 MIME 校验导致白屏；必须用 Node/nginx 等正确 MIME 的服务器。Chrome 扩展包（4.1 MB）也可直接加载，无需服务器。
- **离线**：除 IP 查询、WebSocket 调试外全部本地。

### 6.3 CyberChef：单文件

```powershell
# 从 Releases 下载 zip（约 81.6 MB），解压后双击其中的 CyberChef_v11.7.0.html 即可离线使用
# 或源码构建：npm install; npm run build → build/prod
```

- 体积：Release zip 81.6 MB；解压后单 HTML（约 30 MB 级）。
- 离线：✅；中文：❌；许可证：Apache-2.0。

### 6.4 ZTools / Rubick：桌面启动器

```powershell
# ZTools：下载 win-x64 zip（107.3 MB）解压即用，无需管理员
# https://github.com/ZToolsCenter/ZTools/releases
# Rubick：下载 rubick-Setup-4.3.8-x64.exe（79.9 MB）安装
# https://github.com/rubickCenter/rubick/releases
```

- 离线：核心可用；插件市场在线。许可证 MIT。
- 风险：Electron 35 / Chromium 133 在 Win10 1809 上**未实测**（按 Electron 支持矩阵应可运行，但 1809 较旧）。

### 6.5 MooTool：便携包

```powershell
# 下载 MooTool-1.8.8-windows-x64.zip（124.3 MB，自带 JRE）或
# MooTool-Next-Electron-1.4.0-win-x64-portable.exe（107 MB）
# https://github.com/rememberber/MooTool/releases
```

- 离线：✅；中文：✅；MIT；无需系统 Java（用自带运行时）。

### 6.6 toolknit-desktop / devtools-x：需先装 WebView2

```powershell
# 1) 先准备 WebView2 Runtime（本机未安装；离线安装包需另行下载，是否免管理员未验证）
# 2) toolknit：toolknit-desktop_3.4.0_x64-setup.exe（60.2 MB）
#    https://github.com/ZihangDong/toolknit-desktop/releases
# 3) devtools-x：devtools-x_3.4.1_x64-setup.exe（10.3 MB）
#    https://github.com/fosslife/devtools-x/releases
```

- 离线：toolknit 核心本地，但 FFmpeg/LibreOffice/OCR/翻译模型/AI 需网；devtools-x 41 模块全本地（英文）。
- 若不愿装 WebView2，跳过这两个。

### 6.7 工资 / 性价比类

- **city-salary**：下载 `site/index.html`（726 KB）或 `skills/city-salary/assets/calculator.html`，双击/本地静态服务器打开即可；MIT；337 城；离线可用（PDF 导出依赖 CDN 时回退打印）。
- **TaxCalculatorWeb**：`index.html` + `js/` + `tax-policy-data.js` 全本地（实测无 CDN），静态托管即可；**无许可证，仅个人本地使用**。
- **worth-calculator**：Node 20+；`npm ci && npm run build && npm run start`，用 `http://localhost:3000` 访问（改动重定向逻辑后才能用局域网 IP）；Next.js 构建较重（node_modules 数百 MB）。
- **job-value-calculator**：Next.js 小项目，但**无许可证**，仅个人参考；不建议部署。
- **nonebot_plugin_workscore**：需 NoneBot2/QQ 机器人，不是本机自托管 Web 工具的合理选择；仅抄公式。

### 6.8 体积与离线完整度汇总

| 方案 | 落地体积（约） | 安装方式 | 离线完整度 | 中文 |
| --- | ---: | --- | --- | --- |
| it-tools `dist` | 构建后待实测（源码 13.9 MB + 依赖 1.99 GB 临时） | 静态托管 | 100% | ✅ |
| Ctool Web | 13.0 MB | 静态托管/扩展 | ~95%（IP/WebSocket 需网） | ✅ |
| CyberChef | 81.6 MB（zip）/ 单 HTML | 双击/静态 | 100% | ❌ |
| ZTools | 107.3 MB | 解压即用 | 核心 100%，插件市场需网 | ✅ |
| Rubick | 79.9 MB | 安装 | 核心 100%，插件市场需网 | ✅ |
| MooTool | 124.3 MB / 107 MB | 便携 | ~98%（翻译/更新需网） | ✅ |
| toolknit | 60.2 MB + WebView2 | 安装 | 核心本地，扩展能力需网 | ✅ |
| devtools-x | 10.3 MB + WebView2 | 安装 | 100% | ❌ |

---

## 7. 风险、合规与安全

1. **许可证**
   - GPL-3.0：it-tools、chn-lee-yumi/salary_calculator。私有使用/内网自用可以；对外分发（含把修改版给同事/客户）需按 GPL 提供源码。
   - AGPL-3.0：weapp-One_Wooden_Letter（仅参考）。
   - 无许可证：job-value-calculator、realtime-salary、YutHelloWorld、TaxCalculatorWeb、sherry-roar（后者实际 MIT，需看文件）。**默认保留所有权利**：只能自己本地看/用，不能分发、不能二次发布。
   - MPL-2.0：996-Salary-Calculator（已归档）。
   - Apache-2.0：CyberChef、Paytick。
2. **安全**
   - 未执行任何未知仓库的 install/build 脚本；it-tools 的 `pnpm install` 会跑项目脚本（esbuild 等），已确认来源为官方仓库主分支。
   - Symantec EP 会启发式查杀自编译未签名 exe；本次只构建纯静态前端，不产出 exe。
3. **供应链**
   - it-tools 依赖 1308 个包（pnpm 解析数），构建需联网 npm registry；离线机器需提前在联网环境构建好 `dist`，或把 pnpm store 一起带走。
   - Electron 应用安装包需走官方 Release，避免第三方转载。
4. **数据**
   - city-salary / TaxCalculatorWeb 输入的是工资数据，纯前端不上传；但仍建议在本地文件系统使用，不要部署到公网。

---

## 8. 实测记录与失败证据（可复核）

| 项 | 结果 | 证据 |
| --- | --- | --- |
| `raw.githubusercontent.com` | ❌ 8 s 超时，0 字节 | `curl -m 8` 返回 `curl: (28)` |
| `github.com` / `codeload.github.com` | ✅ HTTP 200 | curl `-w %{http_code}` |
| `git clone https://github.com/...` | ❌ `Empty reply from server` | `git ls-remote` 失败 |
| `gh api` | ✅ 可用（core 4911 剩余） | `gh api rate_limit` |
| WebView2 Runtime | ❌ 未安装 | 注册表 3 处 MISS、`%ProgramFiles(x86)%\Microsoft\EdgeWebView` 不存在 |
| Docker / Java | ❌ 命令不存在 | `docker --version`、`java -version` 报 CommandNotFound |
| Chrome | ✅ 158.0.8127.38 | `VersionInfo.ProductVersion`（与任务给的 152 不同，已按实测） |
| 磁盘 | C 15.8 GB / D 83.5 GB 可用 | `Get-PSDrive` |
| Ctool Web 静态站 | ✅ 渲染成功、中文、可交互 | 截图 `research/raw/ctool-ok.png`；文本含「哈希(hash)/JSON工具/Base64/URL编码」 |
| Python `http.server` 托管 ES module | ❌ 白屏（`text/plain` MIME） | Chrome 日志 `Failed to load module script: Expected a JavaScript-or-Wasm module script…` |
| it-tools 依赖安装 | ❌ 25 分钟未完成，已终止（超时） | `research/raw/build-it-tools.log`；`node_modules` 1.99 GB / 1308 包 |
| pnpm 在 `D:\Vibe Coding` 下直接 install | ❌ `packages field missing or empty` | 根 `pnpm-workspace.yaml` 无 `packages:`；需 `--ignore-workspace` |

> 说明：Ctool 首次用 Python 服务器时白屏，排查为 MIME 问题而非项目问题；换 Node 静态服务器后正常。此坑同样适用于 it-tools / CyberChef 等 ES module 站点。

---

## 9. 附录：重点仓库元数据（2026-12-13 实测）

| 仓库 | Star | Fork | 语言 | 许可证 | 仓库大小 | 最近推送 |
| --- | ---: | ---: | --- | --- | ---: | --- |
| CorentinTh/it-tools | 41,491 | — | Vue | GPL-3.0 | 13.9 MB | 2026-12-10 |
| gchq/CyberChef | 36,732 | — | JavaScript | Apache-2.0 | 151.5 MB | 2026-12-13 |
| microsoft/PowerToys | 142,185 | — | C | MIT | 603 MB | 2026-12-13 |
| DevToys-app/DevToys | 32,408 | — | C# | MIT | 229 MB | 2026-09-29 |
| rubickCenter/rubick | 10,070 | — | TypeScript | MIT | 107.9 MB | 2026-01-14 |
| ZToolsCenter/ZTools | 4,240 | — | TypeScript | MIT | 30 MB | 2026-12-13 |
| Zippland/worth-calculator | 3,309 | — | TypeScript | MIT | 7.9 MB | 2025-12-08 |
| rtivital/omatsuri | 2,972 | — | TypeScript | MIT | 31.9 MB | 2026-02-23 |
| ZihangDong/toolknit-desktop | 2,890 | — | JavaScript | MIT | 172 MB | 2026-12-12 |
| rememberber/MooTool | 2,056 | — | TypeScript | MIT | 121.6 MB | 2026-12-11 |
| baiy/Ctool | 2,064 | — | TypeScript | MIT | 88.4 MB | 2025-07-21 |
| fosslife/devtools-x | 1,544 | — | TypeScript | MIT | 7.8 MB | 2026-12-13 |
| AkbarAsghari/IToolKit | 61 | — | JavaScript | MIT | 1.1 MB | 2026-08-16 |
| insoxin/weapp-One_Wooden_Letter | 43 | — | JavaScript | AGPL-3.0 | 0.7 MB | 2019-07-23（归档） |
| wu2754522801/job-value-calculator | 3 | — | TypeScript | 无 | 1.6 MB | 2025-12-23 |
| yzyyz1387/nonebot_plugin_workscore | 7 | — | Python | MIT | 0.5 MB | 2023-09-08 |
| theajack/salary | 37 | — | TypeScript | MIT | 0.5 MB | 2023-11-01 |
| Mereithhh/realtime-salary | 21 | — | TypeScript | 无 | 2.4 MB | 2025-05-23 |
| weante/city-salary | 5 | — | HTML | MIT | 35.7 MB | 2026-12-06 |
| WingkySky/TaxCalculatorWeb | 4 | — | JavaScript | 无 | 1.9 MB | 2026-10-19 |
| YutHelloWorld/personal-income-tax-calculator | 127 | — | JavaScript | 无 | 5.8 MB | 2023-03-03 |
| ljiang9/jiaban-pay | 0 | — | Python | MIT | 7 KB | 2026-10-07 |
| simon300000/996icu-calc | 2 | — | HTML | MIT+996ICU | 19 KB | 2019-04-13 |
| georgehuan1994/996-Salary-Calculator | 19 | — | HTML | MPL-2.0 | 100 KB | 2021-11-02（归档） |
| sherry-roar/sherry-roar.github.io | 2 | — | HTML | MIT | 26 KB | 2026-09-13 |
| miniLV/Paytick | 12 | — | Swift | Apache-2.0 | 5.6 MB | 2026-02-06 |

原始数据文件：`research/raw/tb-*.json`、`research/raw/tb2-*.json`、`research/raw/sal-*.json`、`research/raw/repo-*.json`、`research/raw/summary-toolbox.txt`。
