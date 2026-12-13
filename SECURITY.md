# Security policy

This public demo has no server endpoints, secrets, email collection or telemetry. Report suspected vulnerabilities privately to the maintainer through their GitHub profile; do not post credentials or personal data in public issues.

Before release, run `npm audit`, `npm run build`, and `node --test`; review findings and manually test the exam flow. Never commit production data or credentials. Client-side answers are visible and scores are not tamper-resistant. The separate production application is outside this demo's security scope.
