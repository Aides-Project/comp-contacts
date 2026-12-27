# 联系人

## 概览 {#overview}

在选定的 Mac 或 Nextcloud 通讯录中查找个人或组织。你可以选择要打开的记录，只查看需要的字段。新建前可以查重，保存前可以逐项核对更改。

## 功能 {#features}

- 按姓名或组织搜索。结果列表不会显示电话、邮箱或备注。
- 搜索获批后，可在发起设备的聊天里对照姓名和组织。临时列表不会自动打开记录或加载下一页。
- 选中一条记录，再查看姓名、电话或邮箱。
- 新建联系人前检查可能重复的记录，确认后可以单独新建。
- 修改姓名或组织，追加电话或邮箱，或替换选中的一项。组件不能清空字段、合并或删除记录。
- 如果当前领域支持，可以将选中的一个邮箱交给已授权的邮件草稿或日历邀请预览。Aides 会先重新核对地址。预览不会添加参会人或发送消息。

- 每次只查一本 Nextcloud 通讯录，电话与邮箱分别授权。可查看所选字段的各个标签，不会打开链接或加载外部照片。
- 可选的小组件仅显示上次成功同步的时间和是否过期，不展示联系人。

## 使用入门 {#getting-started}

1. 安装后，将“联系人”添加到一个领域。在“Mac 通讯录”中选择一台 Mac 和一本通讯录。
2. 在这台 Mac 上允许访问通讯录，在 Aides 中启用搜索和查看详情。
3. 输入姓名或组织，点击“搜索”。先核对组织再选择记录，接着选择需要的字段。
4. 要保存更改，请先核对联系人和更改内容再批准。保存并核实表示 Aides 已在这台 Mac 上重新读取并确认了更改。其他设备可能还在等待同步。

**使用 Nextcloud。** 在“联系人”中选择 Nextcloud CardDAV。确认 HTTPS 实例、端口和部署子路径，如 `https://cloud.example/office`。只对可信实例允许私网访问。按需选择权限，在发起设备的浏览器中于 20 分钟内完成授权。选择一本通讯录并绑定到领域，输入姓名或组织搜索，空搜索不会查询服务器。选中匹配项后再明确选择电话或邮箱。不要把密码或登录链接粘贴到 Aides。

## 示例 {#examples}

**在聊天中查找。** 试着问“我的 Mac 通讯录里有哪些人叫 Alex Moon？”请逐项核对组织。如果仍无法区分，请打开“联系人”确认记录，再选择要查看的字段。列表过期后，可以重新发起搜索。

**区分同名联系人。** 搜索 Alex Moon。如果结果中同时出现 Field Studio 和 Sky Studio，选择 Sky Studio 对应的记录，再查看邮箱。要改第二个邮箱，选中它并点击“替换所选项”。要保留已有邮箱，请点击“追加一项”。

**检查新建的 Mac 联系人。** 点击“新建联系人”，填写姓名或组织。还可以填写一个邮箱和一个电话。点击“检查重复项”。如果匹配的记录属于其他人，点击“单独新建”即可保留原有记录。修改草稿后需要重新查重。

**Nextcloud 通讯录**　选择一本通讯录后，按显示名称或组织搜索。起始位置填 0。如需继续，请填入下页起始位置并再次搜索，−1 表示末页。核对组织并选中联系人后，可分别查看电话或邮箱。替换前请先记下条目编号和原值，再展开编辑区。要追加条目，请填写 0，原值留空。保存后，Aides 会重新读取联系人进行核对。发生冲突时请重新搜索并核对最新记录。保存结果不明时，请先在 Nextcloud 核实，再决定是否重新审批。

**查找 Nextcloud 联系人**　试问“我的 Nextcloud 通讯录里，名叫 Alex 的联系人分别属于哪些组织？”授予展示、本地模型、`card.read` 和 `card.agent` 权限后，技能每次最多列出八行姓名和组织。需要时再要求翻页。查看电话或邮箱需在 **Nextcloud 通讯录** 中选定联系人和字段，分别授权。只有原生页面可发起转交。选择一个邮箱地址和同一非项目领域内的目标后，请批准重新核验。新建本地草稿还需这本通讯录的存储授权和单独审批。Apple 日历邀请预览需要一台获准创建日程的 Mac。两条路径都不会发送。

在「编辑小组件」中可以预览三种尺寸的「Nextcloud 通讯录同步」。小号样例显示同步时间，中号和大号还会显示结果是否已过期。预览使用示例数据，不会访问通讯录。

将「Nextcloud 通讯录同步」添加到领域，选择此连接已获准访问的通讯录。卡片按本地时间显示上次同步时间，并标明结果是否已过期。打开或刷新卡片只检查已保存的结果，不读取联系人，也不启动同步。如果没有显示时间，请检查所选通讯录、显示权限和单独批准的同步规则，并确认规则已获准存储和后台运行。

## 使用要求 {#requirements}

需要 Aides 0.8.6 或更高版本，客户端和工作区服务器都需支持 Apple 宿主能力 v1 和聊天摘要 v1。每个 Mac 连接只使用一台 Mac 上的一本通讯录。如果 Mac 已锁定或离线，请在原设备恢复访问。记录有变动时先刷新再编辑。如果保存中断，请先检查通讯录和 Aides 的操作回执，再决定是否重新操作。

此包还需要客户端和工作区主机支持服务组 v1、生态服务 v2、服务 v1 和同步 v1。Mac 与 Nextcloud 可分别连接。Nextcloud 需要可访问且证书可信的 HTTPS 实例、登录流程 v2、CardDAV 和可读取的通讯录。托管费及访问限制取决于服务商。写入要求通讯录可写且支持条件 PUT。[系统通讯录](https://docs.nextcloud.com/server/stable/admin_manual/groupware/contacts.html)始终只读。若名片字段有歧义或缺少强版本标记，请回到 Nextcloud 编辑。

## 权限与数据 {#permissions}

对于 Mac 来源，在所选 Mac 上授予 macOS 通讯录权限。在 Aides 中，组件视图和获授权的智能体都可以请求以下五种操作，请分别按需授权。更换来源或调整权限后，请重新确认通讯录并选择联系人。

- 搜索姓名或组织、查看所选联系人详情。每次只读取指定的一类信息。
- 检查重复项、创建联系人。先核对匹配项，再保存经过检查的草稿。
- 更新所选联系人。Aides 会先核对记录版本。新建和更新的记录可能通过通讯录账户同步。
- 联系人组件没有发送功能。发送消息需要另行选择受支持的渠道并批准操作。

**Nextcloud 权限。** 应用密码可能覆盖整个账户。工作区主机保管密码并限制到所选通讯录和操作，文件与日历需要另行授权。

- `card.read` 允许查姓名、组织和检查重复项。每页八行，超过 256 项请缩小搜索范围。查重按拟用姓名在本簿匹配，最多核对 16 项。查重不比较电话和邮箱，也不保证唯一性。
- `card.phone` 和 `card.email` 分别授权电话和邮箱，主机按需读取所选名片。`card.create` 和 `card.update` 允许经审批的新建和单字段修改。修改显示名不改变结构化姓名，原有标签、照片和扩展字段保留。不能合并或删除。
- 选择邮箱用于草稿或邀请预览时，需重新核实名片版本、完整地址、标签和条目位置。请在发起设备上继续。新建本地草稿需额外的存储授权，邀请只在本机预览。
- `card.agent` 还需本地模型授权，应答仅含姓名和组织。若搜索词或结果疑似包含电话、邮箱或链接，请在原生页面核对。禁用云端推理、索引和自动转交。
- `card.sync` 允许获准的自动化保存版本元数据、对象标识和检查点。持久化和后台运行需分别授权。小组件只显示获准结果的时间与过期状态，无可用结果时留空。
- 断开时请在账户中核对受影响连接并确认。远端撤销失败仍会断开本地访问，必要时请在 Nextcloud 安全设置撤销应用密码。重新连接后需重选通讯录，不迁移原件，也不自动授权。

## 开发 {#development}

使用 Node.js 24.12 或更高版本。检出支持 `connectors/` 和小组件展示协议 v1 的工具，将 `AIDES_COMPONENT_CLI` 指向其中的 `cli/index.mts` 绝对路径。发布前请确认[工作流固定的工具提交](.github/workflows/check.yml)支持这两项功能。在仓库根目录运行以下检查。

~~~sh
node "$AIDES_COMPONENT_CLI" inspect
node "$AIDES_COMPONENT_CLI" validate
node "$AIDES_COMPONENT_CLI" locales
node "$AIDES_COMPONENT_CLI" test
node "$AIDES_COMPONENT_CLI" test component test/fixtures/contracts.json
node "$AIDES_COMPONENT_CLI" test component test/fixtures/carddav.json
node "$AIDES_COMPONENT_CLI" test component test/fixtures/view-carddav.json
node "$AIDES_COMPONENT_CLI" test component test/fixtures/widget-carddav.json
node "$AIDES_COMPONENT_CLI" publication check
node "$AIDES_COMPONENT_CLI" publication check --version 1.2.0
node --test 'test/**/*.test.{js,mjs,cjs,ts,mts,cts}'
node "$AIDES_COMPONENT_CLI" package
node "$AIDES_COMPONENT_CLI" verify dist/*.zip dist/*.sha256
~~~

本地测试只使用一次性调试工作区。将 `AIDES_DEBUG_SERVER` 设为调试版 AidesServer 可执行文件的绝对路径，运行 `node "$(dirname "$AIDES_COMPONENT_CLI")/isolated.mts" dist/contacts-1.2.0.zip`。这一步可以检查安装、能力协商和卸载，无须读取联系人。正式安装需要官方签名目录的有效推荐。

原生面板通过视图中的显式操作和 `ui.contacts.*` 文案完成选择、翻页和复核。静态扫描可能将仅供原生界面使用的文案标为未使用。打开页面、输入文字和切换语言均不得访问或修改通讯录。

只使用合成联系人。测试同名、多个邮箱、选中后记录变化、查重后修改草稿、拒绝写入、撤权及响应中断。使用授权的草稿目标测试地址交接，确认前修改地址，验证过期选择会被拒绝。全程禁用发送。检查英文、简体中文和第三种语言的部分翻译回退。将 `AIDES_DESKTOP` 设为隔离的调试版可执行文件，用下面的命令分别预览 `normal`、`empty`、`denied` 和 `error` 状态。

~~~sh
node "$AIDES_COMPONENT_CLI" preview component views/contacts.json normal - zh-Hans
~~~

## 参与贡献 {#contributing}

请阅读[贡献指南](CONTRIBUTING.md)和[开发清单](AGENTS.md)。提交变更时附上合成回归用例、权限变化、兼容性说明和已核验的 ZIP 摘要。用户可见的变动应记入[更新日志](CHANGELOG.zh-Hans.md)。官方组件只通过签名目录分发。GitHub Release 记录变更，不提供安装包。

## 许可 {#license}

采用 [MIT 许可证](LICENSE)。复制时请保留版权及许可声明。
