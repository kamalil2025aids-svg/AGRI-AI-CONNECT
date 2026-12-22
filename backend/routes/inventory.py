import os
import json
from datetime import datetime
from flask import Blueprint, request, jsonify
from models.schema import db, Product, InventoryOrder

inventory_bp = Blueprint('inventory', __name__)

DEFAULT_PRODUCTS_SEED = [
    {
        'name': 'Tomato',
        'emoji': '🍅',
        'total_quantity': 20.0,
        'available_quantity': 20.0,
        'sold_quantity': 0.0,
        'unit': 'kg',
        'price': 44.0,
        'location': 'Pollachi, Coimbatore',
        'freshness': 'Grade A'
    },
    {
        'name': 'Beetroot',
        'emoji': '🌱',
        'total_quantity': 500.0,
        'available_quantity': 500.0,
        'sold_quantity': 0.0,
        'unit': 'kg',
        'price': 38.0,
        'location': 'Ooty, Nilgiris',
        'freshness': 'Grade A'
    },
    {
        'name': 'Banana',
        'emoji': '🍌',
        'total_quantity': 300.0,
        'available_quantity': 300.0,
        'sold_quantity': 0.0,
        'unit': 'kg',
        'price': 28.0,
        'location': 'Coimbatore APMC',
        'freshness': 'Grade A'
    },
    {
        'name': 'Onion',
        'emoji': '🧅',
        'total_quantity': 250.0,
        'available_quantity': 250.0,
        'sold_quantity': 0.0,
        'unit': 'kg',
        'price': 38.0,
        'location': 'Bellary / Pollachi',
        'freshness': 'Grade A'
    },
    {
        'name': 'Potato',
        'emoji': '🥔',
        'total_quantity': 400.0,
        'available_quantity': 400.0,
        'sold_quantity': 0.0,
        'unit': 'kg',
        'price': 32.0,
        'location': 'Mettupalayam, Nilgiris',
        'freshness': 'Grade A'
    },
    {
        'name': 'Carrot',
        'emoji': '🥕',
        'total_quantity': 200.0,
        'available_quantity': 200.0,
        'sold_quantity': 0.0,
        'unit': 'kg',
        'price': 42.0,
        'location': 'Ooty Table Grade',
        'freshness': 'Grade A'
    },
    {
        'name': 'Coconut',
        'emoji': '🥥',
        'total_quantity': 150.0,
        'available_quantity': 150.0,
        'sold_quantity': 0.0,
        'unit': 'pcs',
        'price': 34.0,
        'location': 'Pollachi Regulated Market',
        'freshness': 'Grade A'
    },
    {
        'name': 'Jasmine Flower',
        'emoji': '🌸',
        'total_quantity': 50.0,
        'available_quantity': 50.0,
        'sold_quantity': 0.0,
        'unit': 'kg',
        'price': 400.0,
        'location': 'Madurai Mandi',
        'freshness': 'Grade A'
    },
]

def ensure_seed_products():
    """Ensure database has the standard baseline products initialized."""
    try:
        count = Product.query.count()
        if count == 0:
            for item in DEFAULT_PRODUCTS_SEED:
                p = Product(
                    name=item['name'],
                    emoji=item['emoji'],
                    quantity=int(item['total_quantity']),
                    total_quantity=item['total_quantity'],
                    available_quantity=item['available_quantity'],
                    sold_quantity=item['sold_quantity'],
                    unit=item['unit'],
                    price=item['price'],
                    location=item['location'],
                    freshness=item['freshness'],
                    status='in_stock'
                )
                db.session.add(p)
            db.session.commit()
    except Exception as e:
        db.session.rollback()

@inventory_bp.route('/inventory/products', methods=['GET'])
def get_inventory_products():
    """Returns all products with real-time stock levels."""
    ensure_seed_products()
    try:
        products = Product.query.order_by(Product.id.asc()).all()
        return jsonify({
            'success': True,
            'count': len(products),
            'products': [p.to_dict() for p in products]
        }), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@inventory_bp.route('/inventory/products/<product_name>', methods=['GET'])
def get_single_product_inventory(product_name):
    """Returns stock level for a specific crop/product."""
    ensure_seed_products()
    try:
        prod = Product.query.filter(Product.name.ilike(f"%{product_name.strip()}%")).first()
        if not prod:
            # Return virtual/fallback if not found
            return jsonify({
                'success': True,
                'product': {
                    'name': product_name.capitalize(),
                    'emoji': '🌱',
                    'total_quantity': 20.0,
                    'available_quantity': 20.0,
                    'sold_quantity': 0.0,
                    'unit': 'kg',
                    'status': 'in_stock'
                }
            }), 200
        return jsonify({
            'success': True,
            'product': prod.to_dict()
        }), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@inventory_bp.route('/inventory/products', methods=['POST'])
def save_or_update_product():
    """Allows producer to list or update stock for a product."""
    data = request.json or {}
    name = (data.get('name') or '').strip()
    if not name:
        return jsonify({'success': False, 'message': 'Product name is required'}), 400

    total_qty = float(data.get('total_quantity') or data.get('quantity') or 20.0)
    unit = data.get('unit', 'kg')
    price = float(data.get('price') or 28.0)
    location = data.get('location', 'Pollachi, Coimbatore')
    emoji = data.get('emoji', '🌱')

    try:
        prod = Product.query.filter(Product.name.ilike(f"%{name}%")).first()
        if prod:
            # Update existing product stock
            prod.total_quantity = total_qty
            prod.available_quantity = total_qty
            prod.sold_quantity = 0.0
            prod.unit = unit
            prod.price = price
            prod.location = location
            if emoji:
                prod.emoji = emoji
            prod.status = 'in_stock'
        else:
            prod = Product(
                name=name.capitalize(),
                emoji=emoji,
                quantity=int(total_qty),
                total_quantity=total_qty,
                available_quantity=total_qty,
                sold_quantity=0.0,
                unit=unit,
                price=price,
                location=location,
                status='in_stock'
            )
            db.session.add(prod)

        db.session.commit()
        return jsonify({
            'success': True,
            'message': f"Listing for {name} updated: {total_qty} {unit} available.",
            'product': prod.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500

@inventory_bp.route('/inventory/order', methods=['POST'])
def place_inventory_order():
    """
    Safely places an order and atomically reduces available stock.
    Guarantees:
    - Never allows purchasing more than currently available quantity.
    - If remaining becomes 0, marks product as 'out_of_stock'.
    - If remaining is low (<= 5), marks product as 'low_stock'.
    - Rejects with 'Only X kg currently available' if quantity exceeds stock.
    """
    ensure_seed_products()
    data = request.json or {}
    product_name = (data.get('product_name') or 'Tomato').strip()
    try:
        quantity = float(data.get('quantity') or 1.0)
    except (ValueError, TypeError):
        return jsonify({'success': False, 'message': 'Invalid purchase quantity'}), 400

    if quantity <= 0:
        return jsonify({'success': False, 'message': 'Purchase quantity must be greater than zero'}), 400

    buyer_name = data.get('buyer_name', 'Buyer A')
    seller_name = data.get('seller_name', 'Jayaraj (Pollachi)')
    price_per_unit = float(data.get('price_per_unit') or 28.0)

    try:
        # Atomic query with lock
        prod = Product.query.filter(Product.name.ilike(f"%{product_name}%")).with_for_update().first()
        if not prod:
            # Create on-the-fly product if missing
            prod = Product(
                name=product_name.capitalize(),
                emoji='🍅' if 'tomato' in product_name.lower() else '🌱',
                quantity=20,
                total_quantity=20.0,
                available_quantity=20.0,
                sold_quantity=0.0,
                unit='kg',
                price=price_per_unit,
                status='in_stock'
            )
            db.session.add(prod)
            db.session.flush()

        current_avail = prod.available_quantity if prod.available_quantity is not None else float(prod.quantity or 20)

        # STRICT RULE: Never allow purchasing more than available stock
        if quantity > current_avail:
            unit_str = prod.unit or 'kg'
            avail_str = f"{current_avail:g}"
            return jsonify({
                'success': False,
                'error_code': 'INSUFFICIENT_STOCK',
                'message': f"Only {avail_str} {unit_str} currently available.",
                'available_quantity': current_avail,
                'unit': unit_str
            }), 400

        # Deduct purchased quantity from available stock
        new_avail = max(0.0, round(current_avail - quantity, 2))
        new_sold = round((prod.sold_quantity or 0.0) + quantity, 2)

        prod.available_quantity = new_avail
        prod.sold_quantity = new_sold

        if new_avail <= 0:
            prod.status = 'out_of_stock'
        elif new_avail <= 5.0:
            prod.status = 'low_stock'
        else:
            prod.status = 'in_stock'

        # Record Order
        order_num = f"ORD-{int(datetime.utcnow().timestamp() * 1000) % 1000000:06d}"
        total_amount = round(quantity * price_per_unit, 2)

        order_record = InventoryOrder(
            order_id=order_num,
            product_id=prod.id,
            product_name=prod.name,
            buyer_name=buyer_name,
            seller_name=seller_name,
            quantity=quantity,
            unit=prod.unit or 'kg',
            price_per_unit=price_per_unit,
            total_amount=total_amount,
            status='confirmed'
        )
        db.session.add(order_record)
        db.session.commit()

        return jsonify({
            'success': True,
            'message': f"Order successfully confirmed! Purchased {quantity} {prod.unit}. Remaining stock: {new_avail} {prod.unit}.",
            'order': order_record.to_dict(),
            'product': prod.to_dict()
        }), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500

@inventory_bp.route('/inventory/cancel-order', methods=['POST'])
def cancel_inventory_order():
    """
    Cancels an order and safely restores the reserved/deducted quantity back to available stock.
    """
    data = request.json or {}
    order_id = data.get('order_id')
    if not order_id:
        return jsonify({'success': False, 'message': 'order_id is required'}), 400

    try:
        order = InventoryOrder.query.filter_by(order_id=order_id).with_for_update().first()
        if not order:
            return jsonify({'success': False, 'message': f"Order {order_id} not found"}), 404

        if order.status == 'cancelled':
            return jsonify({'success': False, 'message': f"Order {order_id} has already been cancelled"}), 400

        # Find product and restore stock
        prod = Product.query.filter_by(id=order.product_id).with_for_update().first()
        if not prod and order.product_name:
            prod = Product.query.filter(Product.name.ilike(f"%{order.product_name}%")).with_for_update().first()

        restored_stock = 0.0
        if prod:
            prod.available_quantity = round((prod.available_quantity or 0.0) + order.quantity, 2)
            prod.sold_quantity = max(0.0, round((prod.sold_quantity or 0.0) - order.quantity, 2))
            restored_stock = prod.available_quantity

            if prod.available_quantity <= 0:
                prod.status = 'out_of_stock'
            elif prod.available_quantity <= 5.0:
                prod.status = 'low_stock'
            else:
                prod.status = 'in_stock'

        order.status = 'cancelled'
        db.session.commit()

        return jsonify({
            'success': True,
            'message': f"Order {order_id} successfully cancelled. Restored {order.quantity} {order.unit} back to inventory. Current available: {restored_stock} {order.unit}.",
            'order': order.to_dict(),
            'product': prod.to_dict() if prod else None
        }), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500

@inventory_bp.route('/inventory/orders', methods=['GET'])
def get_inventory_orders():
    """Returns past inventory orders."""
    try:
        orders = InventoryOrder.query.order_by(InventoryOrder.created_at.desc()).limit(30).all()
        return jsonify({
            'success': True,
            'count': len(orders),
            'orders': [o.to_dict() for o in orders]
        }), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@inventory_bp.route('/inventory/reset', methods=['POST'])
def reset_inventory():
    """Resets inventory to baseline initial values (e.g. Tomato: 20 kg total, 20 kg available)."""
    try:
        for item in DEFAULT_PRODUCTS_SEED:
            prod = Product.query.filter(Product.name.ilike(f"%{item['name']}%")).first()
            if prod:
                prod.total_quantity = item['total_quantity']
                prod.available_quantity = item['available_quantity']
                prod.sold_quantity = 0.0
                prod.status = 'in_stock'
                prod.price = item['price']
                prod.unit = item['unit']
            else:
                prod = Product(
                    name=item['name'],
                    emoji=item['emoji'],
                    quantity=int(item['total_quantity']),
                    total_quantity=item['total_quantity'],
                    available_quantity=item['available_quantity'],
                    sold_quantity=0.0,
                    unit=item['unit'],
                    price=item['price'],
                    location=item['location'],
                    freshness=item['freshness'],
                    status='in_stock'
                )
                db.session.add(prod)
        db.session.commit()
        products = Product.query.all()
        return jsonify({
            'success': True,
            'message': 'Inventory successfully reset to initial baseline values.',
            'products': [p.to_dict() for p in products]
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500

