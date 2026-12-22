import os
import json
from datetime import datetime, date, timedelta
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models.schema import (
    db, User, Product, HarvestPrediction, WasteRecoveryRecommendation,
    FarmSimulationResult, UnsoldStockMatch, ProductQualityReport,
    BuyerIntentScore, Conversation, Message
)
from services.advanced_ai_service import (
    predict_harvest_timing, analyze_waste_recovery,
    run_farm_simulation, generate_unsold_stock_matches,
    estimate_quality_and_fair_price, seed_advanced_ai_data,
    CROP_AGRONOMY, TOP_INTERESTED_BUYERS
)

advanced_ai_bp = Blueprint('advanced_ai_module', __name__)

@advanced_ai_bp.before_app_request
def ensure_tables_seeded():
    try:
        seed_advanced_ai_data()
    except Exception:
        pass

# ============================================================
# 1. SMART HARVEST TIMING ENDPOINTS
# ============================================================

@advanced_ai_bp.route('/harvest/predictions', methods=['GET'])
def get_harvest_predictions():
    """Returns saved harvest predictions."""
    try:
        predictions = HarvestPrediction.query.order_by(HarvestPrediction.created_at.desc()).all()
        return jsonify({
            'success': True,
            'count': len(predictions),
            'predictions': [p.to_dict() for p in predictions]
        }), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@advanced_ai_bp.route('/harvest/predict', methods=['POST'])
def run_harvest_prediction():
    """Calculates harvest window, readiness, and recommended listing timing."""
    try:
        data = request.get_json(silent=True) or {}
        crop_name = data.get('crop_name') or data.get('product_name') or 'Banana'
        variety = data.get('variety') or data.get('crop_variety')
        stage = data.get('stage') or data.get('current_stage') or 'maturation'
        location = data.get('location') or 'Pollachi, Coimbatore'
        area_acres = float(data.get('area_acres') or data.get('cultivation_area') or 1.0)

        planting_date_str = data.get('planting_date')
        if planting_date_str:
            try:
                planting_date_obj = datetime.strptime(planting_date_str, '%Y-%m-%d').date()
            except ValueError:
                planting_date_obj = date.today() - timedelta(days=60)
        else:
            planting_date_obj = date.today() - timedelta(days=60)

        pred = predict_harvest_timing(
            crop_name=crop_name,
            planting_date_obj=planting_date_obj,
            variety=variety,
            current_stage=stage,
            location=location,
            area_acres=area_acres
        )

        # Save to database
        db_rec = HarvestPrediction(
            producer_id=data.get('producer_id', 15),
            crop_name=pred['crop_name'],
            crop_variety=pred['crop_variety'],
            planting_date=pred['planting_date'],
            current_stage=pred['current_stage'],
            estimated_harvest_start=pred['estimated_harvest_start'],
            estimated_harvest_end=pred['estimated_harvest_end'],
            maturity_percentage=pred['maturity_percentage'],
            harvest_readiness=pred['harvest_readiness'],
            recommended_listing_date=pred['recommended_listing_date'],
            expected_yield_kg=pred['expected_yield_kg'],
            expected_demand=pred['expected_demand'],
            weather_summary=pred['weather_summary'],
            confidence=pred['confidence'],
            location=pred['location'],
            status='active'
        )
        db.session.add(db_rec)
        db.session.commit()

        return jsonify({
            'success': True,
            'prediction': db_rec.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500

@advanced_ai_bp.route('/harvest/upcoming', methods=['GET'])
def get_upcoming_harvests():
    """Buyer discovery endpoint: lists upcoming harvests across Tamil Nadu."""
    try:
        crop_filter = request.args.get('crop', '').strip().lower()
        location_filter = request.args.get('location', '').strip().lower()

        query = HarvestPrediction.query.filter_by(status='active')
        if crop_filter:
            query = query.filter(HarvestPrediction.crop_name.ilike(f'%{crop_filter}%'))
        if location_filter:
            query = query.filter(HarvestPrediction.location.ilike(f'%{location_filter}%'))

        results = query.order_by(HarvestPrediction.estimated_harvest_start.asc()).all()
        return jsonify({
            'success': True,
            'count': len(results),
            'upcoming_harvests': [p.to_dict() for p in results]
        }), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

# ============================================================
# 2. CROP WASTE-TO-PROFIT ENDPOINTS
# ============================================================

@advanced_ai_bp.route('/waste/analyze', methods=['POST'])
def analyze_waste():
    """Analyzes surplus or sub-grade produce and returns recovery solutions."""
    try:
        data = request.get_json(silent=True) or {}
        product_name = data.get('product_name') or 'Tomato'
        quantity = float(data.get('quantity') or 500.0)
        quality_grade = data.get('quality_grade') or 'Grade B (Lower Quality)'
        storage_condition = data.get('storage_condition') or 'Ambient Room Storage'

        analysis = analyze_waste_recovery(
            product_name=product_name,
            quantity=quantity,
            quality_grade=quality_grade,
            storage_condition=storage_condition
        )

        # Save recommendation
        rec = WasteRecoveryRecommendation(
            producer_id=data.get('producer_id', 15),
            product_name=analysis['product_name'],
            quantity=analysis['quantity'],
            unit=analysis['unit'],
            quality_grade=analysis['quality_grade'],
            storage_condition=analysis['storage_condition'],
            primary_recovery_option=analysis['primary_recovery_option'],
            estimated_recovery_rate_min=analysis['estimated_recovery_rate_min'],
            estimated_recovery_rate_max=analysis['estimated_recovery_rate_max'],
            estimated_recovery_value=analysis['estimated_recovery_value'],
            target_processor_type=analysis['target_processor_type'],
            confidence=analysis['confidence'],
            alternative_options_json=json.dumps(analysis['alternative_options']),
            potential_buyers_json=json.dumps(analysis['potential_buyers']),
            market_listing_created=False
        )
        db.session.add(rec)
        db.session.commit()

        return jsonify({
            'success': True,
            'waste_analysis': rec.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500

@advanced_ai_bp.route('/waste/recommendations', methods=['GET'])
def get_waste_recommendations():
    """Returns saved waste-to-profit recommendations."""
    try:
        records = WasteRecoveryRecommendation.query.order_by(WasteRecoveryRecommendation.created_at.desc()).all()
        return jsonify({
            'success': True,
            'count': len(records),
            'recommendations': [r.to_dict() for r in records]
        }), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@advanced_ai_bp.route('/waste/surplus-marketplace', methods=['GET'])
def get_surplus_marketplace():
    """Buyer discovery endpoint: lists surplus produce available for processing."""
    try:
        records = WasteRecoveryRecommendation.query.order_by(WasteRecoveryRecommendation.created_at.desc()).all()
        return jsonify({
            'success': True,
            'count': len(records),
            'surplus_lots': [r.to_dict() for r in records]
        }), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

# ============================================================
# 3. WHAT-IF FARM SIMULATOR ENDPOINTS
# ============================================================

@advanced_ai_bp.route('/simulator/run', methods=['POST'])
def run_simulator():
    """Executes multi-scenario farm sensitivity simulation."""
    try:
        data = request.get_json(silent=True) or {}
        crop_name = data.get('crop_name') or 'Tomato'
        area_acres = float(data.get('cultivation_area_acres') or data.get('area_acres') or 1.0)
        yield_kg = float(data.get('production_quantity_kg')) if data.get('production_quantity_kg') else None
        cost_total = float(data.get('cultivation_cost_total')) if data.get('cultivation_cost_total') else None
        price_kg = float(data.get('expected_selling_price_per_kg')) if data.get('expected_selling_price_per_kg') else None
        location = data.get('market_location') or 'Coimbatore APMC Mandi'
        user_role = data.get('user_role') or 'producer'

        sim = run_farm_simulation(
            crop_name=crop_name,
            area_acres=area_acres,
            expected_yield_kg=yield_kg,
            cultivation_cost_total=cost_total,
            expected_price_kg=price_kg,
            market_location=location
        )

        try:
            pct_val = float(str(sim.get('best_scenario_profit_pct', '24')).replace('+', '').replace('%', '').strip())
        except Exception:
            pct_val = 24.0

        db_rec = FarmSimulationResult(
            user_id=data.get('user_id', 15),
            user_role=user_role,
            crop_name=sim['crop_name'],
            cultivation_area_acres=sim['cultivation_area_acres'],
            production_quantity_kg=sim['production_quantity_kg'],
            cultivation_cost_total=sim['cultivation_cost_total'],
            expected_selling_price_per_kg=sim['expected_selling_price_per_kg'],
            market_location=sim['market_location'],
            baseline_revenue=sim['baseline_revenue'],
            baseline_profit=sim['baseline_profit'],
            break_even_price=sim['break_even_price'],
            best_scenario=sim['best_scenario'],
            best_scenario_profit_pct=pct_val,
            risk_level=sim['risk_level'],
            scenarios_json=json.dumps(sim['scenarios'])
        )
        db.session.add(db_rec)
        db.session.commit()

        return jsonify({
            'success': True,
            'simulation': db_rec.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500

@advanced_ai_bp.route('/simulator/history', methods=['GET'])
def get_simulation_history():
    """Returns past farm simulations."""
    try:
        sims = FarmSimulationResult.query.order_by(FarmSimulationResult.created_at.desc()).limit(15).all()
        return jsonify({
            'success': True,
            'count': len(sims),
            'simulations': [s.to_dict() for s in sims]
        }), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@advanced_ai_bp.route('/simulator/benchmarks', methods=['GET'])
def get_crop_benchmarks():
    """Returns baseline agronomic and cultivation cost benchmarks."""
    return jsonify({
        'success': True,
        'crops': CROP_AGRONOMY
    }), 200

# ============================================================
# 4. UNSOLD STOCK RESCUE ENDPOINTS
# ============================================================

@advanced_ai_bp.route('/stock/unsold', methods=['GET'])
def get_unsold_stock():
    """Returns active unsold stock listings needing rescue."""
    try:
        matches = UnsoldStockMatch.query.filter_by(status='active').order_by(UnsoldStockMatch.created_at.desc()).all()
        return jsonify({
            'success': True,
            'count': len(matches),
            'unsold_stock': [m.to_dict() for m in matches]
        }), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@advanced_ai_bp.route('/stock/matches', methods=['GET'])
def get_stock_matches():
    """Returns matched potential buyers and alternative processors."""
    crop = request.args.get('crop', 'Mango')
    qty = float(request.args.get('quantity', 500.0))
    price = float(request.args.get('price', 24.0))

    match_res = generate_unsold_stock_matches(crop, qty, price)
    return jsonify({
        'success': True,
        'matches': match_res
    }), 200

@advanced_ai_bp.route('/stock/matches/<int:match_id>/contact', methods=['POST'])
def contact_matched_buyer(match_id):
    """Initiates direct chat outreach to the matched buyer through the existing chat system."""
    try:
        data = request.get_json(silent=True) or {}
        buyer_id = data.get('buyer_id', 32)
        producer_id = data.get('producer_id', 15)
        product_id = data.get('product_id', 1)
        message_text = data.get('message', 'Hello! We have verified surplus produce ready for direct pickup at a special rescue discount.')

        # Ensure conversation exists
        conv = Conversation.query.filter_by(producer_id=producer_id, buyer_id=buyer_id).first()
        if not conv:
            conv = Conversation(
                producer_id=producer_id,
                buyer_id=buyer_id,
                product_id=product_id
            )
            db.session.add(conv)
            db.session.flush()

        # Add message
        msg = Message(
            conversation_id=conv.id,
            sender_id=producer_id,
            sender_role='producer',
            message=message_text,
            message_type='text'
        )
        db.session.add(msg)
        db.session.commit()

        return jsonify({
            'success': True,
            'conversation_id': conv.id,
            'message_id': msg.id,
            'note': 'Direct chat initialized with buyer.'
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500

# ============================================================
# 5. AUTO QUALITY GRADING & FAIR PRICE ENDPOINTS
# ============================================================

@advanced_ai_bp.route('/quality/grade', methods=['POST'])
def grade_produce():
    """Performs optical parameter evaluation and indicative fair price range estimation."""
    try:
        data = request.get_json(silent=True) or {}
        crop_name = data.get('crop_name') or 'Tomato'
        image_url = data.get('image_url')

        res = estimate_quality_and_fair_price(crop_name, image_url)

        # Save quality report
        report = ProductQualityReport(
            producer_id=data.get('producer_id', 15),
            product_id=data.get('product_id'),
            crop_name=res['crop_name'],
            grade=res['grade'],
            confidence=res['confidence'],
            size_score=res['size_score'],
            size_status=res['size_status'],
            appearance_score=res['appearance_score'],
            appearance_status=res['appearance_status'],
            defect_percentage=res['defect_percentage'],
            defect_status=res['defect_status'],
            fair_price_min=res['fair_price_min'],
            fair_price_max=res['fair_price_max'],
            unit=res['unit'],
            image_url=res['image_url'],
            verified_by_ai=True
        )
        db.session.add(report)
        db.session.commit()

        return jsonify({
            'success': True,
            'quality_report': report.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500

@advanced_ai_bp.route('/quality/reports', methods=['GET'])
def get_quality_reports():
    """Returns verified quality reports."""
    try:
        reports = ProductQualityReport.query.order_by(ProductQualityReport.created_at.desc()).all()
        return jsonify({
            'success': True,
            'count': len(reports),
            'reports': [r.to_dict() for r in reports]
        }), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@advanced_ai_bp.route('/quality/reports/<int:rep_id>', methods=['GET'])
def get_single_quality_report(rep_id):
    """Returns a specific quality report certificate."""
    try:
        rep = ProductQualityReport.query.get(rep_id)
        if not rep:
            return jsonify({'success': False, 'message': 'Report not found'}), 404
        return jsonify({
            'success': True,
            'report': rep.to_dict()
        }), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

# ============================================================
# 6. BUYER INTENT & PURCHASE PREDICTION ENDPOINTS
# ============================================================

@advanced_ai_bp.route('/buyer-intent/insights', methods=['GET'])
def get_buyer_intent_insights():
    """Producer view: identifies products with high intent and top interested buyers."""
    try:
        intent_scores = BuyerIntentScore.query.order_by(BuyerIntentScore.growth_velocity_pct.desc()).all()
        return jsonify({
            'success': True,
            'intent_insights': [s.to_dict() for s in intent_scores],
            'top_interested_buyers': TOP_INTERESTED_BUYERS,
            'smart_recommendations': {
                'for_producers': [
                    'List fresh vegetable and banana crates with high intent to capture active retail bidding.',
                    'Directly reach out to the 3 verified commercial buyers with matching quantity demand.',
                    'Adjust harvest crate preparation 3-4 days ahead of weekend mandi procurement peak.'
                ],
                'for_buyers': [
                    'Forward book farm-gate contracts with verified Pollachi & Nilgiris producers.',
                    'Procure high-intent vegetables in bulk to lock in favorable spot rates.',
                    'Plan institutional deliveries early before festival rate surges.'
                ]
            }
        }), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@advanced_ai_bp.route('/buyer-intent/recommendations', methods=['GET'])
def get_buyer_recommendations():
    """Buyer view: personalized product and producer suggestions."""
    return jsonify({
        'success': True,
        'trending_categories': [
            {'category': 'Fresh Vegetables', 'velocity': '+72%', 'urgency': 'High'},
            {'category': 'Robusta Banana', 'velocity': '+45%', 'urgency': 'Medium'},
            {'category': 'Hybrid Tomato', 'velocity': '+38%', 'urgency': 'Medium'},
            {'category': 'Ooty Carrot', 'velocity': '+28%', 'urgency': 'Medium'}
        ],
        'suggested_producers': [
            {'id': 15, 'name': 'Jayaraj', 'location': 'Pollachi, Coimbatore', 'rating': 4.9, 'produce': 'Banana & Beetroot'},
            {'id': 16, 'name': 'Kumar', 'location': 'Oddanchatram, Dindigul', 'rating': 4.7, 'produce': 'Tomato & Brinjal'},
            {'id': 17, 'name': 'Ravi', 'location': 'Mettupalayam, Nilgiris', 'rating': 4.8, 'produce': 'Carrot & Potato'}
        ]
    }), 200

@advanced_ai_bp.route('/buyer-intent/potential-buyers', methods=['GET'])
def get_potential_buyers():
    """Returns verified potential buyers for a specific produce."""
    crop = request.args.get('crop', '').strip().lower()
    return jsonify({
        'success': True,
        'buyers': TOP_INTERESTED_BUYERS
    }), 200
