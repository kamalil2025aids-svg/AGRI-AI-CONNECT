import io
import cv2
import numpy as np
from app import app
from models.schema import QualityAnalysis

def run_flask_client_tests():
    client = app.test_client()

    print("--- 1. Testing GET /health ---")
    res = client.get('/health')
    print(f"Status: {res.status_code}, Data: {res.get_json()}")
    assert res.status_code == 200

    print("\n--- 2. Testing POST /api/crop-quality/analyze (Multipart Form) ---")
    img = np.full((300, 300, 3), 240, dtype=np.uint8)
    cv2.ellipse(img, (150, 150), (120, 42), -25, 0, 360, (40, 215, 245), -1) # Banana
    cv2.circle(img, (45, 100), 15, (50, 180, 80), -1)
    _, encoded = cv2.imencode('.jpg', img)

    data = {
        'image': (io.BytesIO(encoded.tobytes()), 'sample_produce.jpg', 'image/jpeg')
    }
    res = client.post('/api/crop-quality/analyze', data=data, content_type='multipart/form-data')
    print(f"Status: {res.status_code}")
    body = res.get_json()
    print("Detected Product:", body.get("detected_product"))
    print("Crop Name:       ", body.get("crop_name"))
    print("Confidence:      ", f"{body.get('confidence')}%")
    print("Quality Grade:   ", body.get("quality_grade"))
    print("Freshness:       ", body.get("freshness_assessment"))
    print("Ripeness:        ", body.get("ripeness_status"))
    print("Quality Score:   ", body.get("estimated_quality_score"))
    print("Visible Defects: ", body.get("visible_defects"))
    print("Model Version:   ", body.get("model_version"))
    print("Saved Analysis ID:", body.get("analysis_id"))
    print("Image Reference: ", body.get("image_reference"))
    assert res.status_code == 200
    assert body.get("detected") is True
    assert body.get("detected_product") == "Banana"

    print("\n--- 3. Testing POST /api/crop/detect (Backward Compatibility) ---")
    data2 = {
        'image': (io.BytesIO(encoded.tobytes()), 'another_upload.jpg', 'image/jpeg')
    }
    res2 = client.post('/api/crop/detect', data=data2, content_type='multipart/form-data')
    print(f"Status: {res2.status_code}")
    body2 = res2.get_json()
    print("Detected Crop (/api/crop/detect):", body2.get("crop_name"))
    assert res2.status_code == 200
    assert body2.get("crop_name") == "Banana"

    print("\n--- 4. Testing POST /api/crop-quality/analyze (Unrelated / Non-Crop Image) ---")
    unrelated = np.full((300, 300, 3), (210, 120, 40), dtype=np.uint8) # blue metallic
    cv2.rectangle(unrelated, (50, 50), (250, 250), (180, 80, 20), 4)
    _, enc_unrelated = cv2.imencode('.jpg', unrelated)
    data3 = {
        'image': (io.BytesIO(enc_unrelated.tobytes()), 'unrelated.jpg', 'image/jpeg')
    }
    res3 = client.post('/api/crop-quality/analyze', data=data3, content_type='multipart/form-data')
    print(f"Status: {res3.status_code}")
    body3 = res3.get_json()
    print("Detected Product (Unrelated):", body3.get("detected_product"))
    print("Detected Flag:               ", body3.get("detected"))
    print("Confidence:                  ", body3.get("confidence"))
    print("Rejection Message:           ", body3.get("message"))
    assert body3.get("detected") is False
    assert body3.get("detected_product") == "Unknown Agricultural Product"

    print("\n--- 5. Testing Database Persistence & History Endpoint ---")
    with app.app_context():
        record = QualityAnalysis.query.filter_by(id=body.get("analysis_id")).first()
        print(f"Found DB Record ID {record.id}: product={record.detected_product}, confidence={record.confidence}%, grade={record.quality_grade}, score={record.estimated_quality_score}")
        assert record is not None
        assert record.detected_product == "Banana"

    res_hist = client.get('/api/crop-quality/history')
    print(f"GET /api/crop-quality/history status: {res_hist.status_code}")
    hist = res_hist.get_json().get("history", [])
    print(f"Total History Records: {len(hist)}")
    assert len(hist) > 0

    print("\n>>> ALL FLASK CLIENT API & DATABASE TESTS PASSED! <<<")

if __name__ == '__main__':
    run_flask_client_tests()

