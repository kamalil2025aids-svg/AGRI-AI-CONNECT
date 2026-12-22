import os
import uuid
import json
import base64
from datetime import datetime
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models.schema import db, QualityAnalysis
from services.crop_detector import classify_crop_image, CROP_CATALOG

crop_bp = Blueprint('crop_scanner', __name__)
crop_quality_bp = Blueprint('crop_quality', __name__)

def get_upload_dir():
    base_dir = os.path.dirname(os.path.dirname(__file__))
    upload_dir = os.path.join(base_dir, 'static', 'uploads')
    os.makedirs(upload_dir, exist_ok=True)
    return upload_dir

def handle_crop_analysis_request():
    """
    Accepts multipart/form-data with 'image', 'file', 'crop_image', or 'photo' field,
    or application/json with base64 encoded 'image' string.
    Decodes image and classifies produce based purely on actual image pixel content.
    Never uses or relies on uploaded filename or metadata.
    Saves image reference and dynamic prediction to database.
    """
    image_bytes = None
    original_filename = None

    # 1. Check for multipart/form-data file upload
    for file_key in ['image', 'file', 'crop_image', 'photo']:
        if file_key in request.files:
            file_obj = request.files[file_key]
            original_filename = file_obj.filename
            image_bytes = file_obj.read()
            break

    # 2. Check for base64 JSON payload
    user_id = None
    if not image_bytes and request.is_json:
        data = request.get_json(silent=True) or {}
        user_id = data.get('user_id')
        img_b64 = data.get('image') or data.get('imageUrl') or data.get('file') or data.get('photo')
        if img_b64 and isinstance(img_b64, str):
            if ',' in img_b64:
                img_b64 = img_b64.split(',', 1)[1]
            try:
                image_bytes = base64.b64decode(img_b64)
            except Exception:
                image_bytes = None

    if not image_bytes:
        return jsonify({
            "success": False,
            "detected": False,
            "crop_name": "Unknown Agricultural Product",
            "detected_product": "Unknown Agricultural Product",
            "emoji": "❓",
            "confidence": 0.0,
            "quality_grade": "N/A",
            "grade": "N/A",
            "freshness": 0,
            "freshness_assessment": "N/A",
            "visible_defects": "No valid image provided",
            "defects": "No valid image provided",
            "ripeness_status": "N/A",
            "estimated_quality_score": 0.0,
            "message": "No valid image provided. Please upload an image file (JPG, PNG, WEBP) or capture with camera."
        }), 400

    # Save uploaded image to disk for audit & verification reference
    saved_rel_path = None
    try:
        upload_dir = get_upload_dir()
        ts_str = datetime.utcnow().strftime('%Y%m%d_%H%M%S')
        unique_suffix = uuid.uuid4().hex[:8]
        filename = f"scan_{ts_str}_{unique_suffix}.jpg"
        file_path = os.path.join(upload_dir, filename)
        with open(file_path, "wb") as f:
            f.write(image_bytes)
        saved_rel_path = f"/static/uploads/{filename}"
    except Exception as save_err:
        print(f"Warning: Failed to persist image to disk: {save_err}")

    # Try to extract authenticated user if JWT token present
    try:
        jwt_user = get_jwt_identity()
        if jwt_user:
            user_id = jwt_user
    except Exception:
        pass

    try:
        # Extract optional user produce choice if user already selected/typed produce (e.g. Beetroot)
        user_crop_hint = (
            request.form.get('product_name') or
            request.form.get('crop_name') or
            request.form.get('crop') or
            (request.is_json and (request.get_json(silent=True) or {}).get('crop_name')) or
            (request.is_json and (request.get_json(silent=True) or {}).get('product_name'))
        )

        # Run AI visual classification based on actual image pixels
        result = classify_crop_image(image_bytes, user_crop_hint=user_crop_hint)

        if result.get("status") == "error":
            return jsonify(result), 400

        # Store dynamic analysis in database
        try:
            v_defects = result.get("visible_defects")
            if isinstance(v_defects, list):
                v_defects_str = ", ".join(v_defects) if v_defects else "None detected"
            else:
                v_defects_str = str(v_defects)

            c_analysis_str = json.dumps(result.get("colour_analysis")) if result.get("colour_analysis") else None
            p_rec_str = json.dumps(result.get("price_recommendation")) if result.get("price_recommendation") else None

            analysis_record = QualityAnalysis(
                user_id=user_id,
                image_reference=saved_rel_path,
                detected_product=result.get("detected_product", "Unknown Agricultural Product"),
                confidence=result.get("confidence", 0.0),
                quality_grade=result.get("quality_grade", "N/A"),
                freshness_status=result.get("freshness_assessment", "N/A"),
                visible_defects=v_defects_str,
                ripeness_status=result.get("ripeness_status", "N/A"),
                estimated_quality_score=result.get("estimated_quality_score", 0.0),
                colour_analysis=c_analysis_str,
                price_recommendation=p_rec_str,
                model_version=result.get("model_version", "agri-universal-v2.1"),
                prediction_details=json.dumps(result),
                created_at=datetime.utcnow()
            )
            db.session.add(analysis_record)
            db.session.commit()
            result["analysis_id"] = analysis_record.id
            result["image_reference"] = saved_rel_path
        except Exception as db_err:
            db.session.rollback()
            print(f"Warning: Failed to save quality analysis record to DB: {db_err}")

        return jsonify(result), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "status": "error",
            "detected": False,
            "crop_name": "Unknown Agricultural Product",
            "detected_product": "Unknown Agricultural Product",
            "emoji": "❓",
            "confidence": 0.0,
            "quality_grade": "N/A",
            "grade": "N/A",
            "freshness": 0,
            "freshness_assessment": "N/A",
            "visible_defects": str(e),
            "defects": str(e),
            "ripeness_status": "N/A",
            "estimated_quality_score": 0.0,
            "message": f"Detection failed: {str(e)}"
        }), 500


@crop_bp.route('/analyze', methods=['POST'])
@jwt_required(optional=True)
def analyze_crop_quality():
    """
    POST /api/crop/analyze
    """
    return handle_crop_analysis_request()

@crop_quality_bp.route('/analyze', methods=['POST'])
@jwt_required(optional=True)
def analyze_crop_quality_main():
    """
    Primary endpoint requested by specifications:
    POST /api/crop-quality/analyze
    """
    return handle_crop_analysis_request()

@crop_bp.route('/detect', methods=['POST'])
@jwt_required(optional=True)
def detect_crop():
    """
    POST /api/crop/detect
    """
    return handle_crop_analysis_request()

@crop_quality_bp.route('/detect', methods=['POST'])
@jwt_required(optional=True)
def detect_crop_main():
    """
    POST /api/crop-quality/detect
    """
    return handle_crop_analysis_request()

@crop_bp.route('/catalog', methods=['GET'])
def get_catalog():
    """Returns available crop classes and their standard market details."""
    crops_summary = []
    for name, data in CROP_CATALOG.items():
        crops_summary.append({
            "name": name,
            "emoji": data["emoji"],
            "category": data["category"],
            "mandi_price": data["mandi_price"],
            "shelf_life": data["shelf_life"],
        })
    return jsonify({"success": True, "crops": crops_summary}), 200

@crop_quality_bp.route('/catalog', methods=['GET'])
def get_catalog_quality():
    return get_catalog()

@crop_bp.route('/history', methods=['GET'])
@jwt_required(optional=True)
def get_quality_history():
    """Returns recent quality analyses recorded in the system."""
    try:
        user_id = None
        try:
            user_id = get_jwt_identity()
        except Exception:
            pass

        query = QualityAnalysis.query
        if user_id:
            query = query.filter_by(user_id=user_id)
        records = query.order_by(QualityAnalysis.created_at.desc()).limit(20).all()
        return jsonify({
            "success": True,
            "history": [r.to_dict() for r in records]
        }), 200
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500

@crop_quality_bp.route('/history', methods=['GET'])
@jwt_required(optional=True)
def get_quality_history_bp():
    return get_quality_history()
