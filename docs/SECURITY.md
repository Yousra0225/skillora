# Security baseline
Threat-model assets, actors, trust boundaries and abuse cases. Use OWASP guidance proportionate to the MVP. Never sacrifice access control to speed.
## Secrets and access
Keep secrets server-side in environment variables; never NEXT_PUBLIC_ for private keys. Ignore local env files, provide names-only .env.example, avoid secrets in logs/prompts/screenshots. Rotate exposed credentials. Use least privilege and separate demo/production environments when practical.
Use trusted auth if required; verify sessions and resource ownership on every protected server operation. Deny by default; do not trust client roles or IDs. Test cross-user access. Secure cookies and CSRF protections as applicable. If public demo, use fictional data and restrict destructive actions.
## Inputs and integrations
Validate server inputs with schemas, length and size limits. Use parameterized queries; avoid unsafe HTML, shell execution and arbitrary URL fetching. For uploads validate type/size and access; for external URLs prevent SSRF. Apply appropriate rate limits, timeouts, safe error responses and security headers. Verify webhook signatures and replay protections when relevant. Avoid permissive CORS.
## AI
Treat user content, retrieved documents and model output as untrusted. Separate instructions from data; validate structured output; restrict tool permissions and require confirmation for consequential actions. Never send secrets or unnecessary personal data. Bound tokens, costs and retries; handle quota failures. Prompt injection cannot be eliminated by a prompt alone.
## Release
Check dependency advisories without blind force upgrades; scan staged changes for secrets. Test invalid inputs, unauthenticated and cross-user requests, and abuse limits. Document residual risks; do not claim a full audit. References: https://cheatsheetseries.owasp.org/ ; https://owasp.org/www-project-top-ten/
