# راهنمای agent برای ArteGroups

## Git / PR / Deploy

- همهٔ کار معنادار از **Pull Request** می‌رود؛ push مستقیم به `main` نکن مگر مالک صریحاً بگوید.
- **Deploy production را agent انجام ندهد.** مالک بعد از merge از GitHub Actions (`deploy` → Run workflow روی `main`) یا دستی روی سرور deploy می‌کند.
- بدون دستور صریح مالک: نه SSH/SCP به production، نه `docker compose` روی سرور، نه trigger کردن workflow deploy، نه تغییر Caddy/DNS.
- خروجی مورد انتظار: branch + commit + لینک PR + خلاصهٔ تست محلی / وضعیت CI.

جزئیات: `.cursor/rules/pr-git-deploy.mdc` و `deploy/README.md`.
