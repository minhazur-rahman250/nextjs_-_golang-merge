# Learning platform API

The API of a learning platform: courses, teaching tools, users and administration. A separate [Go service](https://github.com/minhazur-rahman250/notification-service) handles notifications, certificates, search and statistics.

Built with NestJS, TypeScript, TypeORM and PostgreSQL.

| Module | Covers |
|---|---|
| `auth`, `user` | Accounts and sign-in with JWT |
| `teaching` | Creating and managing courses |
| `learning` | Taking courses |
| `admin` | Administration |
| `notification`, `search` | Calls to the Go service |

## Run it

You need Node.js and PostgreSQL. Copy `.env.example` to `.env`, change the values, then:

```bash
npm install
npm run start:dev
```

`npm test` runs the unit tests.
