# Security and responsible reporting

Use a private channel to report an issue to the repository owner. If private vulnerability reporting is enabled, use **Security → Report a vulnerability**. Otherwise use the maintainer's private contact route. Avoid posting sensitive details in a public issue.

Include the affected version, browser and device, a minimal example using invented data, what you expected and what happened. Never include login credentials, personal backups, real interview recordings, private résumés, session tokens or proprietary PDK files.

## Maintainer checklist

- Keep credentials, service-account keys and owner-specific rules out of the repository. The Pages workflow accepts only five browser-visible Firebase settings.
- Use verified Google sign-in and restrictive Realtime Database rules. Run the emulator suites when changing authentication, rooms, sync or rules. Keep production data out of testing.
- Use a trusted hosting origin. Different GitHub Pages projects under the same hostname share a browser origin. V101 separates local storage names and cache paths for convenience. Use a dedicated hostname for student data if other projects share that origin.
- Protect the default branch and review workflow changes. Limit write access to maintainers. Publish from the default branch only.
- Review [privacy disclosures](dist/privacy.html) and supply a working contact channel for your deployment before inviting users.
- Treat downloaded backups as private, unencrypted files. Keep them out of version control. If credentials are exposed, revoke or rotate them with the issuer and review access logs.
- Review service quotas, unexpected traffic and storage use in your own console. Local emulator results do not establish a production capacity.
