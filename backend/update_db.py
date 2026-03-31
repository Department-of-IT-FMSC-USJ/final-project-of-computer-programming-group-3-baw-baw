import os
import sys
from pathlib import Path

# Add the backend root to the Python path
sys.path.insert(0, str(Path(__file__).resolve().parent))

from sqlalchemy import text
from app.core.database import SessionLocal, engine
from app.core.security import get_password_hash
from app.models.user import User

def main():
    print("Updating database schema...")
    with engine.connect() as conn:
        try:
            conn.execute(text("ALTER TABLE users ADD COLUMN is_admin TINYINT(1) NOT NULL DEFAULT 0;"))
            conn.commit()
            print("Added is_admin column to users table.")
        except Exception as e:
            print(f"Column might already exist or another error occurred: {e}")

    print("Creating default admin user...")
    db = SessionLocal()
    try:
        admin_email = "admin@bawbaw.com"
        existing_admin = db.query(User).filter(User.email == admin_email).first()
        if not existing_admin:
            admin_user = User(
                name="System Admin",
                email=admin_email,
                hashed_password=get_password_hash("admin123"),
                is_admin=True,
                is_active=True,
            )
            db.add(admin_user)
            db.commit()
            print(f"Created default admin user: {admin_email} / admin123")
        else:
            if not existing_admin.is_admin:
                existing_admin.is_admin = True
                db.commit()
                print(f"Updated existing {admin_email} to have is_admin=True.")
            else:
                print(f"Admin user {admin_email} already exists and is an admin.")
    finally:
        db.close()
    print("Update complete.")

if __name__ == "__main__":
    main()
