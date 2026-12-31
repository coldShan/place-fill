<p align="center">
  <img src="assets/logo.png" alt="place-fill" width="160">
</p>

<h1 align="center">place-fill</h1>

<p align="center">面向表单联调、回归测试和演示录制的 Chrome MV3 测试数据填充插件</p>

<p align="center">
  <img src="https://img.shields.io/badge/版本-v0.9.9-4a6fa5?style=flat-square" alt="version">
  <img src="https://img.shields.io/badge/Chrome-MV3-4285F4?style=flat-square&logo=googlechrome&logoColor=white" alt="chrome mv3">
</p>

## 核心功能

- **一键填表**：生成姓名、手机号、身份证号、公司名称、统一社会信用代码、邮政编码等常用中文测试数据，同一组数据的身份证号、统一社会信用代码（按 GB 32100 结构生成，含合规的登记机关码和组织机构代码）、地址、邮编、座机区号属于同一地区，单独重新生成某一项时也沿用该地区；邮箱只使用 `example.com` 等保留域名，不会投递到真实邮箱。支持单项复制、整组复制和自动填充；一键填充时可点「填写中…」右侧的停止按钮随时终止，实际填入的标准字段会记入生成记录。
- **智能识别**：支持原生及 Element UI / Element Plus 常见表单控件；表格页面按输入框左边一格或列标题识别；跳过已有值和密码、验证码等敏感字段，有活动弹窗时只填充弹窗表单。
- **随机日期**：原生日期时间控件遵守 `min`、`max`、`step`，未设置边界时默认在当前日期前后一年内随机；Element UI / Element Plus 从当前日历面板未禁用的日期中随机选择，当前面板无可选项时跳过。组件未公开的业务或服务端校验仍需页面验证。
- **字段标注**：输入框旁快捷填充，支持右键手动标注，标注在同一系统内共享复用；可选配 OpenAI-compatible 接口辅助识别。
- **按系统隔离**：站点开关、常用数据、生成记录和字段标注按「业务系统」统一隔离，同一系统的本地、测试等不同环境共享配置，同一主机上不同端口、路径或参数的系统互不串数据；未登记为系统的页面按下方兜底规则隔离。
- **系统标注**：数据管理页的「系统标注」标签页可查看和搜索系统，点击列表项直接进入编辑，修改名称和环境（hostname、端口、末端 path、标识参数 query），也可手动新增、删除系统。
- **数据管理**：按系统（或兜底站点）管理常用数据与生成记录，支持全字段搜索、点击字段即复制、详情抽屉内编辑（名称备注、格式提示、单字段或整组随机生成），可将常用数据复制到其他系统或站点，并按系统导入导出常用数据；页面实时同步，采用 animal-island-ui 动森风格（仅浅色）。
- **备份恢复**：支持全部数据导出与恢复、每周备份提醒；Chrome 122+ 可授权本地目录自动备份。

## 安装与使用

支持 **Chrome 109+**。

1. 从 [GitHub Releases](https://github.com/coldShan/place-fill/releases) 下载 `place-fill-v0.9.9.zip` 并解压。
2. 打开 `chrome://extensions`，开启“开发者模式”。
3. 点击“加载已解压的扩展程序”，选择**直接包含 `manifest.json` 的解压目录**。
4. 在插件设置中为目标站点开启智能识别与右键标注，再使用悬浮面板或输入框旁的快捷入口填充。

站点功能默认关闭；悬浮图标可通过全局开关控制，仅在已启用站点自动显示。

### 按系统隔离配置

- **识别方式**：只看页面地址，本地主机、IP 和域名规则一致。系统的每条环境由 hostname、端口、末端 path（URL 路径最后一段）和标识参数 query 组成，后两项可选；页面地址与某条环境的全部已填字段一致，就归入该系统。同时符合多个系统时，填写条件更多的优先；条件完全相同时不会自动选择，需在面板的「切换系统」中指定。页面标题不参与识别。
- **登记系统**：插件不会自动创建系统。在插件设置中点击「登记系统」会打开系统标注页，并带入当前页面的主机和端口；系统名称由用户填写，保存后该页面已有的数据和开关状态会并入系统。域名和 IP 的环境不能与其他系统完全相同；本地端口允许多个系统共用。
- **标签页内延续**：末端 path 和标识参数通常只出现在入口地址。同一标签页内跳转到没有这些信息的页面时沿用已识别的系统；地址明确符合另一个系统，或参数值不一致时重新判断。
- **兜底规则**：未登记的页面按「主机名 + 端口」隔离，开关、常用数据和标注照常可用；`file://` 等无主机名页面共用一个本地范围。
- **侧边栏**：显示当前系统（或「未识别」及其兜底范围），可跳转「管理系统」或「登记系统」；「切换系统」用于手动纠错，只对当前标签页有效。关闭开关只会把系统标为「已停用」，不会删除。
- **旧数据**：升级后自动迁移。旧系统的标题关键词、识别异常和自动加入标记会被移除，名称和环境保留。旧的域名、IP 数据没有端口信息，每个端口首次访问时各继承一份，之后互不影响；旧的 localhost 开关只作为每个端口首次访问时的默认值，旧的 localhost 常用数据和生成记录保留在「旧数据」分组中。恢复旧版本导出的完整备份时会清空当前的系统列表。
- **系统标注中新增环境**：保存时会把该环境兜底范围下已有的数据并入系统。

设置中可通过“清空用户数据”清除所有站点的自定义标注，执行前需二次确认；其他数据保留。

## 数据与隐私

- 配置、标注和常用数据保存在本地扩展存储中，可通过“备份全部数据 / 恢复全部数据”迁移。
- 本地目录自动备份默认关闭，启用后写入授权父目录下的 `place-fill-data/place-fill-user-data.json`；开启后可在设置中点击「更换目录」改为写入新目录，原目录的备份文件保留不动。Chrome 109–121 使用手动备份与恢复。
- AI 识别需自行配置 HTTPS 接口，只发送脱敏后的表单控件摘要，不发送输入框当前值；API Key 不进入备份或本地数据镜像。

## 开发

```bash
pnpm install       # 安装依赖
pnpm build         # 构建运行时资源
pnpm build:watch   # 监听构建
pnpm check         # JS 语法检查
pnpm typecheck     # TypeScript 类型检查
pnpm test          # 全部测试
```

本地调试：在 `chrome://extensions` 加载 `extension/`。手动验证页面见 [mock-form/](mock-form/)，包含原生控件（`index.html`，动森风格，需联网加载 CDN）、Element UI 和 Element Plus 示例。

主要目录：`extension/src/` 为 JavaScript 模块，`extension/src-ts/` 为 TypeScript 源码（数据管理页位于 `extension/src-ts/pages/data-manager/`，使用 Preact + TSX，界面组件集中在其中的 `ui/`），`extension/generated/` 为构建产物，`tests/` 为自动化测试（面板与浮层的交互测试通过 happy-dom 挂载真实控制器，见 `tests/helpers/panel-harness.mjs`）。修改 TypeScript 后需重新构建，不要手动编辑构建产物。

打包与发布：

```bash
# 生成 ZIP 和伪装图片到 releases/，仅保留在本地；--carrier 可选，默认使用 nodata.png
node extension/scripts/package-release.mjs --carrier /tmp/place-fill-update.png

# 根据上一版本标签后的提交编写更新日志，再发布（提交、打标签、推送并创建 GitHub Release）
pnpm release <version> --notes-file /tmp/place-fill-release-notes.md --carrier /tmp/place-fill-update.png

# 验证当前版本的文档、产物及远程发布；传入 --carrier 时额外校验伪装图片使用的是该载体
pnpm release:verify --carrier /tmp/place-fill-update.png
```

`releases/place-fill.png` 由载体 PNG 与 ZIP 拼接而成，可当图片查看也可直接解压。载体可以是版本更新图，实现一图两用；需为完整 PNG，并放在仓库外以保持工作区干净。GitHub Release 仅上传 ZIP，`releases/place-fill.png` 保留在本地。完整开发与发布约定见 [AGENTS.md](AGENTS.md)。
