# Welcome Chat

A real-time chat web app built with **React** (frontend), **Node.js + Express** (backend), **MongoDB** (user directory) and **Tencent Cloud Chat** (messaging).

Author: Sifat Bin Anwar. License: MIT (as written in `server/package.json`).

## Contents

1. [Features](#features)
2. [How the app works](#how-the-app-works)
3. [Tech stack](#tech-stack)
4. [Project structure](#project-structure)
5. [Setup](#setup)
6. [Environment variables](#environment-variables)
7. [How to use the app](#how-to-use-the-app)
8. [Frontend details](#frontend-details)
9. [Backend details](#backend-details)
10. [API reference](#api-reference)
11. [Database](#database)
12. [Deployment](#deployment)
13. [Troubleshooting](#troubleshooting)
14. [Known limitations](#known-limitations)

## Features

- Log in with a User ID and an optional display name
- One-to-one and group conversation view, using the Tencent UIKit
- Search your loaded chats by name or conversation ID
- Find people by User ID or display name
- Send friend requests
- Contacts screen for friends, groups and requests
- Profile panel showing your name and User ID
- Logout
- Layout for both desktop and mobile

## How the app works

The app has four parts:

| Part                   | What it does                                              |
| ---------------------- | --------------------------------------------------------- |
| **Client** (React)     | The screens the user sees                                 |
| **Server** (Express)   | Creates accounts, generates the `UserSig`, searches users |
| **MongoDB**            | Stores the list of users who have logged in               |
| **Tencent Cloud Chat** | Sends and stores messages, friends and groups             |

```mermaid
flowchart LR
    B[Browser: React app] -->|login, search users| S[Express server]
    S -->|save and search users| M[(MongoDB)]
    S -->|check and import account| T[Tencent Cloud Chat]
    B <-->|messages, friends, groups| T
```

Messages do **not** pass through the Express server and are **not** saved in MongoDB. The browser talks to Tencent directly.

### What is a UserSig?

A `UserSig` is a signed, time-limited token that proves to Tencent that a user is allowed to connect. It is created with your Tencent **secret key**, so only the server can create it. The secret key must never be put in the client.

### Login flow

```mermaid
sequenceDiagram
    participant U as User
    participant C as Client
    participant S as Server
    participant T as Tencent
    participant D as MongoDB
    U->>C: Enter User ID and name
    C->>S: POST /api/users/login
    S->>T: Does this account exist?
    alt Account is new
        S->>T: Import the account
        S->>T: Check again
    end
    S->>S: Generate UserSig
    S->>D: Create or update the user
    S-->>C: userId, nickName, userSig
    C->>C: Save userId and name in localStorage
    C->>S: Open dashboard: call login again for a fresh UserSig
    S-->>C: userSig
    C->>T: Log in to Tencent Chat
```

1. The user types a User ID on the Login page.
2. The server validates it, then makes sure the account exists in Tencent.
3. The server generates a `UserSig` and creates or updates the user in MongoDB.
4. The browser saves `trtc_userId` and `trtc_nickName` in `localStorage`.
5. When the dashboard opens (or the page is refreshed), the client asks the server for a new `UserSig`.
6. The client logs in to Tencent with that `UserSig`, and the chat screen appears.

### Sending a message

The user picks a conversation, types in the message box and presses send. The Tencent UIKit sends the message to Tencent, and Tencent delivers it to the other person in real time.

### Adding a friend

1. Open **Contacts** and type at least 2 characters in **Find people**.
2. The client waits 300 ms after typing stops, then calls `GET /api/users/search`.
3. Press **Add**. The client asks Tencent to add that user, with the message "Hello! I would like to add you as a friend."

Whether the request needs approval depends on the friend settings in Tencent. Only people who have logged in to this app at least once appear in search.

## Tech stack

**Client:** React 19, React Router 7, Vite 8, Tailwind CSS 4, `@tencentcloud/chat-uikit-react`, `tuikit-atomicx-react`, `lucide-react`, `react-icons`, Oxlint.

**Server:** Node.js (ES modules), Express 5, Mongoose 9, Axios, `tls-sig-api-v2`, `cors`, `dotenv`, Nodemon (development).

## Project structure

```text
chat-app/
├── client/                      Frontend (React + Vite)
│   ├── public/                  Favicon and icons
│   ├── src/
│   │   ├── assets/              Images
│   │   ├── components/
│   │   │   ├── Login.jsx        Login page
│   │   │   ├── Dashboard.jsx    Protected page that loads the chat
│   │   │   ├── ChatWindow.jsx   Chats, contacts, profile, logout
│   │   │   └── UserSearch.jsx   Find people and add friends
│   │   ├── services/
│   │   │   └── userServices.js  Calls to the server
│   │   ├── App.jsx              Routes
│   │   ├── main.jsx             Entry point
│   │   └── index.css            Global styles
│   ├── index.html
│   ├── vite.config.js
│   ├── vercel.json              Page routing on Vercel
│   └── package.json
└── server/                      Backend (Express)
    ├── server.js                App setup, CORS, errors, startup
    └── src/
        ├── config/
        │   ├── db.js            MongoDB connection
        │   └── tencent.js       Tencent settings and UserSig
        ├── controllers/
        │   └── user.controller.js   Login and search logic
        ├── models/
        │   └── user.model.js    User schema
        ├── routes/
        │   └── user.route.js    API routes
        └── services/
            └── tencent.service.js   Tencent REST API calls
```

`client/dist/` contains built files. It is created by `yarn build`, so do not edit it by hand.

## Setup

### Requirements

- Node.js 20.19 or newer (or 22.12 or newer)
- Yarn (both folders have a `yarn.lock` file)
- A MongoDB database (local or MongoDB Atlas)
- A Tencent Cloud Chat application (you need its SDKAppID, secret key and admin account)

### 1. Start the server

```bash
cd server
yarn install
```

Create `server/.env` (see [Environment variables](#environment-variables)), then run:

```bash
yarn dev      # development, restarts on changes
yarn start    # production
```

The server runs on `http://localhost:8000` by default.

### 2. Start the client

Open a second terminal:

```bash
cd client
yarn install
```

Create `client/.env`, then run:

```bash
yarn dev
```

Open `http://localhost:5173`.

Other client commands:

```bash
yarn build      # build for production into dist/
yarn preview    # preview the production build
yarn lint       # check the code
```

To test chat, log in as two different users in two different browsers (or one normal and one private window).

## Environment variables

### `server/.env`

```env
PORT=8000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

MONGO_URI=mongodb://127.0.0.1:27017/chat-app

TRTC_APP_ID=your_sdk_app_id
TRTC_SECRET_KEY=your_secret_key
TRTC_REST_DOMAIN=adminapisgp.im.qcloud.com
TENCENT_ADMIN_ID=administrator
USER_SIG_EXPIRE_SECONDS=15552000
```

| Variable                  | Required | Meaning                                                                 | Default                 |
| ------------------------- | -------- | ----------------------------------------------------------------------- | ----------------------- |
| `PORT`                    | No       | Server port                                                             | `8000`                  |
| `NODE_ENV`                | No       | `development` shows detailed errors from the global error handler       | none                    |
| `CLIENT_URL`              | No       | Allowed frontend addresses, separated by commas, without a trailing `/` | `http://localhost:5173` |
| `MONGO_URI`               | Yes      | MongoDB connection string                                               | none                    |
| `TRTC_APP_ID`             | Yes      | Tencent SDKAppID                                                        | none                    |
| `TRTC_SECRET_KEY`         | Yes      | Tencent secret key                                                      | none                    |
| `TRTC_REST_DOMAIN`        | Yes      | Tencent REST API domain for your data center                            | none                    |
| `TENCENT_ADMIN_ID`        | No       | Tencent app admin account                                               | `administrator`         |
| `USER_SIG_EXPIRE_SECONDS` | No       | How long a UserSig is valid, in seconds                                 | `15552000` (180 days)   |

Choose `TRTC_REST_DOMAIN` by the data center of your Tencent application:

| Data center    | Domain                      |
| -------------- | --------------------------- |
| China          | `console.tim.qq.com`        |
| Singapore      | `adminapisgp.im.qcloud.com` |
| Seoul          | `adminapikr.im.qcloud.com`  |
| Tokyo          | `adminapijpn.im.qcloud.com` |
| Frankfurt      | `adminapiger.im.qcloud.com` |
| Silicon Valley | `adminapiusa.im.qcloud.com` |
| Jakarta        | `adminapiidn.im.qcloud.com` |

### `client/.env`

```env
VITE_API_URL=http://localhost:8000
VITE_TRTC_APP_ID=your_sdk_app_id
```

`VITE_TRTC_APP_ID` must be the same number as `TRTC_APP_ID` on the server.

Anything starting with `VITE_` is visible to everyone who opens the website, so never put a secret there. Restart or rebuild the client after changing these values.

**Never commit `.env` files to Git.**

## How to use the app

1. **Log in.** Enter a User ID (up to 32 characters: letters, numbers, `_` and `-`). The display name is optional.
2. **Chats.** Select a conversation to read and send messages. Use the search box to filter your chats.
3. **Contacts.** Find people, send friend requests, and open a friend, group or request to see its details.
4. **Profile.** Click your avatar.
5. **Logout.** Press **Logout**. This logs out of Tencent and clears the saved User ID and name.

## Frontend details

### Routes (`App.jsx`)

| Path      | Page             | Access                                         |
| --------- | ---------------- | ---------------------------------------------- |
| `/login`  | Login            | Anyone (redirects to `/` if already logged in) |
| `/`       | Dashboard        | Only if `trtc_userId` is saved                 |
| any other | Redirects to `/` |                                                |

Pages are lazy loaded, so the large chat code is downloaded only when it is needed.

### Components

- **`Login.jsx`**: the login form, loading state and error messages.
- **`Dashboard.jsx`**: checks the saved User ID and loads `ChatWindow`.
- **`ChatWindow.jsx`**:
  - `ChatWindow` gets a fresh UserSig.
  - `LoginHandler` logs in to Tencent.
  - `ChatApplication` holds the navigation, profile panel and logout.
  - `ChatView` shows the conversation list and the open chat.
  - `ContactView` shows the contact list, user search and contact details.
- **`UserSearch.jsx`**: waits while you type, ignores old results, hides your own account and sends friend requests.
- **`userServices.js`**: `loginAndGenerateUserSig()` and `searchUsers()`.

### Desktop and mobile

From 768 px width, the app shows a left sidebar with the list and detail side by side. On smaller screens it shows one panel at a time, with a bottom menu and a **Back** button.

## Backend details

- On startup the server connects to MongoDB first. If that fails, it stops.
- CORS allows only the addresses in `CLIENT_URL`. Requests with no `Origin` header (such as from `curl`) are also allowed.
- Request bodies are limited to 10 KB.
- Tencent settings are checked when first used (at login), not at startup.
- Tencent REST calls are signed with the admin account and time out after 15 seconds.
- The display name is sent to Tencent only when the account is first created. Changing it at a later login updates MongoDB, but not the name stored in Tencent.

## API reference

Base URL: `http://localhost:8000`

### `GET /`

Health check.

```json
{ "success": true, "message": "Chat server is running." }
```

### `POST /api/users/login`

Creates the account if needed and returns a UserSig.

Request:

```json
{ "userId": "sifat_123", "nickName": "Sifat" }
```

Success (`200`):

```json
{
  "success": true,
  "message": "Login successful.",
  "user": { "userId": "sifat_123", "nickName": "Sifat", "userSig": "..." }
}
```

| Status | Reason                                                                                                   |
| ------ | -------------------------------------------------------------------------------------------------------- |
| `400`  | User ID missing, longer than 32 characters or has invalid characters; or name longer than 100 characters |
| `500`  | Tencent or database problem. The `error` field has more detail                                           |

### `GET /api/users/search?q=sif`

Searches User ID and display name, ignoring upper and lower case. Returns at most 20 users, sorted by User ID. A query shorter than 2 characters returns an empty list. A query longer than 50 characters returns `400`.

```json
{
  "success": true,
  "count": 1,
  "users": [
    {
      "_id": "...",
      "userId": "sifat_123",
      "nickName": "Sifat",
      "createdAt": "..."
    }
  ]
}
```

Unknown routes return `404`.

## Database

Collection: `users`

| Field       | Type   | Notes                                    |
| ----------- | ------ | ---------------------------------------- |
| `userId`    | String | Required, unique                         |
| `nickName`  | String | Up to 100 characters                     |
| `userSig`   | String | Latest token, hidden from normal queries |
| `createdAt` | Date   | First login                              |
| `lastLogin` | Date   | Most recent login                        |

## Deployment

**Client (for example, Vercel)**

1. Set the root directory to `client`.
2. Set `VITE_API_URL` (your server address) and `VITE_TRTC_APP_ID`.
3. Build command `yarn build`, output folder `dist`.

`vercel.json` sends every path to `index.html`, so refreshing `/login` works.

**Server (any Node.js host)**

1. Set the root directory to `server`.
2. Add all server environment variables, with `NODE_ENV=production`.
3. Set `CLIENT_URL` to your frontend address, for example `https://your-app.vercel.app`.
4. Start command `yarn start`.

Read [Known limitations](#known-limitations) before making the app public.

## Troubleshooting

| Problem                                                        | What to check                                                                       |
| -------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| "VITE_API_URL is not configured."                              | Add it to `client/.env` and restart                                                 |
| "Invalid Tencent SDK App ID."                                  | `VITE_TRTC_APP_ID` (client) or `TRTC_APP_ID` (server)                               |
| "Unable to login to Tencent Chat."                             | Server terminal log ("Tencent login error"), secret key, REST domain, admin account |
| Browser shows a CORS error                                     | `CLIENT_URL` must match the frontend address exactly                                |
| "Database connection failed" or "Error connecting to database" | `MONGO_URI`, and the IP allow list in MongoDB Atlas                                 |
| "Chat Connection Failed"                                       | Both App IDs must match; press **Try Again**                                        |
| Cannot find a user                                             | They must log in once first; type at least 2 characters                             |

## Known limitations

- **There is no password or identity check.** Anyone who types a User ID can use that account. Add real authentication before using this app with real people.
- The API has no authentication or rate limiting, including user search.
- The login route does not reserve any User IDs.
- The "logged in" check in the browser only looks at `localStorage`.
- `bcrypt` is installed on the server but not used yet.
- The video call kit was removed from the app.
- There are no automated tests.
