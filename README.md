# AI Roundtable · 多 AI 会议室 V0.3.1

面向多个 AI 的协作讨论工具。主持人发起议题，成员独立分析，再共享发言并开展交叉辩论。

## 启动
- 手动模式：直接打开 AI_Roundtable_v02.html。
- API 模式：安装 Python 3，双击启动会议室.bat，或执行 python roundtable_server.py，访问 http://127.0.0.1:8765。

## API 配置
在同一 CMD 中设置 CHATGPT_URL（完整 OpenAI-compatible chat completions URL）、CHATGPT_MODEL、CHATGPT_KEY，再运行后端。其他成员前缀为 CLAUDE、GEMINI、DOTS、MUSE。仅支持实际存在的兼容接口，不包含 Dots/Muse 专用接口，不自动继承网页会员资格。API 可能收费。会议资料会发送给所配置的供应商。

## 当前功能
动态圆桌、议题管理、手动记录真实发言、生成同步包、多轮讨论、浏览器本地保存、JSON 备份恢复、Markdown 导出、兼容 API 并行请求。同步包不等于自动向网页发送消息。

公开版使用通用空白会议，不包含个人持仓和历史会议。请勿提交 API 密钥或私密资料。

## 验证状态
第三方 API、完整浏览器交互尚未联调；网页自动化、实时交流和自动分歧总结尚未实现。参见 ROADMAP.md。

## V0.3.1 普通 Chrome 扩展（实验）
Google 拒绝了旧版 Chrome for Testing 登录。新方案使用平时的普通 Chrome，不修改安全验证，不读取 Cookie。
1. 下载并解压最新版仓库。
2. 在普通 Chrome 打开 chrome://extensions，开启开发者模式，点击加载已解压的扩展程序，选择项目中的 extension 文件夹。
3. 双击 启动会议室.bat，然后在普通 Chrome 打开 http://127.0.0.1:8765/。
4. 在会议室点击同步至 Chrome 扩展。在已正常登录的 AI 网页点击扩展图标，填入提示词，检查后手动发送。
5. 选中 AI 回复文字，打开扩展，点击读取当前选中的回复文字，确认收录回复。回会议室点击收取扩展回复，审核后收录。
无需 Playwright 安装、无需 API Key。不自动发送，不绕过平台限制。旧浏览器桥接代码保留作历史实验，不推荐运行其初始化脚本。扩展和真实网页适配仍待本地联调。扩展在本机保存同步包和回复，勿用于敏感资料；删除扩展可清除其本地存储。
