# π助手 · 安装与更新

这里发布 π助手 macOS 与 Windows 正式安装包、更新源及使用说明，不包含源代码、用户文书或账户凭据。

[产品介绍网页](https://susssed.github.io/pi-reminder-releases/) · [下载最新版本](https://github.com/susssed/pi-reminder-releases/releases/latest)

## 适用电脑
- **macOS**：Apple 芯片 Mac（M1 及以上），macOS 14 或更新版本。
- **Windows**：Windows 10（22H2）与 Windows 11 x64。

## 安装
- **macOS**：打开 DMG，将“π助手.app”拖入“应用程序”。本软件没有 Apple Developer ID 证书及公证；确认下载来源后，按 [Apple 官方指引](https://support.apple.com/zh-cn/102445) 在“系统设置 → 隐私与安全性”中选择“仍要打开”。不要关闭 Gatekeeper 或 SIP。
- **Windows**：运行 `PiReminder-2.2.0.346-Setup-x64.exe` 安装到当前用户目录（无需管理员权限），或解压 `PiReminder-2.2.0.346-Portable-x64.zip` 直接运行；升级前自动备份用户记录，卸载完整保留本机数据。

## 更新
当前双端正式版为 **2.2（346）**（Windows 同步为 **2.2.0.346**），支持 Mac 与 Windows 通过任选共享目录按记录级增量合并同步。macOS 端可在“设置 → 软件更新”中检查新版，更新包使用 Ed25519 签名校验。

## 首次使用
苹果日历、苹果提醒事项、麦克风及语音识别权限按需要由使用者授权；Windows 端可通过标准 CalDAV（Apple ID + App 专用密码）直连苹果 iCloud 日历，无需安装苹果客户端。飞书官方组件已内置，新电脑需完成自己的飞书应用配置及扫码登录；不共享提供者凭据。完整操作与边界说明见对应版本的安装说明。
