# Express.js-mini-project
Express.js REST API System with Authentication

## Postman

Import [`postman/Express.js-mini-project.postman_collection.json`](./postman/Express.js-mini-project.postman_collection.json) into Postman. The collection defaults `baseUrl` to `http://localhost:3000`; update it in the collection variables if the server uses another address.

Register or log in first. Postman stores the login token cookie and sends it with subsequent requests. User and employer requests require a logged-in account of the matching role, and the `userId` or `employerId` variable must match that account.
