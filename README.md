# Project 4: Personal Dashboard

Quang Vo

- **Platform:** AWS Elastic Beanstalk (Node.js 26 on Amazon Linux 2023, single instance, free tier)
- **Live URL:** http://Project4-env.eba-vphqn3sz.us-east-2.elasticbeanstalk.com

## Overview

A personal dashboard built with HTML, CSS and JavaScript, served by an Express.js back end.

## Features

- Profile card with form validation and favorite color
- Random user and user list from JSONPlaceholder, with favorites
- Clock with greeting and 12/24-hour switch
- Bookmarks saved through the Express API, with sorting
- To-do list with filters, and an activity log
- Server message read from an environment variable
- Loading messages, error messages, hover effects
- One-column layout on screens 900px and narrower

## API

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/items` | List bookmarks |
| POST | `/api/items` | Add a bookmark (`name`, `url`) |
| DELETE | `/api/items/:id` | Delete a bookmark |
| GET | `/api/message` | Return the `GREETING` value |

`server.js` uses `express.json()` and a middleware that logs the time, method and URL of each request.

## Run locally

```
npm install
npm start
```

Open http://localhost:3000.

## Environment variables

| Name | Used for | Default |
| --- | --- | --- |
| `PORT` | Server port (set by AWS) | `3000` |
| `GREETING` | Message shown on the clock card | `Hello from your deployed app!` |

To set `GREETING` in AWS: **Configuration > Updates, monitoring, and logging > Edit > Environment properties**, then add `GREETING` with the value `Hello from AWS Elastic Beanstalk!`. This replaces `eb setenv`.

## Deployment (AWS Elastic Beanstalk console)

1. Zip the app files without `node_modules`. AWS runs `npm install`.
2. Choose **Create application > Web server environment > Node.js platform > Upload your code > Single instance preset > Submit**.
3. Wait for Health to show **Ok**, then open the environment URL.
4. For later changes, use **Upload and deploy** with a new zip.

## Special notes

- Bookmarks are stored in server memory. They reset when the server restarts and are shared by all visitors.
- The server sends only `index.html`, `app.js`, `styles.css` and `images`, so server files stay private.

## Screenshots

### Live application
![Live application](screenshots/live-app.png)

### Deployment
![Deployment in the AWS console](screenshots/deployment.png)

## Issues and fixes

I used AI help to debug these issues, and to write the `/api/items` routes, the bookmark integration and the mobile layout.

- **`eb` command not recognized:** added the EB CLI's Scripts folder to PATH and reopened PowerShell.
- **EB CLI invalid token:** my AWS account could not create access keys, so I used the console instead.
- **502 error / Degraded health:** the start script ran `app.js`, which is browser code using `localStorage`. I added `server.js` and pointed the start script to it.
- **Two servers on port 3000:** adding the Express example under my existing server declared `greeting` twice. I rewrote `server.js` to use only Express with `process.env.PORT`.
