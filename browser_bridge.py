"""Opt-in browser bridge; uses a dedicated browser profile and existing sign-in.
No API key, no credential extraction, no automatic retries after sending.
"""
import asyncio
from pathlib import Path
from playwright.async_api import async_playwright

PROVIDERS = {
    "ChatGPT": ("https://chatgpt.com/", '#prompt-textarea', '[data-testid="send-button"]', '[data-message-author-role="assistant"]', '[data-testid="stop-button"]'),
    "Claude": ("https://claude.ai/new", 'div[contenteditable="true"]', 'button[aria-label="Send message"]', '[data-is-streaming]', 'button[aria-label="Stop response"]'),
    "Gemini": ("https://gemini.google.com/app", 'rich-textarea [contenteditable="true"]', 'button[aria-label="Send message"]', 'model-response', 'button[aria-label="Stop response"]'),
}

async def run_round(prompts, profile=None, timeout=240, prepare_only=False):
    profile = profile or str(Path.home() / ".ai-roundtable-browser")
    async with async_playwright() as pw:
        ctx = await pw.chromium.launch_persistent_context(profile, headless=False)
        async def one(name, prompt):
            if name not in PROVIDERS:
                return {"status": "unsupported", "error": "No verified adapter"}
            url, editor, send, answer, stop = PROVIDERS[name]
            page = await ctx.new_page()
            sent = False
            try:
                await page.goto(url, wait_until="domcontentloaded", timeout=30000)
                box = page.locator(editor)
                await box.first.wait_for(state="visible", timeout=30000)
                if await box.count() != 1:
                    raise RuntimeError("Ambiguous message editor")
                await box.fill(prompt)
                if prepare_only:
                    return {"status": "prepared"}
                before = await page.locator(answer).count()
                button = page.locator(send)
                if await button.count() != 1:
                    raise RuntimeError("Send button unavailable or ambiguous")
                # A failed click can be ambiguous; never retry automatically.
                sent = True
                await button.click(timeout=10000)
                deadline = asyncio.get_running_loop().time() + timeout
                last, stable = "", 0
                while asyncio.get_running_loop().time() < deadline:
                    replies = page.locator(answer)
                    if await replies.count() > before:
                        current = (await replies.last.inner_text(timeout=5000)).strip()
                        generating = await page.locator(stop).first.is_visible()
                        stable = stable + 1 if current and current == last and not generating else 0
                        last = current
                        if stable >= 5:
                            return {"status": "candidate", "text": current}
                    await asyncio.sleep(2)
                return {"status": "timeout", "error": "Reply not confirmed; inspect browser before retrying"}
            except Exception as exc:
                return {"status": "uncertain" if sent else "failed", "error": type(exc).__name__ + ": " + str(exc)[:250]}
        try:
            results = await asyncio.gather(*(one(n,p) for n,p in prompts.items()))
            return dict(zip(prompts,results))
        finally:
            if prepare_only:
                await asyncio.to_thread(input, "Inspect prepared tabs, then press Enter to close browser: ")
            await ctx.close()

async def login():
    async with async_playwright() as pw:
        ctx = await pw.chromium.launch_persistent_context(str(Path.home() / ".ai-roundtable-browser"), headless=False)
        for url,*_ in PROVIDERS.values():
            page = await ctx.new_page()
            await page.goto(url, wait_until="domcontentloaded")
        await asyncio.to_thread(input, "Sign in manually, then press Enter: ")
        await ctx.close()

if __name__ == "__main__":
    asyncio.run(login())
