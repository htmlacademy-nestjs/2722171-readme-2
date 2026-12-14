# Module 8: final verification

The mandatory specification is implemented end to end: registration and JWT,
five publication kinds, drafts, CRUD, images, comments, likes, pagination,
sorting, reposts, tags, title search, user profiles, password changes,
subscriptions and email digests.

Final verification on Node.js 26.13.0:

```bash
npm ci
npm run db:generate:blog
npm run check
```

All 18 Nx lint, test and build tasks pass. A local integration run through the
public Gateway additionally verifies JWT/ownership rules, subscriptions,
profile aggregation, search, comments, likes, password changes, both file-size
policies, RabbitMQ delivery and Mailpit email output.
