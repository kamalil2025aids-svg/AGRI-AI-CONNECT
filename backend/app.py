from flask import Flask, jsonify
from flask_jwt_extended import JWTManager
from flask_cors import CORS
import os
from models.schema import db
app = Flask(__name__)
CORS(app)
app.config['JWT_SECRET_KEY'] = os.environ.get('JWT_SECRET_KEY', 'dev-secret-key')
app.config['SQLALCHEMY_DATABASE_URI'] = os.environ.get('DATABASE_URL', 'sqlite:///agriai.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
jwt = JWTManager(app)
db.init_app(app)
with app.app_context():
    db.create_all()
from routes.chat import chat_bp
from routes.crop_scanner import crop_bp, crop_quality_bp
from routes.festivals import festivals_bp
from routes.advanced_ai import advanced_ai_bp
from routes.custom_products import custom_products_bp
from routes.inventory import inventory_bp
app.register_blueprint(chat_bp, url_prefix='/api/chat')
app.register_blueprint(crop_bp, url_prefix='/api/crop')
app.register_blueprint(crop_quality_bp, url_prefix='/api/crop-quality')
app.register_blueprint(festivals_bp, url_prefix='/api')
app.register_blueprint(advanced_ai_bp, url_prefix='/api')
app.register_blueprint(custom_products_bp, url_prefix='/api')
app.register_blueprint(inventory_bp, url_prefix='/api')
@app.route('/health')
def health():
    return jsonify({"status": "healthy"})
if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
