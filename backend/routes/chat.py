from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models.schema import db, Conversation, Message, User
from datetime import datetime

chat_bp = Blueprint('chat', __name__)

CROP_PRICE_BENCHMARKS = {
    'jasmine': 370,
    'flower': 220,
    'tomato': 44,
    'banana': 30,
    'onion': 38,
    'potato': 32,
    'carrot': 42,
    'beetroot': 36,
    'coconut': 35,
    'apple': 135,
    'mango': 78,
    'grapes': 95,
    'pomegranate': 140,
    'brinjal': 34,
    'cauliflower': 36,
    'cabbage': 26,
    'lemon': 70,
    'orange': 55,
    'corn': 22,
    'rice': 52,
    'wheat': 34
}

def generate_seller_reply(text, product_name='Produce', seller_name='Jayaraj', price='', language='en'):
    text_lower = (text or '').lower()
    
    # Priority: Extract crop from what the user specifically asked in this message
    mentioned_key, mentioned_info = extract_crop_from_text(text)
    if mentioned_info:
        product_name = mentioned_info['en']
        prod_lower = product_name.lower()
    else:
        prod_lower = (product_name or '').lower()

    # Detect language from text or explicit parameter
    has_tamil = any('\u0B80' <= c <= '\u0BFF' for c in (text or '')) or language == 'ta'
    has_hindi = any('\u0900' <= c <= '\u097F' for c in (text or '')) or language == 'hi'

    CROP_NAMES_TA = {
        'beetroot': 'பீட்ரூட்',
        'tomato': 'தக்காளி',
        'potato': 'உருளைக்கிழங்கு',
        'onion': 'வெங்காயம்',
        'carrot': 'கேரட்',
        'brinjal': 'கத்தரிக்காய்',
        'banana': 'வாழைப்பழம்',
        'apple': 'ஆப்பிள்',
        'mango': 'மாம்பழம்',
        'coconut': 'தேங்காய்',
        'jasmine': 'மல்லிகைப் பூ',
    }
    CROP_NAMES_HI = {
        'beetroot': 'चुकंदर',
        'tomato': 'टमाटर',
        'potato': 'आलू',
        'onion': 'प्याज',
        'carrot': 'गाजर',
        'brinjal': 'बैंगन',
        'banana': 'केला',
        'apple': 'सेब',
        'mango': 'आम',
        'coconut': 'नारियल',
        'jasmine': 'चमेली',
    }

    local_crop = product_name
    if has_tamil:
        for k, v in CROP_NAMES_TA.items():
            if k in prod_lower:
                local_crop = v
                break
    elif has_hindi:
        for k, v in CROP_NAMES_HI.items():
            if k in prod_lower:
                local_crop = v
                break

    # Determine unit
    unit = 'pc' if any(k in prod_lower for k in ['coconut', 'tender', 'corn', 'pineapple']) else 'kg'
    unit_local = ("எண்ணிக்கை" if unit == 'pc' else "கிலோ") if has_tamil else (("नग" if unit == 'pc' else "किलो") if has_hindi else unit)

    # Determine benchmark price
    benchmark = 35
    for k, v in CROP_PRICE_BENCHMARKS.items():
        if k in prod_lower:
            benchmark = v
            break

    # If price provided, parse it
    if price:
        clean_price = str(price).replace('/kg', '').replace('/pc', '').replace('₹', '').strip()
        try:
            parsed = float(clean_price)
            if parsed > 5:
                benchmark = parsed
        except Exception:
            pass

    asking_price = f"₹{int(benchmark)}/{unit_local}"
    discount_num = max(1, int(round(benchmark * 0.92)))
    discount_price = f"₹{discount_num}/{unit_local}"

    vol_str = f"500 {unit_local}" if unit == 'kg' else f"1,000 {unit_local}"

    # Tamil Responses
    if has_tamil:
        if any(k in text_lower for k in ['விலை', 'price', 'discount', 'cost', 'rate', 'குறைக்க', 'சலுகை']):
            return f"தற்போதைய விற்பனை விலை {asking_price}. நீங்கள் இன்று 100+ {unit_local} எடுத்தால், சிறப்பு மொத்த விலையாக {discount_price}-க்குத் தருகிறேன். உங்களுக்கு எத்தனை {unit_local} தேவை?"
        elif any(k in text_lower for k in ['இருப்பு', 'அளவு', 'avail', 'stock', 'how much', 'quantity', 'kg', 'கிலோ', 'ton', 'ready', 'நாளை', 'வேண்டும்', 'tomorrow', 'want']):
            return f"ஆம், எங்களிடம் இப்போது பண்ணையில் புதிதாக அறுவடை செய்யப்பட்ட சுமார் {vol_str} {local_crop} தயாராக உள்ளது. இன்று காலையே அறுவடை செய்யப்பட்டது!"
        elif any(k in text_lower for k in ['delivery', 'transport', 'விநியோகம்', 'அனுப்ப', 'எடுத்துக்க']):
            return f"உங்கள் கடைக்கே டெம்போ மூலம் நேரடியாக விநியோகம் செய்யலாம் அல்லது எங்கள் பொள்ளாச்சி பண்ணையிலிருந்து நேரடியாக எடுத்துச் செல்லலாம். போக்குவரத்து கட்டணம் சுமார் ₹1/{unit_local}."
        elif any(k in text_lower for k in ['தரம்', 'quality', 'fresh', 'grade', 'புத்துணர்ச்சி']):
            return f"அனைத்து {local_crop} தரம் A பண்ணை புத்துணர்ச்சி உடையது, எவ்வித ரசாயனமும் இன்றி அறுவடை செய்யப்பட்டது. 100% தர உத்தரவாதம் உண்டு."
        elif any(k in text_lower for k in ['வணக்கம்', 'vanakkam', 'hi', 'hello']):
            return f"வணக்கம்! நான் {seller_name}. எங்கள் பண்ணையின் புதிய {local_crop} விளைபொருளைத் தொடர்புகொண்டதற்கு நன்றி. உங்கள் ஆர்டருக்கு எவ்வாறு உதவ முடியும்?"
        elif any(k in text_lower for k in ['ஒப்பந்தம்', 'deal', 'confirm', 'book', 'order', 'உறுதி']):
            return f"முடிந்தது! {local_crop} ஆர்டர் உறுதி செய்யப்பட்டது. உங்கள் விநியோக முகவரி அல்லது தொலைபேசி எண்ணைப் பகிருங்கள், கூடையைத் தயார் செய்கிறேன்."
        else:
            return f"புரிந்தது! புதிய {local_crop} {asking_price} விலையில் தயாராக உள்ளது. தேவையான அளவு மற்றும் விநியோக விருப்பத்தைத் தெரிவிக்கவும்."

    # Hindi Responses
    elif has_hindi:
        if any(k in text_lower for k in ['दाम', 'भाव', 'price', 'discount', 'cost', 'rate', 'छूट']):
            return f"वर्तमान मांग मूल्य {asking_price} है। यदि आप आज 100+ {unit_local} लेते हैं, तो मैं विशेष थोक छूट के साथ {discount_price} में दे सकता हूँ। आपको कितने {unit_local} चाहिए?"
        elif any(k in text_lower for k in ['उपलब्ध', 'मात्रा', 'avail', 'stock', 'how much', 'quantity', 'kg', 'किलो', 'ton', 'ready', 'कल', 'चाहिए', 'tomorrow', 'want']):
            return f"हाँ, हमारे खेत पर अभी लगभग {vol_str} ताज़ा {local_crop} पूरी तरह तैयार है। आज सुबह ही तोड़ा गया है!"
        elif any(k in text_lower for k in ['डिलीवरी', 'delivery', 'transport', 'पहुंच']):
            return f"हम सीधे आपकी दुकान पर टेम्पो डिलीवरी करवा सकते हैं या आप हमारे पोलाची फार्म से ले सकते हैं। परिवहन खर्च लगभग ₹1/{unit_local} है।"
        elif any(k in text_lower for k in ['गुणवत्ता', 'quality', 'fresh', 'grade', 'ताज़ा']):
            return f"सभी {local_crop} ग्रेड A फार्म-ताज़ा है, बिना किसी रसायन के। 100% ताज़गी की गारंटी है।"
        elif any(k in text_lower for k in ['नमस्ते', 'namaste', 'pranam', 'hi', 'hello']):
            return f"नमस्ते! मैं {seller_name} हूँ। हमारे ताज़ा {local_crop} के लिए संपर्क करने हेतु धन्यवाद। मैं आपके ऑर्डर में कैसे सहायता कर सकता हूँ?"
        elif any(k in text_lower for k in ['सौदा', 'पक्का', 'deal', 'confirm', 'book', 'order']):
            return f"{local_crop} का ऑर्डर कन्फर्म हो गया है! कृपया अपना डिलीवरी पता या फोन नंबर दें, मैं क्रेट तैयार करता हूँ।"
        else:
            return f"समझ गया! ताज़ा {local_crop} {asking_price} पर तैयार है। अपनी आवश्यक मात्रा और डिलीवरी का विकल्प बताएं।"

    # English Responses
    if any(k in text_lower for k in ['price', 'discount', 'cost', 'offer', 'rate', 'reduce', 'negotiate', 'cheap', 'counter']):
        return f"Current asking price is {asking_price}. If you take 100+ {unit} today, I can do {discount_price} as special bulk pricing. How many {unit} do you need?"
    elif any(k in text_lower for k in ['avail', 'stock', 'how much', 'quantity', 'kg', 'ton', 'ready', 'crate', 'tomorrow', 'want']):
        vol_str = f"500 {unit}" if unit == 'kg' else f"1,000 {unit}s"
        return f"Yes, we have about {vol_str} of fresh {product_name} ready right now at our farm. Harvested this morning!"
    elif any(k in text_lower for k in ['delivery', 'transport', 'shipping', 'send', 'location', 'reach', 'coimbatore']):
        return f"We can arrange tempo delivery directly to your shop/location or you can pick up at our Pollachi farm. Transport is around ₹1/{unit}."
    elif any(k in text_lower for k in ['quality', 'fresh', 'grade', 'photo', 'condition', 'spoil']):
        return f"All {product_name} is Grade A farm-fresh, handpicked with zero chemical preservatives. 100% guarantee on freshness."
    elif any(k in text_lower for k in ['hi', 'hello', 'vanakkam', 'namaste', 'hey']):
        return f"Vanakkam! I'm {seller_name}. Thank you for reaching out about our {product_name}. How can I assist you with your order?"
    elif any(k in text_lower for k in ['deal', 'confirm', 'book', 'order', 'pay', 'buy']):
        return f"Done! Order confirmed for {product_name}. Please share your delivery address or contact number, and I will prepare the crates."
    else:
        return f"Understood! Fresh {product_name} is ready at {asking_price}. Let me know your required quantity and delivery preference."

@chat_bp.route('/conversation', methods=['POST'])
@jwt_required(optional=True)
def start_conversation():
    data = request.json or {}
    producer_id = data.get('producer_id', 15)
    buyer_id = data.get('buyer_id', 32)
    product_id = data.get('product_id', 1)
    
    existing = Conversation.query.filter_by(
        producer_id=producer_id, 
        buyer_id=buyer_id, 
        product_id=product_id
    ).first()
    
    if existing:
        return jsonify({"success": True, "conversation_id": existing.id}), 200
        
    new_conv = Conversation(
        producer_id=producer_id,
        buyer_id=buyer_id,
        product_id=product_id
    )
    db.session.add(new_conv)
    db.session.commit()
    
    return jsonify({"success": True, "conversation_id": new_conv.id}), 201

@chat_bp.route('/conversations/<int:conv_id>/messages', methods=['GET', 'POST'])
@jwt_required(optional=True)
def handle_messages(conv_id):
    conversation = Conversation.query.get(conv_id)
    if not conversation:
        conversation = Conversation(
            id=conv_id,
            producer_id=15,
            buyer_id=32,
            product_id=1
        )
        db.session.add(conversation)
        db.session.commit()

    if request.method == 'POST':
        data = request.json or {}
        message_text = data.get('message', '').strip()
        
        if not message_text:
            return jsonify({"success": False, "message": "Message is required"}), 400
            
        sender_role = data.get('sender_role', 'buyer')
        sender_id = conversation.buyer_id if sender_role == 'buyer' else conversation.producer_id
        
        message_type = data.get('message_type', 'text')
        new_msg = Message(
            conversation_id=conv_id,
            sender_id=sender_id,
            sender_role=sender_role,
            message=message_text,
            message_type=message_type
        )
        db.session.add(new_msg)
        db.session.commit()

        seller_reply_data = None
        # If buyer sent message and auto_reply is enabled, generate seller reply
        if sender_role == 'buyer' and data.get('auto_reply', False):
            product_name = data.get('product_name', 'Produce')
            seller_name = data.get('seller_name', 'Jayaraj')
            price = data.get('price', '')
            reply_text = generate_seller_reply(message_text, product_name, seller_name, price, language=data.get('language', 'en'))
            
            seller_msg = Message(
                conversation_id=conv_id,
                sender_id=conversation.producer_id,
                sender_role='producer',
                message=reply_text,
                message_type='text'
            )
            db.session.add(seller_msg)
            db.session.commit()
            seller_reply_data = {
                "id": seller_msg.id,
                "conversation_id": seller_msg.conversation_id,
                "sender_id": seller_msg.sender_id,
                "sender_role": seller_msg.sender_role,
                "message": seller_msg.message,
                "time": seller_msg.created_at.strftime("%I:%M %p")
            }
        
        return jsonify({
            "success": True,
            "message": {
                "id": new_msg.id,
                "conversation_id": new_msg.conversation_id,
                "sender_id": new_msg.sender_id,
                "sender_role": new_msg.sender_role,
                "message": new_msg.message,
                "time": new_msg.created_at.strftime("%I:%M %p")
            },
            "seller_reply": seller_reply_data
        }), 201
        
    # GET method
    messages = Message.query.filter_by(conversation_id=conv_id).order_by(Message.id.asc()).all()
    
    # If empty, seed initial welcome exchange for the demo
    if not messages:
        init_buyer = Message(
            conversation_id=conv_id,
            sender_id=conversation.buyer_id,
            sender_role='buyer',
            message="Vanakkam, I am looking for fresh produce from your farm.",
            message_type='text'
        )
        init_seller = Message(
            conversation_id=conv_id,
            sender_id=conversation.producer_id,
            sender_role='producer',
            message="Vanakkam! Fresh harvest is ready at our farm. How much quantity do you need?",
            message_type='text'
        )
        db.session.add(init_buyer)
        db.session.add(init_seller)
        db.session.commit()
        messages = [init_buyer, init_seller]

    result = []
    for m in messages:
        result.append({
            "id": m.id,
            "conversation_id": m.conversation_id,
            "sender_id": m.sender_id,
            "sender_role": m.sender_role,
            "message": m.message,
            "message_type": m.message_type or 'text',
            "time": m.created_at.strftime("%I:%M %p")
        })
        
    return jsonify(result), 200

@chat_bp.route('/conversations/<int:conv_id>/seller-reply', methods=['POST'])
@jwt_required(optional=True)
def trigger_seller_reply_route(conv_id):
    conversation = Conversation.query.get(conv_id)
    if not conversation:
        conversation = Conversation(id=conv_id, producer_id=15, buyer_id=32, product_id=1)
        db.session.add(conversation)
        db.session.commit()

    data = request.json or {}
    last_message = data.get('message', '')
    product_name = data.get('product_name', 'Produce')
    seller_name = data.get('seller_name', 'Jayaraj')
    price = data.get('price', '')

    reply_text = generate_seller_reply(last_message, product_name, seller_name, price)
    seller_msg = Message(
        conversation_id=conv_id,
        sender_id=conversation.producer_id,
        sender_role='producer',
        message=reply_text,
        message_type='text'
    )
    db.session.add(seller_msg)
    db.session.commit()

    return jsonify({
        "success": True,
        "message": {
            "id": seller_msg.id,
            "conversation_id": seller_msg.conversation_id,
            "sender_id": seller_msg.sender_id,
            "sender_role": seller_msg.sender_role,
            "message": seller_msg.message,
            "time": seller_msg.created_at.strftime("%I:%M %p")
        }
    }), 201

@chat_bp.route('/conversations/<int:conv_id>/clear', methods=['POST'])
@jwt_required(optional=True)
def clear_messages(conv_id):
    Message.query.filter_by(conversation_id=conv_id).delete()
    db.session.commit()
    return jsonify({"success": True, "message": "Conversation cleared"}), 200

def detect_lang(text, fallback='en'):
    text = text or ''
    # Detect Indian scripts by unicode block
    for ch in text:
        code = ord(ch)
        if 0x0B80 <= code <= 0x0BFF:
            return 'ta'
        if 0x0900 <= code <= 0x097F:
            return 'hi'
        if 0x0C00 <= code <= 0x0C7F:
            return 'te'
        if 0x0D00 <= code <= 0x0D7F:
            return 'ml'
        if 0x0C80 <= code <= 0x0CFF:
            return 'kn'
    
    # Check transliterated keywords
    t = text.lower()
    if any(w in t for w in ['vanakkam', 'vilai', 'enna', 'thakkali', 'vazhaipazham', 'kilo', 'eppadi', 'nandri']):
        return 'ta'
    if any(w in t for w in ['namaste', 'bhav', 'kya', 'daam', 'kitna', 'fasal', 'kisan', 'dhanyawad']):
        return 'hi'
    if any(w in t for w in ['namaskaram', 'dhara', 'enta', 'ekkada', 'panta', 'dhanyavadamulu']):
        return 'te'
    if any(w in t for w in ['namaskaram', 'vila', 'ethra', 'evide', 'nanni']):
        return 'ml'
    if any(w in t for w in ['namaskara', 'bele', 'eshtu', 'elli', 'dhanyavada']):
        return 'kn'
    return fallback or 'en'

AGRICULTURAL_PRODUCE_KNOWLEDGE = {
    'tomato': {
        'en': 'Tomato', 'ta': 'தக்காளி', 'hi': 'टमाटर', 'te': 'టమోటా', 'ml': 'തക്കാളി', 'kn': 'ಟೊಮೆಟೊ',
        'aliases': ['tomato', 'tomatoes', 'thakkali', 'tamatar', 'tamator', 'தக்காளி', 'टमाटर', 'టమోటా', 'തക്കാളി', 'ಟೊಮೆಟೊ'],
        'price_range': '₹40 - ₹46 / kg',
        'mandi_price': '₹44 / kg (Koyambedu Wholesale Yard, Chennai)',
        'alt_mandi': '₹42 / kg in Coimbatore APMC',
        'demand': 'Very High (+35% regional demand spike)',
        'shelf_life': '5 - 7 days at 12-15°C (85% humidity)',
        'yield_per_acre': '12,000 kg',
        'break_even': '₹7.92 / kg',
        'waste_recovery': 'Puree, paste and sauce extraction recovering ₹12-18/kg'
    },
    'banana': {
        'en': 'Banana', 'ta': 'வாழைப்பழம்', 'hi': 'केला', 'te': 'అరటి', 'ml': 'വാഴപ്പഴം', 'kn': 'ಬಾಳೆಹಣ್ಣು',
        'aliases': ['banana', 'bananas', 'vazhai', 'vazhaipazham', 'kela', 'arati', 'வாழைப்பழம்', 'வாழை', 'केला', 'అరటి', 'വാഴപ്പഴം', 'ಬಾಳೆಹಣ್ಣು'],
        'price_range': '₹26 - ₹32 / kg',
        'mandi_price': '₹28 / kg (Coimbatore APMC Mandi)',
        'alt_mandi': '₹30 / kg in Tirupur Market',
        'demand': 'High (+28% festive & retail demand)',
        'shelf_life': '6 - 8 days in cool ambient ventilated crates',
        'yield_per_acre': '15,000 kg',
        'break_even': '₹7.33 / kg',
        'waste_recovery': 'Solar dehydration chips & cattle silage'
    },
    'beetroot': {
        'en': 'Beetroot', 'ta': 'பீட்ரூட்', 'hi': 'चुकंदर', 'te': 'బీట్‌రూట్', 'ml': 'ബീറ്റ്‌റൂട്ട്', 'kn': 'ಬೀಟ್‌ರೂಟ್',
        'aliases': ['beetroot', 'beet', 'beetroots', 'chukandar', 'பீட்ரூட்', 'चुकंदर', 'బీట్‌రూట్', 'ബീറ്റ്‌റൂട്ട്', 'ಬೀಟ್‌ರೂಟ್'],
        'price_range': '₹34 - ₹42 / kg',
        'mandi_price': '₹38 / kg (Ooty Nilgiris Table Grade)',
        'alt_mandi': '₹36 / kg in Mettupalayam',
        'demand': 'High (+18% hotel and juice processing demand)',
        'shelf_life': '10 - 14 days in dry ventilated crates',
        'yield_per_acre': '8,500 kg',
        'break_even': '₹7.65 / kg',
        'waste_recovery': 'Natural betacyanin dye & root animal feed'
    },
    'onion': {
        'en': 'Onion', 'ta': 'வெங்காயம்', 'hi': 'प्याज', 'te': 'ఉల్లిపాయ', 'ml': 'ഉള്ളി', 'kn': 'ಈರುಳ್ಳಿ',
        'aliases': ['onion', 'onions', 'vengayam', 'shallot', 'shallots', 'pyaz', 'pyaaz', 'வெங்காயம்', 'சின்ன வெங்காயம்', 'प्याज', 'ఉల్లిపాయ', 'ഉള്ളി', 'ಈರುಳ್ಳಿ'],
        'price_range': '₹34 - ₹42 / kg',
        'mandi_price': '₹38 / kg (Bellary & Nashik Grade A)',
        'alt_mandi': '₹40 / kg in Coimbatore Wholesale',
        'demand': 'Very High (Staple domestic daily demand)',
        'shelf_life': '20 - 30 days in dry shaded aerated storage',
        'yield_per_acre': '9,000 kg',
        'break_even': '₹8.00 / kg',
        'waste_recovery': 'Dehydrated onion flakes and commercial seasoning'
    },
    'potato': {
        'en': 'Potato', 'ta': 'உருளைக்கிழங்கு', 'hi': 'आलू', 'te': 'బంగాళాదుంప', 'ml': 'ഉരുളക്കിഴങ്ങ്', 'kn': 'ಆಲೂಗಡ್ಡೆ',
        'aliases': ['potato', 'potatoes', 'urulaikilangu', 'urulai', 'aaloo', 'aalu', 'உருளைக்கிழங்கு', 'உருளை', 'आलू', 'బంగాళాదుంప', 'ഉരുളക്കിഴങ്ങ്', 'ಆಲೂಗಡ್ಡೆ'],
        'price_range': '₹28 - ₹34 / kg',
        'mandi_price': '₹32 / kg (Mettupalayam Nilgiris Yard)',
        'alt_mandi': '₹30 / kg in Coimbatore APMC',
        'demand': 'High (Steady supermarket & chips processors)',
        'shelf_life': '25 - 40 days in cool dark dry ventilated storage',
        'yield_per_acre': '11,000 kg',
        'break_even': '₹7.09 / kg',
        'waste_recovery': 'Potato starch processing & cattle mash'
    },
    'carrot': {
        'en': 'Carrot', 'ta': 'கேரட்', 'hi': 'गाजर', 'te': 'క్యారెట్', 'ml': 'കാരറ്റ്', 'kn': 'ಕ್ಯಾರೆಟ್',
        'aliases': ['carrot', 'carrots', 'gajar', 'கேரட்', 'गाजर', 'క్యారెట్', 'കാരറ്റ്', 'ಕ್ಯಾರೆಟ್'],
        'price_range': '₹38 - ₹45 / kg',
        'mandi_price': '₹42 / kg (Nilgiris Table Grade A)',
        'alt_mandi': '₹40 / kg in Oddanchatram Mandi',
        'demand': 'High (+22% retail grocery orders)',
        'shelf_life': '8 - 12 days at 4-8°C with high humidity',
        'yield_per_acre': '9,500 kg',
        'break_even': '₹7.15 / kg',
        'waste_recovery': 'Carrot juice concentrates & dehydrated powder'
    },
    'coconut': {
        'en': 'Coconut', 'ta': 'தேங்காய்', 'hi': 'नारियल', 'te': 'కొబ్బరికాయ', 'ml': 'തേങ്ങ', 'kn': 'ತೆಂಗಿನಕಾಯಿ',
        'aliases': ['coconut', 'coconuts', 'thengai', 'tender coconut', 'elaneer', 'nariyal', 'தேங்காய்', 'இளநீர்', 'நாரியல்', 'కొబ్బరికాయ', 'തേങ്ങ', 'ತೆಂಗಿನಕಾಯಿ'],
        'price_range': '₹32 - ₹36 / pc',
        'mandi_price': '₹34 / pc (Pollachi Regulated Market)',
        'alt_mandi': '₹35 / pc in Tirupur Yard',
        'demand': 'Very High (Oil extraction and copra export)',
        'shelf_life': '45 - 60 days husked dry storage',
        'yield_per_acre': '4,500 nuts',
        'break_even': '₹11.55 / pc',
        'waste_recovery': 'Coir fiber, pith compost & activated shell carbon'
    },
    'jasmine': {
        'en': 'Jasmine Flower', 'ta': 'மல்லிகைப் பூ', 'hi': 'चमेली', 'te': 'మల్లెపూలు', 'ml': 'മുല്ലപ്പൂ', 'kn': 'ಮಲ್ಲಿಗೆ',
        'aliases': ['jasmine', 'jasmine flower', 'malligai', 'malli', 'chameli', 'மல்லிகை', 'மல்லிகைப் பூ', 'மல்லி', 'चमेली', 'మల్లెపూలు', 'മുല്ലപ്പൂ', 'ಮಲ್ಲಿಗೆ'],
        'price_range': '₹360 - ₹440 / kg',
        'mandi_price': '₹400 / kg (Madurai Flower Mandi)',
        'alt_mandi': '₹380 / kg in Coimbatore Mattuthavani',
        'demand': 'Very High (Festive and wedding peak procurement)',
        'shelf_life': '1 - 2 days (refrigerated moist thermocol box)',
        'yield_per_acre': '1,800 kg',
        'break_even': '₹47.22 / kg',
        'waste_recovery': 'Jasmine concrete essential oil extraction'
    },
    'mango': {
        'en': 'Mango', 'ta': 'மாம்பழம்', 'hi': 'आम', 'te': 'మామిడి', 'ml': 'മാമ്പഴം', 'kn': 'ಮಾವು',
        'aliases': ['mango', 'mangoes', 'mambazham', 'aam', 'மாம்பழம்', 'மாங்காய்', 'आम', 'మామిడి', 'മാമ്പഴം', 'ಮಾವು'],
        'price_range': '₹40 - ₹60 / kg',
        'mandi_price': '₹45 / kg (Salem & Dharmapuri Mandi)',
        'alt_mandi': '₹48 / kg in Koyambedu Yard',
        'demand': 'High (Pulp extraction & direct table sales)',
        'shelf_life': '7 - 10 days in well-ventilated dry shade',
        'yield_per_acre': '6,000 kg',
        'break_even': '₹10.00 / kg',
        'waste_recovery': 'Pulp canning, mango pickle & dehydrated strips'
    },
    'pineapple': {
        'en': 'Pineapple', 'ta': 'அன்னாசிப்பழம்', 'hi': 'अनानास', 'te': 'అనాసపండు', 'ml': 'കൈതച്ചക്ക', 'kn': 'ಅನಾನಸ್',
        'aliases': ['pineapple', 'pineapples', 'annasi', 'ananas', 'அன்னாசி', 'அன்னாசிப்பழம்', 'अनानास', 'అనాసపండు', 'കൈതച്ചക്ക', 'ಅನಾನಸ್'],
        'price_range': '₹32 - ₹38 / kg',
        'mandi_price': '₹35 / kg (Vazhakulam GI Grade)',
        'alt_mandi': '₹36 / kg in Coimbatore APMC',
        'demand': 'High (Beverage and culinary consumption)',
        'shelf_life': '8 - 12 days at 10-14°C',
        'yield_per_acre': '8,000 kg',
        'break_even': '₹9.37 / kg',
        'waste_recovery': 'Bromelain enzyme extraction & organic compost'
    },
    'brinjal': {
        'en': 'Brinjal', 'ta': 'கத்தரிக்காய்', 'hi': 'बैंगन', 'te': 'వంకాయ', 'ml': 'വഴുതന', 'kn': 'ಬದನೆಕಾಯಿ',
        'aliases': ['brinjal', 'eggplant', 'kathirikai', 'baingan', 'கத்தரிக்காய்', 'बैंगन', 'వంకాయ', 'വഴുതന', 'ಬದನೆಕಾಯಿ'],
        'price_range': '₹28 - ₹36 / kg',
        'mandi_price': '₹32 / kg (Oddanchatram Mandi)',
        'alt_mandi': '₹30 / kg in Coimbatore APMC',
        'demand': 'Steady daily vegetable market demand',
        'shelf_life': '4 - 6 days in ambient cool shade',
        'yield_per_acre': '10,000 kg',
        'break_even': '₹6.50 / kg',
        'waste_recovery': 'Pickle cubes and organic farm compost'
    }
}

def extract_crop_from_text(text: str):
    t = (text or '').lower()
    for key, info in AGRICULTURAL_PRODUCE_KNOWLEDGE.items():
        for alias in info['aliases']:
            if alias.lower() in t:
                return key, info
    return None, None

@chat_bp.route('/voice-assistant', methods=['POST'])
def voice_assistant_chat():
    data = request.json or {}
    query = data.get('query', '').strip()
    req_lang = data.get('language')
    fallback_product = data.get('product_name', 'Tomato')
    role = data.get('role', 'producer')

    # Detect language: if query has specific script/keywords, use detected; otherwise use requested lang
    detected = detect_lang(query, fallback=req_lang or 'en')
    lang = detected if detected != 'en' else (req_lang or 'en')
    q_lower = query.lower()

    # 1. EXTRACT CROP SPECIFICALLY FROM WHAT USER ASKED
    crop_key, crop_info = extract_crop_from_text(query)
    if not crop_info:
        # Fall back to matching the passed product name
        crop_key, crop_info = extract_crop_from_text(fallback_product)
        if not crop_info:
            crop_key = 'tomato'
            crop_info = AGRICULTURAL_PRODUCE_KNOWLEDGE['tomato']

    crop_name_localized = crop_info.get(lang, crop_info['en'])
    crop_name_en = crop_info['en']

    # 2. DETERMINE USER'S SPECIFIC INTENT
    is_login = any(k in q_lower for k in ['login', 'signin', 'sign in', 'லாகின்', 'लॉगिन', 'లాగిన్', 'ലോഗിൻ', 'ಲಾಗಿನ್', 'producer login'])
    is_add_or_sell = any(k in q_lower for k in [
        'new ', 'add ', 'sell ', 'list ', 'want to sell', 'i have', 'crop list',
        'புதிய', 'சேர்க்க', 'விற்பனை', 'பதிவேற்ற', 'नया', 'बेचना', 'जोड़ना',
        'కొత్త', 'అమ్మకం', 'പുതിയ', 'വിൽപ്പന', 'ಹೊಸ', 'ಮಾರಾಟ'
    ])
    is_price = any(k in q_lower for k in [
        'price', 'rate', 'cost', 'mandi', 'bhav', 'vilai', 'daam', 'how much',
        'விலை', 'விகிதம்', 'भाव', 'दर', 'दाम', 'ధర', 'రేటు', 'വില', 'നിരക്ക്', 'ಬೆಲೆ', 'ದರ', '₹'
    ])
    is_demand = any(k in q_lower for k in [
        'demand', 'buyer', 'who wants', 'market', 'need', 'inquiry',
        'தேவை', 'வாங்குபவர்', 'மார்க்கெட்', 'मांग', 'खरीदार', 'बाजार', 'డిమాండ్', 'కొనుగోలుదారు', 'ആവശ്യം', 'വാങ്ങുന്നവർ', 'ಬೇಡಿಕೆ'
    ])
    is_quality = any(k in q_lower for k in [
        'quality', 'grade', 'grading', 'scanner', 'optical', 'defect', 'fresh',
        'தரம்', 'கிரேடு', 'ஸ்கேனர்', 'गुणवत्ता', 'ग्रेड', 'नाణ్యత', 'நிலவாரம்', 'ಗುಣಮಟ್ಟ'
    ])
    is_spoilage = any(k in q_lower for k in [
        'spoil', 'waste', 'shelf life', 'rot', 'keep fresh', 'storage', 'store',
        'அழுகாமல்', 'வீணாகாமல்', 'ஆயுட்காலம்', 'பாதுகாக்க', 'खराब', 'बर्बाद', 'शेल्फ लाइफ', 'भंडारण', 'కుళ్ళిపోవడం', 'കേടാകുന്നത്'
    ])
    is_simulation = any(k in q_lower for k in [
        'simulate', 'simulation', 'what if', 'profit', 'acre', 'acres', 'yield',
        'உருவகப்படுத்துதல்', 'லாபம்', 'ஏக்கர்', 'மகசூல்', 'सिमुलेशन', 'मुनाफा', 'उपज', 'సిమ్యులేషన్', 'లాభం'
    ])
    is_harvest = any(k in q_lower for k in [
        'harvest', 'when to pick', 'mature', 'maturity', 'picking',
        'அறுவடை', 'பறிக்க', 'முதிர்ச்சி', 'कटाई', 'तोड़ना', 'కోత', 'വിളവെടുപ്പ്'
    ])
    is_greeting = any(k in q_lower for k in [
        'hello', 'hi', 'vanakkam', 'namaste', 'hey', 'good morning', 'good evening',
        'வணக்கம்', 'நமஸ்காரம்', 'नमस्ते', 'प्रणाम', 'నమస్కారం', 'നമസ്കാരം', 'ನಮಸ್ಕಾರ'
    ])

    # 3. CONSTRUCT DIRECT AND ACCURATE TARGETED RESPONSE
    action = None
    reply = ""

    # Check for login intent first
    if is_login:
        action = 'login_producer'
        if lang == 'ta':
            reply = f"வணக்கம் தயாரிப்பாளர் அவர்களே! உங்களை விவசாயியாக வெற்றிகரமாக லாகின் செய்கிறேன். இப்போது உங்கள் {crop_name_localized} விளைச்சலை எளிதாக சந்தையில் பதிவிடலாம்."
        elif lang == 'hi':
            reply = f"नमस्ते किसान भाई! मैं आपको प्रोड्यूसर के रूप में लॉगिन कर रहा हूँ। अब आप अपनी {crop_name_localized} फसल आसानी से बाजार में बेच सकते हैं।"
        elif lang == 'te':
            reply = f"నమస్కారం రైతు సోదరులారా! మిమ్మల్ని ప్రొడ్యూసర్‌గా లాగిన్ చేస్తున్నాను. మీ {crop_name_localized} పంటను ఇప్పుడు విక్రయించవచ్చు."
        elif lang == 'ml':
            reply = f"നമസ്കാരം കർഷക സുഹൃത്തേ! നിങ്ങളെ പ്രൊഡ്യൂസർ ആയി ലോഗിൻ ചെയ്യുന്നു. നിങ്ങളുടെ {crop_name_localized} വിളകൾ ഇപ്പോൾ ലിസ്റ്റ് ചെയ്യാം."
        elif lang == 'kn':
            reply = f"ನಮಸ್ಕಾರ ರೈತ ಬಾಂಧವರೇ! ನಿಮ್ಮನ್ನು ಉತ್ಪಾದಕರಾಗಿ ಲಾಗಿನ್ ಮಾಡಲಾಗುತ್ತಿದೆ. ನಿಮ್ಮ {crop_name_localized} ಬೆಳೆ ಈಗ ಸೇರಿಸಬಹುದು."
        else:
            reply = f"Welcome Producer! Logging you into AgriAI Connect. You can now manage your {crop_name_en} listings and connect with direct buyers."

    # User says "new tomato", "add tomato", "sell tomato", etc.
    elif is_add_or_sell:
        action = 'add_product'
        if lang == 'ta':
            reply = f"புரிந்துகொண்டேன்! புதிய {crop_name_localized} விற்பனை பதிவை உருவாக்குகிறேன். இன்றைய மொத்த சந்தை விலை {crop_info['mandi_price']} ({crop_info['price_range']}) ஆக உள்ளது. தேவை மிக அதிகம்! தயாரிப்பு பக்கத்தில் உங்கள் அறுவடை அளவை உள்ளிட்டு உடனடியாக வாங்குபவர்களை அடையலாம்."
        elif lang == 'hi':
            reply = f"समझ गया! नया {crop_name_localized} लिस्ट करने के लिए तैयार है। आज मंडी में थोक भाव {crop_info['price_range']} चल रहा है ({crop_info['mandi_price']})। अपनी फसल की मात्रा डालकर आप सीधे सत्यापित खरीदारों से जुड़ सकते हैं।"
        elif lang == 'te':
            reply = f"అర్థమైంది! కొత్త {crop_name_localized} పంటను నమోదు చేస్తున్నాను. ప్రస్తుత మార్కెట్ ధర {crop_info['price_range']}. మీ పంట పరిమాణాన్ని నమోదు చేసి నేరుగా కొనుగోలుదారులతో కనెక్ట్ అవ్వండి."
        elif lang == 'ml':
            reply = f"ശരി മനസ്സിലായി! പുതിയ {crop_name_localized} വിൽക്കാൻ ലിസ്റ്റ് ചെയ്യാം. ഇന്നത്തെ വിപണി നിരക്ക് {crop_info['price_range']} ആണ്. വാങ്ങാൻ നിരവധി ആളുകൾ തയ്യാറാണ്."
        elif lang == 'kn':
            reply = f"ತಿಳಿದಿದೆ! ಹೊಸ {crop_name_localized} ಬೆಳೆಯನ್ನು ಮಾರಾಟ ಪಟ್ಟಿಗೆ ಸೇರಿಸಲಾಗುತ್ತಿದೆ. ಇಂದಿನ ಮಾರುಕಟ್ಟೆ ಬೆಲೆ {crop_info['price_range']}. ಖರೀದಿದಾರರಿಗೆ ನೇರವಾಗಿ ಮಾರಾಟ ಮಾಡಬಹುದು."
        else:
            reply = f"Got it! Ready to list your new {crop_name_en} harvest. Today's wholesale rate is {crop_info['price_range']} ({crop_info['mandi_price']}) with {crop_info['demand']}. You can enter your batch quantity and publish your listing."

    # User asks for price
    elif is_price:
        action = 'show_prices'
        if lang == 'ta':
            reply = f"இன்று {crop_name_localized} சந்தை விலை: {crop_info['price_range']}. {crop_info['mandi_price']}. மேலும் {crop_info['alt_mandi']}. இன்றைய தேவை நிலை: {crop_info['demand']}."
        elif lang == 'hi':
            reply = f"आज {crop_name_localized} का मंडी भाव {crop_info['price_range']} है। {crop_info['mandi_price']} और {crop_info['alt_mandi']}। वर्तमान मांग: {crop_info['demand']}।"
        elif lang == 'te':
            reply = f"ఈరోజు {crop_name_localized} మార్కెట్ ధర: {crop_info['price_range']}. {crop_info['mandi_price']}. డిమాండ్ ఎక్కువగా ఉంది!"
        elif lang == 'ml':
            reply = f"ഇന്ന് {crop_name_localized} വിപണി വില {crop_info['price_range']} ആണ്. {crop_info['mandi_price']}. മികച്ച വില ലഭിക്കാൻ അനുകൂല സമയം."
        elif lang == 'kn':
            reply = f"ಇಂದು {crop_name_localized} ಮಾರುಕಟ್ಟೆ ದರ {crop_info['price_range']} ಆಗಿದೆ. {crop_info['mandi_price']}. ಬೇಡಿಕೆ ಉತ್ತಮವಾಗಿದೆ!"
        else:
            reply = f"Today, fresh {crop_name_en} is trading at {crop_info['price_range']}. Benchmark: {crop_info['mandi_price']} and {crop_info['alt_mandi']}. Market demand is currently {crop_info['demand']}."

    # User asks for demand or buyers
    elif is_demand:
        action = 'show_demand'
        if lang == 'ta':
            reply = f"{crop_name_localized} விளைபொருளுக்கான இன்றைய தேவை: {crop_info['demand']}. கோயம்புத்தூர் மற்றும் சென்னை மண்டலங்களில் உள்ள பல்பொருள் அங்காடிகள், மொத்த வியாபாரிகள் மற்றும் உணவகங்கள் தரம் A & B கொள்முதலுக்கு தயாராக உள்ளனர்."
        elif lang == 'hi':
            reply = f"{crop_name_localized} के लिए आज खरीदारों की मांग {crop_info['demand']} है। सुपरमार्केट्स, होटल और थोक व्यापारी ग्रेड A और B लॉट खरीदने के लिए सक्रिय रूप से तैयार हैं।"
        else:
            reply = f"Buyer demand for {crop_name_en} is currently {crop_info['demand']}. Supermarket chains, food processors, and wholesale merchants have active purchase orders ready in your region."

    # User asks for quality grading
    elif is_quality:
        action = 'show_quality'
        if lang == 'ta':
            reply = f"உங்கள் {crop_name_localized} தரத்தை துல்லியமாக சோதிக்க எங்கள் AI தர ஸ்கேனரைப் பயன்படுத்தவும். புகைப்படத்தின் மூலம் அளவு, நிற பழுக்கும் குறியீடு மற்றும் குறைபாடுகளை AI தானாக பகுப்பாய்வு செய்து கிரேடு A சான்றிதழை வழங்கும்."
        elif lang == 'hi':
            reply = f"अपनी {crop_name_localized} फसल की गुणवत्ता जांचने के लिए हमारे AI क्वालिटी स्कैनर का उपयोग करें। यह आकार, रंग परिपक्वता और दाग-धब्बों का विश्लेषण करके तुरंत ग्रेड A प्रमाणन देता है।"
        else:
            reply = f"To grade your {crop_name_en}, open our AI Optical Quality Scanner. An image scan assesses size caliber, ripeness index, and surface blemishes to certify Grade A with premium buyer contract pricing."

    # User asks about spoilage, storage, or shelf life
    elif is_spoilage:
        action = 'show_spoilage'
        if lang == 'ta':
            reply = f"{crop_name_localized} சேமிப்பு மற்றும் ஆயுட்காலம்: {crop_info['shelf_life']}. வீணாவதைத் தடுக்க தரம் குறைந்த அல்லது தேக்கமடைந்த விளைபொருட்களை {crop_info['waste_recovery']} மூலம் கூடுதல் லாபமாக மாற்றலாம்."
        elif lang == 'hi':
            reply = f"{crop_name_localized} की शेल्फ लाइफ: {crop_info['shelf_life']}। बर्बादी रोकने के लिए अतिरिक्त या ग्रेड B फसल को {crop_info['waste_recovery']} के रूप में उपयोग कर सकते हैं।"
        else:
            reply = f"Fresh {crop_name_en} storage & shelf life: {crop_info['shelf_life']}. To prevent waste and salvage profits, sub-grade produce can be utilized for: {crop_info['waste_recovery']}."

    # User asks for farm simulation or what-if
    elif is_simulation:
        action = 'farm_simulator'
        if lang == 'ta':
            reply = f"{crop_name_localized} 1 ஏக்கர் பண்ணை உருவகப்படுத்துதல்: எதிர்பார்க்கப்படும் மகசூல் {crop_info['yield_per_acre']}, சமநிலை விலை {crop_info['break_even']}. சிறந்த மேலாண்மையில் +25% வரை அதிக லாபம் ஈட்டலாம்."
        elif lang == 'hi':
            reply = f"{crop_name_localized} 1 एकड़ फार्म सिमुलेशन: सामान्य उपज {crop_info['yield_per_acre']}, ब्रेक-इवन मूल्य {crop_info['break_even']} है। बेहतर तकनीक से +25% तक अधिक लाभ संभव है।"
        else:
            reply = f"Farm Sensitivity Simulation for {crop_name_en}: 1 Acre benchmark yield is {crop_info['yield_per_acre']} with a break-even price of {crop_info['break_even']}. Optimizing inputs yields up to +25% higher net profits."

    # User asks for harvest timing
    elif is_harvest:
        action = 'smart_harvest'
        if lang == 'ta':
            reply = f"{crop_name_localized} அறுவடை நேரம்: தொலைதூர போக்குவரத்திற்கு பழங்கள் லேசான நிறம் மாறும் தொடக்க நிலையிலும், உள்ளூர் சில்லறை விற்பனைக்கு முழு முதிர்ச்சி பெற்ற நிலையிலும் அறுவடை செய்வது உச்ச விலையை தரும்."
        elif lang == 'hi':
            reply = f"{crop_name_localized} कटाई की सलाह: दूर की मंडियों में भेजने के लिए शुरुआती गुलाबी/परिपक्व अवस्था में और स्थानीय बिक्री के लिए पूरी तरह पकी फसल तोड़ना सबसे अच्छा रहता है।"
        else:
            reply = f"Harvest Timing for {crop_name_en}: For wholesale transit, harvest at the breaker/firm stage for maximum transport durability. For immediate local retail, harvest at full ripe coloring."

    # User says greeting
    elif is_greeting:
        if lang == 'ta':
            reply = f"வணக்கம்! நான் உங்கள் விவசாய AI வாய்ஸ் உதவியாளர். {crop_name_localized} அல்லது பிற பயிர்களின் சந்தை விலை, வாங்குபவர்கள் தேவை அல்லது புதிய விளைபொருளை பதிவிட என்னிடம் கேளுங்கள்."
        elif lang == 'hi':
            reply = f"नमस्ते! मैं आपका एग्री एआई वॉयस असिस्टेंट हूँ। आप मुझसे {crop_name_localized} या अन्य फसलों के मंडी भाव, खरीदारों की मांग या फसल लिस्टिंग के बारे में पूछ सकते हैं।"
        else:
            reply = f"Hello! I am your AgriAI Assistant. Ask me specifically about {crop_name_en} mandi rates, buyer demand, quality grading, or farm planning."

    # User mentioned crop specifically (e.g. "tomato", "new tomato", or general overview)
    else:
        if lang == 'ta':
            reply = f"{crop_name_localized} நேரடி விபரம்: இன்றைய சந்தை விலை {crop_info['price_range']} ({crop_info['mandi_price']}). தேவை: {crop_info['demand']}. நீங்கள் இந்த விளைபொருளை விற்க விரும்புகிறீர்களா, விலை விவரம் தேவையா அல்லது தரத்தை ஸ்கேன் செய்யவா?"
        elif lang == 'hi':
            reply = f"{crop_name_localized} की स्थिति: आज का थोक भाव {crop_info['price_range']} ({crop_info['mandi_price']}) है। मांग: {crop_info['demand']}। क्या आप इसे बेचना चाहते हैं, भाव देखना चाहते हैं या गुणवत्ता जांचना चाहते हैं?"
        else:
            reply = f"Here is the status for {crop_name_en}: Trading at {crop_info['price_range']} ({crop_info['mandi_price']}) with {crop_info['demand']}. Would you like to list a batch to sell, check buyer demand, or run an AI quality scan?"

    return jsonify({
        "success": True,
        "reply": reply,
        "language": lang,
        "action": action,
        "product_name": crop_name_en
    }), 200

