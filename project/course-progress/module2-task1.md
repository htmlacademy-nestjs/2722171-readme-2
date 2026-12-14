# Module 2: REST services

Implemented REST APIs for users, publications, comments, likes and files.
Shared contracts live in `libs/shared-types`; controllers delegate work to
services and repositories. Every HTTP application exposes an OpenAPI document
at `/api/spec` and has unit tests for its domain behaviour.

Verification:

```bash
npm run check
```
