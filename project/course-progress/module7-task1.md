# Module 7: API Gateway

The API Gateway is the public entry point on port 3000. It verifies access
tokens, derives author identifiers from JWT payloads, enforces ownership and
proxies requests to the four domain services.

Aggregated responses include author details and user post counts. The gateway
also forwards validated multipart uploads and exposes the user-triggered digest
endpoint. Downstream errors retain their HTTP status and unavailable services
produce a controlled 503 response.
