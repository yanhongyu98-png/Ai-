# V0.4 hybrid architecture
Priority: shared local meeting snapshots and official Gemini CLI; Codex CLI after quota recovery. Browser extension is optional, user-click only, and must never bypass login or send automatically. Dots/Muse file access is unverified.
Each meeting has a topic, rules, context, round and append-only reviewed posts. A snapshot is exported locally; external agents read it and return their own response. Never modify other agents' posts. Keep investment data outside the public repository.
CLI requests require user approval, use plan mode, run in an isolated temporary working directory, and return a candidate reply for review. Plan mode is not a security sandbox; avoid sensitive prompts and untrusted CLI configurations. Provider quotas and policies still apply.
Extension: only explicit user interaction; no remote scripts, credentials or chat-history scraping. The user may manually paste a chosen response. Local storage is not encrypted. AI providers receive submitted prompts.
Acceptance: actual replies only, no automatic retries on ambiguous failures, individual adapter failures do not block manual work. Test locally before marking an adapter complete.
