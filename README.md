# 💗 Will You Go On A Date With Me?

A tiny, sweet dating-proposal website. It asks three questions one after another,
stores the answers in PostgreSQL through a Flask API, and is fully Dockerized.
Works on desktop and phone, and can be shared over the internet with ngrok.

## What it does

1. **Will you go on a date with me?** — `Yes` works, `No` runs away and never works.
2. **What do you like to eat on our date?** — `Pizza` works, `Mjadara` just wiggles.
3. **Where?** — `Lebanon` works, `Other countries (UK)` just wiggles.
4. A summary screen: **"Congrats, it's a date!"** with everything recapped.

Each completed flow is saved to the `date_responses` table in Postgres.

## Stack

- **Frontend:** vanilla HTML / CSS / JavaScript (no frameworks)
- **Backend:** Flask (serves the frontend + a small JSON API)
- **Database:** PostgreSQL 16
- **Orchestration:** Docker Compose

## Run it

```bash
docker compose up --build
docker compose up -d
```

Then open: **http://localhost:5000**

To stop:

```bash
docker compose down          # keep the data
docker compose down -v       # wipe the database too
```

## See the saved answers

```
http://localhost:5000/api/responses
```

## Share it over the internet with ngrok

## Starting using ngrok 

/c/ngrok/ngrok.exe http 5000

## Kill any running ngrok on Windows

taskkill //F //IM ngrok.exe

## Adding auth token for ngrok 

 /c/ngrok/ngrok.exe config add-authtoken 3B3sZPbxeCSKhNb23UhaiNymRJu_82RyXiQjCQ7LJkj43VvoM
   ```
3. ngrok prints a public `https://....ngrok-free.app` URL — send that link to
   the special someone. It works on their phone or laptop, anywhere.

## Project layout

```
dating-site/
├── docker-compose.yml
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   └── app.py
└── frontend/
    ├── index.html
    ├── style.css
    └── script.js
```

Good luck. You've got this. 💌
