from flask import Blueprint, request, jsonify
import os
import json

custom_products_bp = Blueprint('custom_products', __name__)

JSON_FILE_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'custom_products.json')

def load_products_from_file():
    if not os.path.exists(JSON_FILE_PATH):
        return []
    try:
        with open(JSON_FILE_PATH, 'r', encoding='utf-8') as f:
            data = json.load(f)
            return data if isinstance(data, list) else []
    except Exception:
        return []

def save_products_to_file(products):
    try:
        with open(JSON_FILE_PATH, 'w', encoding='utf-8') as f:
            json.dump(products, f, ensure_ascii=False, indent=2)
    except Exception as e:
        print("Failed to save custom products to file:", e)

@custom_products_bp.route('/custom-products', methods=['GET'])
def get_custom_products():
    products = load_products_from_file()
    return jsonify({
        'success': True,
        'count': len(products),
        'products': products
    }), 200

@custom_products_bp.route('/custom-products', methods=['POST'])
def add_custom_product():
    data = request.json or {}
    name = (data.get('name') or '').strip()
    
    if not name or len(name) < 2:
        return jsonify({'success': False, 'message': 'Valid product name is required'}), 400

    emoji = data.get('emoji', '🌱')
    category = data.get('category', 'Vegetables')
    subtext_en = data.get('subtextEn') or data.get('subtext_en') or f"Fresh {name} Table Harvest"
    subtext_hi = data.get('subtextHi') or data.get('subtext_hi') or f"ताज़ा {name}"
    subtext_ta = data.get('subtextTa') or data.get('subtext_ta') or f"புதிய {name}"
    color = data.get('color', 'bg-emerald-50 hover:bg-emerald-100 border-emerald-300')

    products = load_products_from_file()

    # Check for duplicate
    existing = next((p for p in products if p.get('name', '').lower() == name.lower()), None)
    if existing:
        return jsonify({
            'success': True,
            'message': 'Product already stored',
            'product': existing
        }), 200

    new_prod = {
        'name': name.capitalize(),
        'emoji': emoji,
        'category': category,
        'subtext_en': subtext_en,
        'subtext_hi': subtext_hi,
        'subtext_ta': subtext_ta,
        'color': color,
        'is_custom': True
    }

    products.insert(0, new_prod)
    save_products_to_file(products)

    return jsonify({
        'success': True,
        'message': f"Product {name} successfully stored",
        'product': new_prod
    }), 201

