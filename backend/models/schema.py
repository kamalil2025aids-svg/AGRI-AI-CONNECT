from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

# Models
class User(db.Model):
    __tablename__ = 'users'
    id = db.Column(db.Integer, primary_key=True)
    mobile = db.Column(db.String(20), unique=True, nullable=False)
    role = db.Column(db.Enum('producer', 'buyer', 'admin'), nullable=False)
    password_hash = db.Column(db.String(255))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Category(db.Model):
    __tablename__ = 'categories'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    emoji = db.Column(db.String(50))
    description = db.Column(db.Text)

class Product(db.Model):
    __tablename__ = 'products'
    id = db.Column(db.Integer, primary_key=True)
    category_id = db.Column(db.Integer, db.ForeignKey('categories.id'))
    producer_id = db.Column(db.Integer, db.ForeignKey('users.id'))
    name = db.Column(db.String(255), nullable=False)
    quantity = db.Column(db.Integer)
    total_quantity = db.Column(db.Float, default=20.0)
    available_quantity = db.Column(db.Float, default=20.0)
    sold_quantity = db.Column(db.Float, default=0.0)
    unit = db.Column(db.String(20), default='kg')
    emoji = db.Column(db.String(10), default='🌱')
    price = db.Column(db.Numeric(10, 2))
    location = db.Column(db.String(255))
    harvest_date = db.Column(db.Date)
    freshness = db.Column(db.String(50))
    status = db.Column(db.String(50))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        avail = self.available_quantity if self.available_quantity is not None else float(self.quantity or 20)
        tot = self.total_quantity if self.total_quantity is not None else float(self.quantity or 20)
        sold = self.sold_quantity if self.sold_quantity is not None else 0.0
        stock_status = 'out_of_stock' if avail <= 0 else ('low_stock' if avail <= 5 else 'in_stock')
        return {
            'id': self.id,
            'name': self.name,
            'emoji': self.emoji or '🌱',
            'total_quantity': tot,
            'available_quantity': avail,
            'sold_quantity': sold,
            'unit': self.unit or 'kg',
            'price': float(self.price or 28.0),
            'location': self.location or 'Pollachi, Coimbatore',
            'status': stock_status,
            'freshness': self.freshness or 'Grade A',
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class Conversation(db.Model):
    __tablename__ = 'conversations'
    id = db.Column(db.Integer, primary_key=True)
    producer_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    buyer_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    product_id = db.Column(db.Integer, db.ForeignKey('products.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    __table_args__ = (db.UniqueConstraint('producer_id', 'buyer_id', 'product_id', name='unique_conversation'),)

class Message(db.Model):
    __tablename__ = 'messages'
    id = db.Column(db.Integer, primary_key=True)
    conversation_id = db.Column(db.Integer, db.ForeignKey('conversations.id'), nullable=False)
    sender_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    sender_role = db.Column(db.Enum('producer', 'buyer'), nullable=False)
    message = db.Column(db.Text, nullable=False)
    message_type = db.Column(db.String(20), default='text')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    is_read = db.Column(db.Boolean, default=False)

class QualityAnalysis(db.Model):
    __tablename__ = 'quality_analyses'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)
    image_reference = db.Column(db.String(500), nullable=True)
    detected_product = db.Column(db.String(100), nullable=False)
    confidence = db.Column(db.Float, nullable=False)
    quality_grade = db.Column(db.String(50), nullable=True)
    freshness_status = db.Column(db.String(100), nullable=True)
    visible_defects = db.Column(db.Text, nullable=True)
    ripeness_status = db.Column(db.String(100), nullable=True)
    estimated_quality_score = db.Column(db.Float, nullable=True)
    colour_analysis = db.Column(db.Text, nullable=True)
    price_recommendation = db.Column(db.Text, nullable=True)
    model_version = db.Column(db.String(100), default='agri-universal-v2.1')
    prediction_details = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        import json
        c_analysis = None
        p_rec = None
        if self.colour_analysis:
            try:
                c_analysis = json.loads(self.colour_analysis)
            except Exception:
                c_analysis = self.colour_analysis
        if self.price_recommendation:
            try:
                p_rec = json.loads(self.price_recommendation)
            except Exception:
                p_rec = self.price_recommendation

        return {
            'id': self.id,
            'user_id': self.user_id,
            'image_reference': self.image_reference,
            'detected_product': self.detected_product,
            'confidence': self.confidence,
            'quality_grade': self.quality_grade,
            'freshness_status': self.freshness_status,
            'visible_defects': self.visible_defects,
            'ripeness_status': self.ripeness_status,
            'estimated_quality_score': self.estimated_quality_score,
            'colour_analysis': c_analysis,
            'price_recommendation': p_rec,
            'model_version': self.model_version,
            'prediction_details': self.prediction_details,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class FestivalEvent(db.Model):
    __tablename__ = 'festival_events'
    id = db.Column(db.Integer, primary_key=True)
    festival_name = db.Column(db.String(150), nullable=False)
    festival_date = db.Column(db.Date, nullable=False)
    region = db.Column(db.String(100), default='All India')
    state = db.Column(db.String(100), default='All')
    district = db.Column(db.String(100), default='All')
    festival_category = db.Column(db.String(50), default='Religious')  # National, Religious, Regional, Agricultural
    description = db.Column(db.Text, nullable=True)
    source = db.Column(db.String(100), default='Official Gazette / APMC Board')
    verification_status = db.Column(db.String(50), default='verified')  # verified, unverified, auto-synced
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    products = db.relationship('FestivalProductMapping', backref='festival', cascade='all, delete-orphan', lazy=True)
    forecasts = db.relationship('FestivalDemandForecast', backref='festival', cascade='all, delete-orphan', lazy=True)
    alerts = db.relationship('FestivalAlert', backref='festival', cascade='all, delete-orphan', lazy=True)

    def days_remaining(self, from_date=None):
        from datetime import date
        ref_date = from_date or date.today()
        diff = (self.festival_date - ref_date).days
        return diff

    def countdown_text(self, from_date=None):
        diff = self.days_remaining(from_date)
        if diff < 0:
            return "Festival completed"
        elif diff == 0:
            return "Today"
        elif diff == 1:
            return "Tomorrow"
        else:
            return f"{diff} days remaining"

    def to_dict(self, from_date=None):
        return {
            'id': self.id,
            'festival_name': self.festival_name,
            'festival_date': self.festival_date.isoformat() if self.festival_date else None,
            'region': self.region,
            'state': self.state,
            'district': self.district,
            'festival_category': self.festival_category,
            'description': self.description,
            'source': self.source,
            'verification_status': self.verification_status,
            'days_remaining': self.days_remaining(from_date),
            'countdown_text': self.countdown_text(from_date),
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

class FestivalProductMapping(db.Model):
    __tablename__ = 'festival_product_mapping'
    id = db.Column(db.Integer, primary_key=True)
    festival_id = db.Column(db.Integer, db.ForeignKey('festival_events.id', ondelete='CASCADE'), nullable=False)
    product_id = db.Column(db.Integer, db.ForeignKey('products.id', ondelete='SET NULL'), nullable=True)
    product_name = db.Column(db.String(100), nullable=False)
    region = db.Column(db.String(100), default='All')
    relevance_score = db.Column(db.Float, default=1.0)
    evidence_source = db.Column(db.String(255), default='APMC Historical Procurement Index')

    def to_dict(self):
        return {
            'id': self.id,
            'festival_id': self.festival_id,
            'product_id': self.product_id,
            'product_name': self.product_name,
            'region': self.region,
            'relevance_score': self.relevance_score,
            'evidence_source': self.evidence_source
        }

class FestivalDemandForecast(db.Model):
    __tablename__ = 'festival_demand_forecasts'
    id = db.Column(db.Integer, primary_key=True)
    festival_id = db.Column(db.Integer, db.ForeignKey('festival_events.id', ondelete='CASCADE'), nullable=False)
    product_name = db.Column(db.String(100), nullable=False)
    location = db.Column(db.String(150), default='All India')
    baseline_demand = db.Column(db.Float, nullable=False)
    predicted_demand = db.Column(db.Float, nullable=False)
    percentage_change = db.Column(db.Float, nullable=False)
    predicted_price = db.Column(db.Float, nullable=False)
    confidence = db.Column(db.Float, default=0.88)
    model_version = db.Column(db.String(100), default='prophet-xgb-festival-v2.0')
    forecast_date = db.Column(db.Date, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'festival_id': self.festival_id,
            'festival_name': self.festival.festival_name if self.festival else None,
            'product_name': self.product_name,
            'location': self.location,
            'baseline_demand': round(self.baseline_demand, 2),
            'predicted_demand': round(self.predicted_demand, 2),
            'percentage_change': round(self.percentage_change, 2),
            'predicted_price': round(self.predicted_price, 2),
            'confidence': round(self.confidence, 2),
            'model_version': self.model_version,
            'forecast_date': self.forecast_date.isoformat() if self.forecast_date else None,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class FestivalAlertPreference(db.Model):
    __tablename__ = 'festival_alert_preferences'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, unique=True)
    festival_alerts_enabled = db.Column(db.Boolean, default=True)
    product_alerts_enabled = db.Column(db.Boolean, default=True)
    price_alerts_enabled = db.Column(db.Boolean, default=True)

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'festival_alerts_enabled': self.festival_alerts_enabled,
            'product_alerts_enabled': self.product_alerts_enabled,
            'price_alerts_enabled': self.price_alerts_enabled
        }

class FestivalAlert(db.Model):
    __tablename__ = 'festival_alerts'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    user_role = db.Column(db.String(20), nullable=False)  # producer, buyer
    festival_id = db.Column(db.Integer, db.ForeignKey('festival_events.id', ondelete='CASCADE'), nullable=False)
    product_name = db.Column(db.String(100), nullable=False)
    title = db.Column(db.String(255), nullable=False)
    message = db.Column(db.Text, nullable=False)
    demand_impact = db.Column(db.String(50), default='High')
    confidence = db.Column(db.Float, default=0.90)
    read_status = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'user_role': self.user_role,
            'festival_id': self.festival_id,
            'festival_name': self.festival.festival_name if self.festival else None,
            'product_name': self.product_name,
            'title': self.title,
            'message': self.message,
            'demand_impact': self.demand_impact,
            'confidence': round(self.confidence, 2),
            'read_status': self.read_status,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

# ==========================================
# 6 ADVANCED AI FEATURE MODELS
# ==========================================

class HarvestPrediction(db.Model):
    __tablename__ = 'harvest_predictions'
    id = db.Column(db.Integer, primary_key=True)
    producer_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=True)
    crop_name = db.Column(db.String(100), nullable=False)
    crop_variety = db.Column(db.String(100), default='Standard')
    planting_date = db.Column(db.Date, nullable=False)
    current_stage = db.Column(db.String(50), default='maturation')
    estimated_harvest_start = db.Column(db.Date, nullable=False)
    estimated_harvest_end = db.Column(db.Date, nullable=False)
    maturity_percentage = db.Column(db.Float, default=75.0)
    harvest_readiness = db.Column(db.String(100), default='Optimal Harvest Window Approaching')
    recommended_listing_date = db.Column(db.Date, nullable=True)
    expected_yield_kg = db.Column(db.Float, default=500.0)
    expected_demand = db.Column(db.String(50), default='High')
    weather_summary = db.Column(db.String(255), default='28°C · Partly Cloudy')
    confidence = db.Column(db.Float, default=0.87)
    location = db.Column(db.String(150), default='Coimbatore, Tamil Nadu')
    status = db.Column(db.String(50), default='active')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        from datetime import date
        today = date.today()
        days_to_start = (self.estimated_harvest_start - today).days if self.estimated_harvest_start else 0
        days_to_end = (self.estimated_harvest_end - today).days if self.estimated_harvest_end else 0
        return {
            'id': self.id,
            'producer_id': self.producer_id,
            'crop_name': self.crop_name,
            'crop_variety': self.crop_variety,
            'planting_date': self.planting_date.isoformat() if self.planting_date else None,
            'current_stage': self.current_stage,
            'estimated_harvest_start': self.estimated_harvest_start.isoformat() if self.estimated_harvest_start else None,
            'estimated_harvest_end': self.estimated_harvest_end.isoformat() if self.estimated_harvest_end else None,
            'maturity_percentage': round(self.maturity_percentage, 1),
            'harvest_readiness': self.harvest_readiness,
            'recommended_listing_date': self.recommended_listing_date.isoformat() if self.recommended_listing_date else None,
            'expected_yield_kg': self.expected_yield_kg,
            'expected_demand': self.expected_demand,
            'weather_summary': self.weather_summary,
            'confidence': round(self.confidence, 2),
            'location': self.location,
            'days_remaining_range': f"{max(0, days_to_start)}–{max(0, days_to_end)} days",
            'status': self.status,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class WasteRecoveryRecommendation(db.Model):
    __tablename__ = 'waste_recovery_recommendations'
    id = db.Column(db.Integer, primary_key=True)
    producer_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=True)
    product_name = db.Column(db.String(100), nullable=False)
    quantity = db.Column(db.Float, default=500.0)
    unit = db.Column(db.String(20), default='kg')
    quality_grade = db.Column(db.String(50), default='Grade B (Lower Quality)')
    storage_condition = db.Column(db.String(100), default='Ambient Room Storage')
    primary_recovery_option = db.Column(db.String(100), default='Tomato Sauce / Puree (Processing)')
    estimated_recovery_rate_min = db.Column(db.Float, default=12.0)
    estimated_recovery_rate_max = db.Column(db.Float, default=18.0)
    estimated_recovery_value = db.Column(db.Float, default=7500.0)
    target_processor_type = db.Column(db.String(100), default='Food Processing Units')
    confidence = db.Column(db.Float, default=0.82)
    alternative_options_json = db.Column(db.Text, nullable=True)
    potential_buyers_json = db.Column(db.Text, nullable=True)
    market_listing_created = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        import json
        alt_options = []
        buyers = []
        if self.alternative_options_json:
            try:
                alt_options = json.loads(self.alternative_options_json)
            except Exception:
                alt_options = []
        if self.potential_buyers_json:
            try:
                buyers = json.loads(self.potential_buyers_json)
            except Exception:
                buyers = []
        return {
            'id': self.id,
            'producer_id': self.producer_id,
            'product_name': self.product_name,
            'quantity': self.quantity,
            'unit': self.unit,
            'quality_grade': self.quality_grade,
            'storage_condition': self.storage_condition,
            'primary_recovery_option': self.primary_recovery_option,
            'estimated_recovery_range': f"₹{int(self.estimated_recovery_rate_min)} – {int(self.estimated_recovery_rate_max)} / {self.unit}",
            'estimated_recovery_value': round(self.estimated_recovery_value, 2),
            'target_processor_type': self.target_processor_type,
            'confidence': round(self.confidence, 2),
            'alternative_options': alt_options,
            'potential_buyers': buyers,
            'market_listing_created': self.market_listing_created,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class FarmSimulationResult(db.Model):
    __tablename__ = 'farm_simulation_results'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=True)
    user_role = db.Column(db.String(20), default='producer')
    crop_name = db.Column(db.String(100), nullable=False)
    cultivation_area_acres = db.Column(db.Float, default=1.0)
    production_quantity_kg = db.Column(db.Float, default=8000.0)
    cultivation_cost_total = db.Column(db.Float, default=65000.0)
    expected_selling_price_per_kg = db.Column(db.Float, default=24.0)
    market_location = db.Column(db.String(150), default='Coimbatore APMC Mandi')
    baseline_revenue = db.Column(db.Float, default=192000.0)
    baseline_profit = db.Column(db.Float, default=127000.0)
    break_even_price = db.Column(db.Float, default=8.125)
    best_scenario = db.Column(db.String(100), default='Higher Yield (+20%)')
    best_scenario_profit_pct = db.Column(db.Float, default=24.0)
    risk_level = db.Column(db.String(50), default='Low')
    scenarios_json = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        import json
        scenarios = []
        if self.scenarios_json:
            try:
                scenarios = json.loads(self.scenarios_json)
            except Exception:
                scenarios = []
        return {
            'id': self.id,
            'user_id': self.user_id,
            'user_role': self.user_role,
            'crop_name': self.crop_name,
            'cultivation_area_acres': self.cultivation_area_acres,
            'production_quantity_kg': self.production_quantity_kg,
            'cultivation_cost_total': self.cultivation_cost_total,
            'expected_selling_price_per_kg': self.expected_selling_price_per_kg,
            'market_location': self.market_location,
            'baseline_revenue': round(self.baseline_revenue, 2),
            'baseline_profit': round(self.baseline_profit, 2),
            'break_even_price': round(self.break_even_price, 2),
            'best_scenario': self.best_scenario,
            'best_scenario_profit_pct': self.best_scenario_profit_pct,
            'risk_level': self.risk_level,
            'scenarios': scenarios,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class UnsoldStockMatch(db.Model):
    __tablename__ = 'unsold_stock_matches'
    id = db.Column(db.Integer, primary_key=True)
    producer_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=True)
    product_id = db.Column(db.Integer, db.ForeignKey('products.id', ondelete='CASCADE'), nullable=True)
    crop_name = db.Column(db.String(100), nullable=False)
    grade = db.Column(db.String(50), default='Grade B')
    quantity = db.Column(db.Float, default=500.0)
    unit = db.Column(db.String(20), default='kg')
    location = db.Column(db.String(150), default='Coimbatore, Tamil Nadu')
    original_price = db.Column(db.Float, default=24.0)
    asking_price = db.Column(db.Float, default=18.0)
    shelf_life_days_left = db.Column(db.Integer, default=3)
    matching_buyers_json = db.Column(db.Text, nullable=True)
    recommended_actions_json = db.Column(db.Text, nullable=True)
    status = db.Column(db.String(50), default='active')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        import json
        buyers = []
        actions = []
        if self.matching_buyers_json:
            try:
                buyers = json.loads(self.matching_buyers_json)
            except Exception:
                buyers = []
        if self.recommended_actions_json:
            try:
                actions = json.loads(self.recommended_actions_json)
            except Exception:
                actions = []
        return {
            'id': self.id,
            'producer_id': self.producer_id,
            'product_id': self.product_id,
            'crop_name': self.crop_name,
            'grade': self.grade,
            'quantity': self.quantity,
            'unit': self.unit,
            'location': self.location,
            'original_price': self.original_price,
            'asking_price': self.asking_price,
            'shelf_life_days_left': self.shelf_life_days_left,
            'matching_buyers': buyers,
            'recommended_actions': actions,
            'status': self.status,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class ProductQualityReport(db.Model):
    __tablename__ = 'product_quality_reports'
    id = db.Column(db.Integer, primary_key=True)
    producer_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=True)
    product_id = db.Column(db.Integer, db.ForeignKey('products.id', ondelete='SET NULL'), nullable=True)
    crop_name = db.Column(db.String(100), nullable=False)
    grade = db.Column(db.String(20), default='Grade A')
    confidence = db.Column(db.Float, default=0.84)
    size_score = db.Column(db.Float, default=92.0)
    size_status = db.Column(db.String(50), default='Good (Uniform 65-75mm)')
    appearance_score = db.Column(db.Float, default=88.0)
    appearance_status = db.Column(db.String(50), default='Good (Natural Bloom)')
    defect_percentage = db.Column(db.Float, default=5.0)
    defect_status = db.Column(db.String(100), default='5% Minor (No rot or deep bruising)')
    fair_price_min = db.Column(db.Float, default=18.0)
    fair_price_max = db.Column(db.Float, default=24.0)
    unit = db.Column(db.String(20), default='kg')
    image_url = db.Column(db.String(500), nullable=True)
    verified_by_ai = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'producer_id': self.producer_id,
            'product_id': self.product_id,
            'crop_name': self.crop_name,
            'grade': self.grade,
            'confidence': round(self.confidence, 2),
            'size_score': self.size_score,
            'size_status': self.size_status,
            'appearance_score': self.appearance_score,
            'appearance_status': self.appearance_status,
            'defect_percentage': self.defect_percentage,
            'defect_status': self.defect_status,
            'estimated_price_range': f"₹{int(self.fair_price_min)} – {int(self.fair_price_max)} / {self.unit}",
            'fair_price_min': self.fair_price_min,
            'fair_price_max': self.fair_price_max,
            'unit': self.unit,
            'image_url': self.image_url,
            'verified_by_ai': self.verified_by_ai,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class BuyerIntentScore(db.Model):
    __tablename__ = 'buyer_intent_scores'
    id = db.Column(db.Integer, primary_key=True)
    buyer_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=True)
    crop_name = db.Column(db.String(100), nullable=False)
    category = db.Column(db.String(50), default='Vegetables')
    intent_level = db.Column(db.String(50), default='High Intent')
    growth_velocity_pct = db.Column(db.Float, default=72.0)
    volume_requirement = db.Column(db.String(100), default='2 tons')
    buyer_type = db.Column(db.String(100), default='Hotel Chain')
    location = db.Column(db.String(150), default='Coimbatore, Tamil Nadu')
    last_activity_type = db.Column(db.String(50), default='search')
    recommendation_for_producer = db.Column(db.String(255), default='List products with high intent to capture surging procurement window.')
    recommendation_for_buyer = db.Column(db.String(255), default='Forward contract with local producers to lock in spot rates before festive peak.')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'buyer_id': self.buyer_id,
            'crop_name': self.crop_name,
            'category': self.category,
            'intent_level': self.intent_level,
            'growth_velocity_pct': f"+{int(self.growth_velocity_pct)}%" if self.growth_velocity_pct > 0 else f"{int(self.growth_velocity_pct)}%",
            'growth_velocity_num': self.growth_velocity_pct,
            'volume_requirement': self.volume_requirement,
            'buyer_type': self.buyer_type,
            'location': self.location,
            'last_activity_type': self.last_activity_type,
            'recommendation_for_producer': self.recommendation_for_producer,
            'recommendation_for_buyer': self.recommendation_for_buyer,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class InventoryOrder(db.Model):
    __tablename__ = 'inventory_orders'
    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.String(100), unique=True, nullable=False)
    product_id = db.Column(db.Integer, db.ForeignKey('products.id', ondelete='SET NULL'), nullable=True)
    product_name = db.Column(db.String(255), nullable=False)
    buyer_name = db.Column(db.String(255), default='Buyer A')
    seller_name = db.Column(db.String(255), default='Jayaraj (Pollachi)')
    quantity = db.Column(db.Float, nullable=False)
    unit = db.Column(db.String(20), default='kg')
    price_per_unit = db.Column(db.Float, default=28.0)
    total_amount = db.Column(db.Float, default=140.0)
    status = db.Column(db.String(50), default='confirmed')  # confirmed, cancelled, completed
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'order_id': self.order_id,
            'product_id': self.product_id,
            'product_name': self.product_name,
            'buyer_name': self.buyer_name,
            'seller_name': self.seller_name,
            'quantity': self.quantity,
            'unit': self.unit,
            'price_per_unit': self.price_per_unit,
            'total_amount': self.total_amount,
            'status': self.status,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }




