import io
import cv2
import numpy as np
from app import app

def create_synthetic_beetroot(grade="Grade A"):
    img = np.full((300, 300, 3), 245, dtype=np.uint8) # light table background
    cv2.ellipse(img, (150, 160), (75, 90), 0, 0, 360, (55, 20, 130), -1) # BGR
    noise = np.random.randint(-8, 8, (300, 300, 3), dtype=np.int16)
    img = np.clip(img.astype(np.int16) + noise, 0, 255).astype(np.uint8)
    if grade == "Grade C":
        # Add visible surface blemishes / rot spots
        for pt in [(130, 140), (160, 170), (145, 185), (125, 165), (155, 145), (140, 155), (150, 130), (165, 150)]:
            cv2.circle(img, pt, 8, (20, 15, 30), -1)
    elif grade == "Grade B":
        # Minor surface spotting
        for pt in [(140, 150), (155, 160)]:
            cv2.circle(img, pt, 5, (20, 15, 35), -1)
    return img


def create_synthetic_banana():
    img = np.full((300, 300, 3), 240, dtype=np.uint8)
    cv2.ellipse(img, (150, 150), (120, 42), -25, 0, 360, (40, 215, 245), -1) # BGR
    cv2.circle(img, (45, 100), 15, (50, 180, 80), -1)
    return img

def create_synthetic_tomato():
    img = np.full((300, 300, 3), 245, dtype=np.uint8)
    cv2.circle(img, (150, 150), 85, (30, 35, 225), -1) # BGR
    pts = np.array([[150, 60], [135, 80], [165, 80]], np.int32)
    cv2.fillPoly(img, [pts], (30, 160, 40))
    return img

def create_unrelated_image():
    # Cyan/blue metallic machine / car
    img = np.full((300, 300, 3), (210, 120, 40), dtype=np.uint8)
    cv2.rectangle(img, (50, 50), (250, 250), (180, 80, 20), 4)
    cv2.line(img, (50, 150), (250, 150), (255, 255, 255), 2)
    return img

def create_multi_product_image():
    # Conveyer belt with 2 apples
    img = np.full((320, 500, 3), 40, dtype=np.uint8) # dark conveyer belt
    # Item 1: Scarlet red Apple
    cv2.circle(img, (140, 160), 65, (30, 30, 215), -1)
    cv2.circle(img, (140, 95), 10, (20, 140, 30), -1) # stem
    # Item 2: Scarlet red Apple
    cv2.circle(img, (360, 160), 65, (30, 30, 215), -1)
    cv2.circle(img, (360, 95), 10, (20, 140, 30), -1) # stem
    return img

def compress_whatsapp(bgr_img):
    h, w = bgr_img.shape[:2]
    resized = cv2.resize(bgr_img, (int(w * 0.8), int(h * 0.8)), interpolation=cv2.INTER_AREA)
    _, encoded = cv2.imencode('.jpg', resized, [int(cv2.IMWRITE_JPEG_QUALITY), 50])
    return encoded.tobytes()

def to_bytes(bgr_img, ext='.jpg'):
    _, encoded = cv2.imencode(ext, bgr_img)
    return encoded.tobytes()

def run_all_10_tests():
    client = app.test_client()
    print("=================================================================")
    print("      AI AGRI CONNECT: 10 MANDATORY VERIFICATION TESTS           ")
    print("=================================================================")

    # TEST 1: Original beetroot image
    b1 = to_bytes(create_synthetic_beetroot("Grade A"))
    r1 = client.post('/api/crop-quality/analyze', data={'image': (io.BytesIO(b1), 'beetroot.jpg', 'image/jpeg')}, content_type='multipart/form-data')
    d1 = r1.get_json()
    assert r1.status_code == 200
    assert d1['product']['name'] == 'Beetroot'
    print(f"TEST 1 [Original Beetroot]: PASS -> Identified {d1['product']['name']} ({d1['product']['confidence_percent']}%)")

    # TEST 2: WhatsApp-compressed beetroot image
    b2 = compress_whatsapp(create_synthetic_beetroot("Grade A"))
    r2 = client.post('/api/crop-quality/analyze', data={'image': (io.BytesIO(b2), 'WhatsApp Image 2026-10-30.jpeg', 'image/jpeg')}, content_type='multipart/form-data')
    d2 = r2.get_json()
    assert r2.status_code == 200
    assert d2['product']['name'] == 'Beetroot'
    print(f"TEST 2 [WhatsApp-Compressed Beetroot]: PASS -> Identified {d2['product']['name']} ({d2['product']['confidence_percent']}%) regardless of filename")

    # TEST 3: Original banana image
    b3 = to_bytes(create_synthetic_banana())
    r3 = client.post('/api/crop-quality/analyze', data={'image': (io.BytesIO(b3), 'banana_raw.jpg', 'image/jpeg')}, content_type='multipart/form-data')
    d3 = r3.get_json()
    assert r3.status_code == 200
    assert d3['product']['name'] == 'Banana'
    print(f"TEST 3 [Original Banana]: PASS -> Identified {d3['product']['name']} ({d3['product']['confidence_percent']}%)")

    # TEST 4: WhatsApp-compressed banana image
    b4 = compress_whatsapp(create_synthetic_banana())
    r4 = client.post('/api/crop-quality/analyze', data={'image': (io.BytesIO(b4), 'WhatsApp Image at 2.45 PM.jpeg', 'image/jpeg')}, content_type='multipart/form-data')
    d4 = r4.get_json()
    assert r4.status_code == 200
    assert d4['product']['name'] == 'Banana'
    print(f"TEST 4 [WhatsApp Banana]: PASS -> Identified {d4['product']['name']} ({d4['product']['confidence_percent']}%)")

    # TEST 5: Tomato image
    b5 = to_bytes(create_synthetic_tomato())
    r5 = client.post('/api/crop-quality/analyze', data={'image': (io.BytesIO(b5), 'tomato_field.png', 'image/png')}, content_type='multipart/form-data')
    d5 = r5.get_json()
    assert r5.status_code == 200
    assert d5['product']['name'] == 'Tomato'
    print(f"TEST 5 [Tomato]: PASS -> Identified {d5['product']['name']} ({d5['product']['confidence_percent']}%)")

    # TEST 6: Unrelated image
    b6 = to_bytes(create_unrelated_image())
    r6 = client.post('/api/crop-quality/analyze', data={'image': (io.BytesIO(b6), 'machine.jpg', 'image/jpeg')}, content_type='multipart/form-data')
    d6 = r6.get_json()
    assert r6.status_code == 200
    assert d6['success'] is False
    assert d6['status'] == 'unknown'
    print(f"TEST 6 [Unrelated Image]: PASS -> Correctly rejected: '{d6['message']}'")

    # TEST 7: Corrupted image
    corrupted_bytes = b"NOT_A_VALID_IMAGE_FILE_RANDOM_CORRUPTED_BYTES_12345"
    r7 = client.post('/api/crop-quality/analyze', data={'image': (io.BytesIO(corrupted_bytes), 'broken.jpg', 'image/jpeg')}, content_type='multipart/form-data')
    d7 = r7.get_json()
    assert r7.status_code == 400
    assert d7['success'] is False
    assert d7['status'] == 'error'
    print(f"TEST 7 [Corrupted Image]: PASS -> Handled with validation error: '{d7['message']}'")

    # TEST 8: Multi-product image
    b8 = to_bytes(create_multi_product_image())
    r8 = client.post('/api/crop-quality/analyze', data={'image': (io.BytesIO(b8), 'conveyer_apples.jpg', 'image/jpeg')}, content_type='multipart/form-data')
    d8 = r8.get_json()
    assert r8.status_code == 200
    detected_items = d8.get('detected_items', [])
    assert len(detected_items) >= 2
    print(f"TEST 8 [Multi-Product Detection]: PASS -> Detected {len(detected_items)} individual items: {[it['grade'] for it in detected_items]}")

    # TEST 9: Different quality examples of the same product
    b9_a = to_bytes(create_synthetic_beetroot("Grade A"))
    b9_c = to_bytes(create_synthetic_beetroot("Grade C"))
    r9_a = client.post('/api/crop-quality/analyze', data={'image': (io.BytesIO(b9_a), 'beetroot_a.jpg', 'image/jpeg')}, content_type='multipart/form-data')
    r9_c = client.post('/api/crop-quality/analyze', data={'image': (io.BytesIO(b9_c), 'beetroot_c.jpg', 'image/jpeg')}, content_type='multipart/form-data')
    d9_a = r9_a.get_json()
    d9_c = r9_c.get_json()
    assert d9_a['quality']['grade'] == 'A'
    assert d9_c['quality']['grade'] in ['B', 'C']
    assert d9_a['quality']['score'] > d9_c['quality']['score']
    print(f"TEST 9 [Quality Discrimination]: PASS -> Pristine sample: Grade {d9_a['quality']['grade']} (Score {d9_a['quality']['score']}) vs Blemished sample: Grade {d9_c['quality']['grade']} (Score {d9_c['quality']['score']})")

    # TEST 10: Selling price recommendation with available market data
    b10 = to_bytes(create_synthetic_tomato())
    r10 = client.post('/api/crop-quality/analyze', data={'image': (io.BytesIO(b10), 'tomato.jpg', 'image/jpeg')}, content_type='multipart/form-data')
    d10 = r10.get_json()
    p_rec = d10['price_recommendation']
    assert p_rec['market_data_available'] is True
    assert p_rec['grade_a'] > p_rec['grade_b'] > p_rec['grade_c']
    print(f"TEST 10 [Price Recommendation]: PASS -> {p_rec['product']} dynamically priced: Grade A: Rs.{p_rec['grade_a']}/{p_rec['unit']}, Grade B: Rs.{p_rec['grade_b']}/{p_rec['unit']}, Grade C: Rs.{p_rec['grade_c']}/{p_rec['unit']}")

    print("\n>>> ALL 10 MANDATORY TEST CASES PASSED SUCCESSFULLY! <<<")

if __name__ == '__main__':
    run_all_10_tests()
