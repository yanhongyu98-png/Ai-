# AI Roundtable · 多 AI 会议室 V0.2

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
