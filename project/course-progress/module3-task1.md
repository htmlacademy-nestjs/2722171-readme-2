# Module 3: MongoDB

The users service stores accounts and subscriptions in MongoDB through
Mongoose repositories. Configuration is validated with Joi and loaded from
environment variables. `apps/users/docker-compose.dev.yml` starts MongoDB and
Mongo Express with a healthcheck and a persistent volume.

The public user representation never exposes the bcrypt password hash.
