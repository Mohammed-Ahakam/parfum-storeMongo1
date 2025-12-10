import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    MONGO_URI = os.getenv("MONGO_URI")
    SECRET_KEY = os.getenv("SECRET_KEY")

    if not MONGO_URI:
        print("WARNING: MONGO_URI is not set in .env file.")
    if not SECRET_KEY:
        print("WARNING: SECRET_KEY is not set in .env file.")
