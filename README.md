# 终端复制粘贴快捷键 / Terminal clipboard shortcuts

为 Windows 上的 DeepSeek Harness 右侧内置终端补上常用快捷键。安装时在「插件」页面选择「添加插件」，输入本目录的绝对路径，安装后启用。

| 在终端中 | 行为 |
| --- | --- |
| 选中终端文本后按 `Ctrl+C` | 复制选中文本，不中断运行中的命令 |
| 未选中终端文本时按 `Ctrl+C` | 仍按原有终端行为处理（通常是中断） |
| 点击终端后按 `Ctrl+V` | 粘贴系统剪贴板里的文本，不额外发送回车 |

仅在内置终端输入区域获得焦点时处理。粘贴前请检查剪贴板内容：多行或末尾换行可能被 shell 直接执行。若在 DSH 的快捷键设置中已把 `Ctrl+C` 或 `Ctrl+V` 分配给其他命令，请先取消冲突的绑定。

针对 DSH `0.2.2-rc.5` 的侧栏终端编写。插件不修改 DSH 或 shell 文件，不创建工具、不注册全局应用快捷键，也不会记录剪贴板内容。禁用插件后恢复原来的按键行为。

The Windows sidebar terminal uses `Ctrl+C` to copy a selection (or interrupt when nothing is selected) and `Ctrl+V` to paste through the terminal's built-in paste handling. Other inputs are unaffected. Install this directory from the plugin manager. If DSH has a conflicting custom binding, clear that binding first.

The SVG icon is original artwork for this plugin.
