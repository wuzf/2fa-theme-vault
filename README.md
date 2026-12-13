# Cobalt Desk（钴蓝工作台）

**[在线体验此主题](https://2fa-themes.pages.dev/#vault-for-2fa)**

电脑三栏管理账号，平板并排查看清单和详情，手机点账号查看详情或点验证码直接复制。

![浅色桌面预览](preview.webp)

[查看手机深色预览](screenshots/mobile-dark.webp) · 截图使用模拟数据。

## 使用

点击账号名称打开详情，点数字直接复制。项目版本和外部链接在管理页底部，浏览器扩展在管理页的应用分组里。

- 电脑上，左侧按服务筛选，中间浏览账号，右侧操作当前账号。点码复制，点账号名称选择详情。
- 平板上，760 至 969 像素提供账号与详情双栏，服务列表移到上方。970 像素及以上保留三栏。
- 手机上，759 像素及以下点账号进入详情，返回后焦点回到对应行。点列表数字可以直接复制。

在 [2FA](https://github.com/wuzf/2fa) 2.0.0 及以上版本中，打开「外观与主题 → 导入主题」，选择 `dist/2fa-theme.zip`。导入后可先预览，再应用。

## 主题设置

| 设置键      | 类型      | 默认值          | 说明                                   |
| ----------- | --------- | --------------- | -------------------------------------- |
| `accent`    | `select`  | `"cobalt"`      | 主题色：商务宝蓝 / 深海钢蓝 / 企业青碧 |
| `inspector` | `boolean` | `true`          | 是否启用账号详情，手机使用独立详情页   |
| `density`   | `select`  | `"comfortable"` | 信息密度：舒适/ 紧凑卡片               |

## 本地开发与构建

需要 Node.js `>= 20`。

```powershell
# 启动合成数据开发预览壳
npm run dev

# 代码格式化与格式检查
npm run format
npm run format:check

# 构建可导入的 dist/2fa-theme.zip
npm run build

# 连接 2FA 主仓库运行完整校验与集成测试
$env:HOST_ROOT = "../2fa"
npm run test:host
npm test
```

## 许可与致谢

本主题以 [MIT License](LICENSE) 发布，基于 `2fa-theme-template` 构建，详见 [NOTICE.md](NOTICE.md) 与 `licenses/Template-MIT.txt`。

操作图标来自 Lucide，服务标志来自 Simple Icons。参见 [图标许可](licenses/Icons.txt)。
