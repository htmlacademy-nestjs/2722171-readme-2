# Module 5: validation and JWT

All REST services use global transforming validation pipes and DTO constraints.
Post queries support pagination, type/tag filters, sorting by date, likes or
comments, and a title search capped at 20 results.

Authentication uses short-lived access tokens and rotating refresh tokens.
Passwords are hashed with bcrypt; guards protect mutations and ownership is
checked for publications and comments. OpenAPI documents describe the current
contracts.
