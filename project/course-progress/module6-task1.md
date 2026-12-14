# Module 6: RabbitMQ notifications

Users and blog publish `user.registered` and `post.published` events through
RabbitMQ. The notify service consumes them with manual acknowledgements and
stores subscribers and publication checkpoints in its own MongoDB.

The only synchronous notification endpoint starts an email digest containing
publications since each subscriber's previous delivery. SMTP uses a bounded
connection pool; Mailpit provides a local fake mail server. Docker Compose also
starts RabbitMQ Management and the notify database.
