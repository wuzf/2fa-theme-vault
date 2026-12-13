export const theme = {
  themeApiVersion: 2,
  kind: "app",
  sdkApiVersion: 1,
  id: "vault-for-2fa",
  name: "Cobalt Desk（钴蓝工作台）",
  version: "1.0.0",
  minHostVersion: "2.0.0",
  author: "2FA Theme Contributors",
  description:
    "电脑三栏管理账号，平板并排查看清单和详情，手机点账号查看详情或点验证码直接复制。",
  preview: "preview.webp",
  entry: "src/theme.js",
  styles: ["src/styles/tokens.css", "src/styles/theme.css"],
  capabilities: ["accounts", "host-flows", "preferences"],
  settings: [
    {
      key: "accent",
      type: "select",
      label: "主题色 / Accent color",
      default: "cobalt",
      options: [
        { value: "cobalt", label: "钴蓝 / Cobalt blue" },
        { value: "navy", label: "深海钢蓝 / Steel navy" },
        { value: "teal", label: "企业青碧 / Enterprise teal" },
      ],
    },
    {
      key: "inspector",
      type: "boolean",
      label: "右侧详情栏 / Inspector pane",
      default: true,
    },
    {
      key: "density",
      type: "select",
      label: "信息密度 / Density",
      default: "comfortable",
      options: [
        { value: "comfortable", label: "舒适 / Comfortable" },
        { value: "compact", label: "紧凑 / Compact" },
      ],
    },
  ],
};
