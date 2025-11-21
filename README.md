# Node Express API Project (Node 18)

## What's included
- Express + Helmet + CORS
- Sequelize (Postgres) with models for users, roles, zoom_meetings, video_links
- JWT authentication (secret from .env)
- bcryptjs for password hashing
- Nodemailer with EJS email templates
- Project structure with routers, controllers, services, models and views (EJS)

## How to use
1. Copy `.env.example` to `.env` and fill values.
2. Run `npm install`
3. Start with `npm run dev` (requires nodemon) or `npm start`
4. Database sync is configured to `alter: true` for development; change as needed.

