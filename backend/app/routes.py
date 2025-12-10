from flask import Blueprint, jsonify, request
from app import mongo
from app.models import Product

main = Blueprint('main', __name__)

@main.route('/')
def home():
    try:
        mongo.cx.admin.command('ping')
        return jsonify({"status": "online", "database": "connected"}), 200
    except Exception as e:
        return jsonify({"status": "online", "database": "disconnected", "error": str(e)}), 500

@main.route('/products', methods=['GET'])
def get_products():
    products = Product.get_all()
    # Convert ObjectId to string for JSON serialization
    for p in products:
        p['_id'] = str(p['_id'])
    return jsonify(products), 200

@main.route('/products', methods=['POST'])
def add_product():
    data = request.json
    if not data:
        return jsonify({"error": "No data provided"}), 400
    
    try:
        result = Product.create(data)
        return jsonify({"message": "Product created", "id": str(result.inserted_id)}), 201
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
