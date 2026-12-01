# 展示身份

`@local/display-identity` 是 deepseek-harness 插件。在设置里配置一套本机昵称和头像，用来替换已登录账号在侧栏启动器和设置「账号」页身份卡上的真实头像和昵称。桌面客户端和 Web 共用这一份配置。

默认关闭。打开之前，侧栏和账号卡仍显示平台资料。

设置里的「展示身份」排在「账号」之后，包含：

- 开关。已保存的昵称为空时不能打开。
- 昵称。去掉首尾空白后为 1–32 个字符，不能换行。停止输入约 300ms 后写入，不需要单独保存。
- 头像。只接受 PNG、JPEG、WebP，保存前裁成不超过 128px 的正方形。可以单独移除头像。
- 侧栏预览。行高 44px、头像 24px、昵称 14px，并说明收起侧栏时只显示头像。
- 恢复真实显示。关闭开关，并清空昵称和头像。

生效且已登录时：

- 展开的侧栏显示配置的头像和昵称；收起时只显示头像。
- 账号卡的名字和头像同样换成这套展示身份。
- 没有可用头像时用默认用户图标，不退回到联系方式。
- 联系方式、余额、用量、充值和登录状态仍是平台数据。「账号信息」打开的平台页面也仍是真实资料。
- 这段时间不再请求平台头像。

未登录时侧栏保持未登录外观，设置分区仍可编辑。配置保存在当前 profile 中，修改时不重启插件。禁用或卸载插件后，侧栏和账号卡回到平台资料。

替换侧栏和账号卡需要宿主 `ui-settings-account` 能读取 `accountDisplayMask`。缝还没进所用宿主版本时，设置可以保存，屏幕上的头像和昵称不会变。因此本包没有填写 `engines.dsh`。

## 开发与打包

需要 Node.js 22 或 24，以及 pnpm 11。

```bash
pnpm install
pnpm test
pnpm run build
```

`pnpm run build` 先用 `tsc` 生成宿主入口 `lib/host/`，再用 tsdown 打出浏览器入口 `lib/client/index.js`。安装和打包都使用这份 `lib/`。

打成本地安装包：

```bash
pnpm run build
pnpm pack
```

产物是当前目录下的 `local-display-identity-0.0.0.tgz`。

## 安装

用宿主的 `dsh plugin add` 安装。`pnpm add` 只会放进 `node_modules`，不会启用插件。下面的命令在 harness 仓库根目录执行；本机已有 `dsh` 时，把 `pnpm dsh` 换成 `dsh`。

从源码目录安装（先在本仓库 `pnpm run build`）：

```bash
pnpm dsh plugin --profile <profile> add /path/to/local-display-identity
```

从打包文件安装：

```bash
pnpm dsh plugin --profile <profile> add /path/to/local-display-identity-0.0.0.tgz
```

Web 常用 profile 名自定，装完后启动：

```bash
pnpm dsh web
```

Desktop 的 profile 是 `desktop`。先启动一次并完全退出，再 `plugin add`，然后重新打开。应用正在运行时不要安装或卸载。

卸载：

```bash
pnpm dsh plugin --profile <profile> remove @local/display-identity
```

改完源码后重新 `pnpm run build`。目录安装重启 Web 或重开 Desktop 即可；用过 `.tgz` 的，需要重新 `pnpm pack` 再 `add`。
