# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in GeekNode, please email **rakshakaranth.s@gmail.com** with:

- A clear description of the vulnerability
- Steps to reproduce (if applicable)
- Potential impact
- Your contact info (optional)

Please do **not** open a public GitHub issue for security vulnerabilities. This allows us to address the issue before it becomes public knowledge.

## Security considerations

### For users of the live demo

- The demo at https://geek-node-geeknode.vercel.app is password-gated
- Never share the password publicly or in GitHub issues
- All API calls are authenticated and rate-limited
- Spending limits are enforced at the Anthropic API level

### For contributors

- **Never commit credentials** (API keys, passwords, tokens) to any branch
- `.env`, `.env.local`, and `.env.*.local` files are gitignored — always use them for secrets
- All Anthropic SDK usage must be server-side only (in `/api/**` Edge Functions)
- Run the security checks before opening a PR:
  ```bash
  # Verify no credentials in dist/ output
  pnpm build && grep -rE "sk-ant-[a-zA-Z0-9_-]+" apps/geeknode/dist/ && echo "⚠️  Credential found!" || echo "✓ Clear"
  ```

### Infrastructure

- Production environment variables are stored in Vercel project settings
- Database and API keys rotate via standard Vercel deployment workflow
- All API endpoints require authentication (except `/api/health`)
- Rate limiting is enforced on expensive endpoints

## Dependencies

This project uses `dependabot` for automated dependency scanning. Security updates are prioritized and applied promptly.

---

**Last updated:** 2026-11-29
