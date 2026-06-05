import os
import time

import psycopg2
from flask import Flask, jsonify, request, send_from_directory

app = Flask(__name__, static_folder="/app/frontend", static_url_path="")

DB_CONFIG = {
    "host": os.environ.get("DB_HOST", "db"),
    "port": os.environ.get("DB_PORT", "5432"),
    "dbname": os.environ.get("DB_NAME", "datedb"),
    "user": os.environ.get("DB_USER", "dateuser"),
    "password": os.environ.get("DB_PASSWORD", "datepass"),
}


def get_connection():
    return psycopg2.connect(**DB_CONFIG)


def init_db(retries=10, delay=3):
    """Create the responses table. Retry while Postgres spins up."""
    for attempt in range(retries):
        try:
            conn = get_connection()
            cur = conn.cursor()
            cur.execute(
                """
                CREATE TABLE IF NOT EXISTS date_responses (
                    id SERIAL PRIMARY KEY,
                    will_date TEXT,
                    food TEXT,
                    place TEXT,
                    created_at TIMESTAMP DEFAULT NOW()
                );
                """
            )
            conn.commit()
            cur.close()
            conn.close()
            print("Database initialised.", flush=True)
            return
        except Exception as exc:  # noqa: BLE001
            print(f"DB not ready ({attempt + 1}/{retries}): {exc}", flush=True)
            time.sleep(delay)
    print("Could not initialise the database. Continuing anyway.", flush=True)


@app.route("/")
def index():
    return send_from_directory(app.static_folder, "index.html")


@app.route("/api/save", methods=["POST"])
def save():
    data = request.get_json(silent=True) or {}
    will_date = data.get("will_date", "Yes")
    food = data.get("food", "Pizza")
    place = data.get("place", "Lebanon")

    try:
        conn = get_connection()
        cur = conn.cursor()
        cur.execute(
            "INSERT INTO date_responses (will_date, food, place) "
            "VALUES (%s, %s, %s) RETURNING id;",
            (will_date, food, place),
        )
        new_id = cur.fetchone()[0]
        conn.commit()
        cur.close()
        conn.close()
        return jsonify({"ok": True, "id": new_id})
    except Exception as exc:  # noqa: BLE001
        print(f"Save failed: {exc}", flush=True)
        # Don't ruin the moment if the DB hiccups — still celebrate.
        return jsonify({"ok": False, "error": str(exc)}), 200


@app.route("/api/responses", methods=["GET"])
def responses():
    """Handy little endpoint to see everything that's been submitted."""
    try:
        conn = get_connection()
        cur = conn.cursor()
        cur.execute(
            "SELECT id, will_date, food, place, created_at "
            "FROM date_responses ORDER BY created_at DESC;"
        )
        rows = cur.fetchall()
        cur.close()
        conn.close()
        return jsonify(
            [
                {
                    "id": r[0],
                    "will_date": r[1],
                    "food": r[2],
                    "place": r[3],
                    "created_at": r[4].isoformat() if r[4] else None,
                }
                for r in rows
            ]
        )
    except Exception as exc:  # noqa: BLE001
        return jsonify({"error": str(exc)}), 500


if __name__ == "__main__":
    init_db()
    app.run(host="0.0.0.0", port=5000)
