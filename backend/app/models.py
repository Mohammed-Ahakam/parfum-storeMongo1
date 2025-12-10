from app import mongo
from bson import ObjectId

class Product:
    @staticmethod
    def get_all():
        return list(mongo.db.products.find())

    @staticmethod
    def create(data):
        if not data.get('name') or not data.get('price'):
            raise ValueError("Name and price are required")
        return mongo.db.products.insert_one(data)

    @staticmethod
    def get_by_id(product_id):
        return mongo.db.products.find_one({"_id": ObjectId(product_id)})
