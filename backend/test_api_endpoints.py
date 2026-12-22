import requests
import cv2
import numpy as np

def run_api_tests():
    base_url = "http://127.0.0.1:5000"
    
    # 1. Health check
    r = requests.get(f"{base_url}/health")
    print(f"Health check: {r.status_code}, {r.json()}")
    
    # 2. Synthetic Banana image upload to POST /api/crop-quality/analyze
    img = np.full((300, 300, 3), 240, dtype=np.uint8)
    cv2.ellipse(img, (150, 150), (120, 42), -25, 0, 360, (40, 215, 245), -1)
    cv2.circle(img, (45, 100), 15, (50, 180, 80), -1)
    _, encoded = cv2.imencode('.jpg', img)
    
    files = {'image': ('banana_sample.jpg', encoded.tobytes(), 'image/jpeg')}
    res = requests.post(f"{base_url}/api/crop-quality/analyze", files=files)
    print(f"POST /api/crop-quality/analyze status: {res.status_code}")
    data = res.json()
    print("Response JSON keys:", list(data.keys()))
    print(f"Detected Product: {data.get('detected_product')}")
    print(f"Confidence: {data.get('confidence')}%")
    print(f"Quality Grade: {data.get('quality_grade')}")
    print(f"Freshness: {data.get('freshness_assessment')}")
    print(f"Ripeness: {data.get('ripeness_status')}")
    print(f"Quality Score: {data.get('estimated_quality_score')}")
    print(f"Analysis ID saved in DB: {data.get('analysis_id')}")
    print(f"Image Reference: {data.get('image_reference')}")
    
    # 3. Test backward-compatibility endpoint POST /api/crop/detect
    files2 = {'image': ('banana_sample.jpg', encoded.tobytes(), 'image/jpeg')}
    res2 = requests.post(f"{base_url}/api/crop/detect", files=files2)
    print(f"\nPOST /api/crop/detect status: {res2.status_code}")
    data2 = res2.json()
    print(f"Detected Crop (/api/crop/detect): {data2.get('crop_name')}, confidence: {data2.get('confidence')}%")
    
    # 4. Test History GET /api/crop-quality/history
    res3 = requests.get(f"{base_url}/api/crop-quality/history")
    print(f"\nGET /api/crop-quality/history status: {res3.status_code}")
    hist = res3.json().get('history', [])
    print(f"History count: {len(hist)}")
    if hist:
        print("Latest DB record:", hist[0])

if __name__ == '__main__':
    run_api_tests()

