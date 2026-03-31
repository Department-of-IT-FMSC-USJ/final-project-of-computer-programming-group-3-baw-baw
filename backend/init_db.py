from __future__ import annotations

import os
from pathlib import Path

import pymysql


def load_dotenv(dotenv_path: Path) -> dict[str, str]:
    data: dict[str, str] = {}
    if not dotenv_path.exists():
        return data

    for raw_line in dotenv_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        data[key.strip()] = value.strip().strip('"').strip("'")
    return data


def get_setting(key: str, fallback: str, dotenv_values: dict[str, str]) -> str:
    return os.getenv(key) or dotenv_values.get(key) or fallback


def main() -> None:
    root = Path(__file__).resolve().parent
    dotenv_values = load_dotenv(root / ".env")

    host = get_setting("MYSQL_HOST", "127.0.0.1", dotenv_values)
    port = int(get_setting("MYSQL_PORT", "3306", dotenv_values))
    user = get_setting("MYSQL_USER", "root", dotenv_values)
    password = get_setting("MYSQL_PASSWORD", "", dotenv_values)
    database = get_setting("MYSQL_DB", "bawbaw", dotenv_values)

    if host == "sqlite":
        print("Using SQLite. Skipping MySQL database creation.")
        return

    connection = pymysql.connect(
        host=host,
        port=port,
        user=user,
        password=password,
        autocommit=True,
        charset="utf8mb4",
    )

    try:
        with connection.cursor() as cursor:
            cursor.execute(
                f"CREATE DATABASE IF NOT EXISTS `{database}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
            )
        print(f"Database ready: {database}")
    finally:
        connection.close()


if __name__ == "__main__":
    main()
