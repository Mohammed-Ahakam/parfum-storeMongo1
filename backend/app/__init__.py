from flask import Flask
from flask_pymongo import PyMongo
from flask_cors import CORS
from config import Config

# Initialize extensions globally, but don't bind to app yet
mongo = PyMongo()

def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Initialize extensions with app
    CORS(app)
    mongo.init_app(app)

    # Register Blueprints
    from app.routes import main
    app.register_blueprint(main)

    return app
