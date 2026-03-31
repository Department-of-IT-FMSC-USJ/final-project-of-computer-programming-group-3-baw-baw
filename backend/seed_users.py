import sys
from pathlib import Path

# Add the current directory to sys.path so we can import 'app'
# This allows running the script from within the 'backend' directory.
sys.path.append(str(Path(__file__).resolve().parent))

from sqlalchemy.orm import Session
from app.core.database import SessionLocal, Base, engine
from app.models import adoption_request, dog, dog_image, lost_found_alert, user  # noqa: F401
from app.models.user import User
from app.core.security import get_password_hash

def seed_users():
    # Ensure tables are created (especially for SQLite)
    Base.metadata.create_all(bind=engine)
    
    db: Session = SessionLocal()
    try:
        # Define users to create
        users_to_create = [
            {
                "name": "Admin User",
                "email": "admin@bawbaw.com",
                "password": "admin123",
                "is_admin": True,
                "district": "Colombo",
                "phone": "0771234567"
            },
            {
                "name": "Regular User",
                "email": "user@bawbaw.com",
                "password": "user123",
                "is_admin": False,
                "district": "Kandy",
                "phone": "0777654321"
            }
        ]

        for user_data in users_to_create:
            # Check if user already exists
            existing_user = db.query(User).filter(User.email == user_data["email"]).first()
            if existing_user:
                print(f"User {user_data['email']} already exists. Updating...")
                existing_user.name = user_data["name"]
                existing_user.hashed_password = get_password_hash(user_data["password"])
                existing_user.is_admin = user_data["is_admin"]
                existing_user.district = user_data.get("district")
                existing_user.phone = user_data.get("phone")
            else:
                print(f"Creating user {user_data['email']}...")
                new_user = User(
                    name=user_data["name"],
                    email=user_data["email"],
                    hashed_password=get_password_hash(user_data["password"]),
                    is_admin=user_data["is_admin"],
                    district=user_data.get("district"),
                    phone=user_data.get("phone")
                )
                db.add(new_user)
        
        db.commit()
        print("Success: Users seeded successfully.")
    except Exception as e:
        print(f"Error seeding users: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_users()
