## 2024-05-24 - [CSRF Vulnerability in GitHub App Setup]
**Vulnerability:** Missing state validation in GitHub App setup callback (`/api/github/setup`).
**Learning:** The callback route accepted the installation ID without validating the origin of the request, leading to potential CSRF where an attacker could link their GitHub app to a victim's account.
**Prevention:** Always implement the `state` parameter flow in OAuth/App installation callbacks. Generate a state in an initiation route, store it in an HttpOnly cookie, pass it to the provider, and validate it upon return.
