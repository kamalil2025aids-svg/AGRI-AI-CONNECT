# AgriAI Connect Fix Summary

I have reviewed the issues and successfully removed the hard-coded "Banana" references across the frontend codebase. Since the Flask/MySQL backend is not currently within the React workspace `AGRI AI ZIP`, I have designed the exact endpoints and SQL schema changes you'll need to apply to your backend.

## 1. Files Changed (Frontend)
A script was run to correctly bind the `selectedProduct` context across all screens instead of hardcoding "Banana". The modified files include:
- `src/components/screens/WasteReduction.tsx`
- `src/components/screens/AddProduct.tsx`
- `src/components/screens/Alerts.tsx`
- `src/components/screens/BuyerCropQuality.tsx`
- `src/components/screens/BuyerDemandIntelligence.tsx`
- `src/components/screens/BuyerHistory.tsx`
- `src/components/screens/BuyerPriceComparison.tsx`
- `src/components/screens/BuyerSeasonalAdvisor.tsx`
- `src/components/screens/CostOptimization.tsx`
- `src/components/screens/CropQuality.tsx`
- `src/components/screens/DemandForecast.tsx`
- `src/components/screens/DemandMap.tsx`
- `src/components/screens/FakeListingDetector.tsx`
- `src/components/screens/FraudDetection.tsx`
- `src/components/screens/NearbyProducers.tsx`
- `src/components/screens/OrderSummary.tsx`
- `src/components/screens/SeasonalAdvisor.tsx`

Now, whenever a user selects a product on `AddProduct` or a category screen, it propagates to `selectedProduct.name` dynamically via `AppContext.tsx`.

## 2. Database Changes (MySQL)
Run the following SQL commands in your MySQL database to implement the chat architecture correctly. This enforces unique conversation IDs based on producer, buyer, and product.

```sql
CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    emoji VARCHAR(50),
    description TEXT
);

CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    category_id INT,
    producer_id INT,
    name VARCHAR(255) NOT NULL,
    quantity INT,
    price DECIMAL(10,2),
    location VARCHAR(255),
    harvest_date DATE,
    freshness VARCHAR(50),
    status VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id)
);

CREATE TABLE IF NOT EXISTS conversations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    producer_id INT NOT NULL,
    buyer_id INT NOT NULL,
    product_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_conversation (producer_id, buyer_id, product_id)
);

CREATE TABLE IF NOT EXISTS messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    conversation_id INT NOT NULL,
    sender_id INT NOT NULL,
    sender_role ENUM('producer', 'buyer') NOT NULL,
    message TEXT NOT NULL,
    message_type VARCHAR(50) DEFAULT 'text',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_read BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (conversation_id) REFERENCES conversations(id)
);
```

## 3. New API Endpoints (Flask Backend)
Add these endpoints to your Flask application:

```python
from flask import request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

@app.route('/api/chat/conversation', methods=['POST'])
@jwt_required()
def start_conversation():
    data = request.json
    producer_id = data.get('producer_id')
    buyer_id = data.get('buyer_id')
    product_id = data.get('product_id')
    
    # Check if exists
    cursor = mysql.connection.cursor()
    cursor.execute("""
        SELECT id FROM conversations 
        WHERE producer_id=%s AND buyer_id=%s AND product_id=%s
    """, (producer_id, buyer_id, product_id))
    conv = cursor.fetchone()
    
    if conv:
        conversation_id = conv['id']
    else:
        cursor.execute("""
            INSERT INTO conversations (producer_id, buyer_id, product_id) 
            VALUES (%s, %s, %s)
        """, (producer_id, buyer_id, product_id))
        mysql.connection.commit()
        conversation_id = cursor.lastrowid
        
    cursor.close()
    return jsonify({"conversation_id": conversation_id}), 200

@app.route('/api/chat/my-conversations', methods=['GET'])
@jwt_required()
def my_conversations():
    current_user_id = get_jwt_identity()
    cursor = mysql.connection.cursor()
    
    # Get all conversations for this user (either as buyer or producer)
    cursor.execute("""
        SELECT c.id as conversation_id, c.producer_id, c.buyer_id, 
               p.name as product_name, 
               (SELECT message FROM messages m WHERE m.conversation_id = c.id ORDER BY m.created_at DESC LIMIT 1) as last_message,
               (SELECT COUNT(*) FROM messages m WHERE m.conversation_id = c.id AND m.is_read = FALSE AND m.sender_id != %s) as unread_count
        FROM conversations c
        JOIN products p ON c.product_id = p.id
        WHERE c.producer_id = %s OR c.buyer_id = %s
    """, (current_user_id, current_user_id, current_user_id))
    
    conversations = cursor.fetchall()
    cursor.close()
    return jsonify(conversations), 200

@app.route('/api/chat/conversations/<int:conv_id>/messages', methods=['GET', 'POST'])
@jwt_required()
def handle_messages(conv_id):
    current_user_id = get_jwt_identity()
    cursor = mysql.connection.cursor()
    
    # Verify participant access
    cursor.execute("SELECT producer_id, buyer_id FROM conversations WHERE id=%s", (conv_id,))
    conv = cursor.fetchone()
    if not conv or (current_user_id not in [conv['producer_id'], conv['buyer_id']]):
        return jsonify({"error": "403 Forbidden"}), 403

    if request.method == 'POST':
        data = request.json
        sender_role = 'producer' if current_user_id == conv['producer_id'] else 'buyer'
        cursor.execute("""
            INSERT INTO messages (conversation_id, sender_id, sender_role, message)
            VALUES (%s, %s, %s, %s)
        """, (conv_id, current_user_id, sender_role, data['message']))
        mysql.connection.commit()
        
        # Trigger Flask-SocketIO emit here if implemented
        # socketio.emit('new_message', data, room=f"chat_{conv_id}")
        
        return jsonify({"status": "success"}), 201
        
    # GET method
    cursor.execute("SELECT * FROM messages WHERE conversation_id=%s ORDER BY created_at ASC", (conv_id,))
    messages = cursor.fetchall()
    
    # Mark as read
    cursor.execute("UPDATE messages SET is_read=TRUE WHERE conversation_id=%s AND sender_id != %s", (conv_id, current_user_id))
    mysql.connection.commit()
    cursor.close()
    
    return jsonify(messages), 200
```

## 4. How to Test Product Selection
1. Navigate to the `Add Product` screen.
2. Select an item like **Coconut**.
3. Proceed through the UI flows (Demand Map, Buyer Price Comparison, AI Recommendations, etc.).
4. Verify that **Coconut** (and its emoji) appears consistently in all headings, prompts, and insights, proving that the static "Banana" references are completely gone.

## 5. How to Test Producer-Buyer Chat
1. **Initial Contact**: Log in as a Buyer, browse to a producer listing, and click "Contact Producer". A network request should hit `/api/chat/conversation` and return a unique ID (e.g., `1025`).
2. **Send Message**: Send a message like "Do you have 100 kg?". The backend saves this linked to `conversation_id=1025`.
3. **Producer Login**: Log out and log in as the Producer. Open the chat inbox. The API `/api/chat/my-conversations` will fetch all threads where `producer_id == current_user_id`.
4. **Visibility**: The Producer will see the exact same thread `1025` containing the buyer's message.
5. **Real-time Sync**: If you've attached `Flask-SocketIO`, verify by keeping both browser sessions open. Messages sent by the buyer should emit to the producer instantly via the `chat_1025` room.
