# Personal Portfolio (MERN)

A full-stack personal portfolio with an animated 3D-style globe, a working contact form, and a private admin panel to manage projects and messages.

**Live demo:** _add link after deployment_

![Portfolio preview](./screenshot.png)

## Features

- Animated particle globe with neon styling, drawn on HTML canvas
- Responsive layout with scroll animations
- Projects loaded from MongoDB, with a detail view for each project
- Contact form that saves messages to the database
- Admin panel (JWT login) to add, edit and delete projects and read messages
- Recruiter mode: a plain, quick-read version of the portfolio
- Basic security: rate limiting, input validation, Helmet headers

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React, Vite, CSS |
| Backend | Node.js, Express |
| Database | MongoDB (Mongoose) |
| Auth | JSON Web Tokens |

## Project structure

```
client/   React app (UI, globe, contact form, admin panel)
server/   Express API, MongoDB models, authentication
```

## Run locally

Requirements: Node.js 22+ and a MongoDB database (local or Atlas).

```bash
npm run setup
cp server/.env.example server/.env   # then fill in the values
npm run server                       # terminal 1
npm run client                       # terminal 2
```

Open `http://localhost:5173`. The admin panel is at `/admin`.

## Environment variables

Set these in `server/.env` (never commit this file):

- `MONGO_URI`: MongoDB connection string
- `ADMIN_PASSWORD`: admin login password (8+ characters)
- `JWT_SECRET`: long random string (32+ characters)
- `SMTP_USER`, `SMTP_PASS`, `MAIL_TO`: optional, for email notifications

## About this project

I built this portfolio while learning the MERN stack, using Claude (an AI assistant) to help generate and explain parts of the code. I chose the design and features, set up the environment, customized the content, and am continuing to study and improve each part as I learn.

## Author

**Aditya**: Software / Frontend Developer
[GitHub](https://github.com/adidaksh) · [LinkedIn](https://linkedin.com/) · adityadaksh31@gmail.com
