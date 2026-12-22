import cv2
import numpy as np
from services.crop_detector import classify_crop_image

def test_crop(name, bgr_color, shape='circle', aspect=1.0, is_textured=False, has_green=False):
    img = np.full((256, 256, 3), 245, dtype=np.uint8)
    if shape == 'circle':
        cv2.circle(img, (128, 128), 70, bgr_color, -1)
    elif shape == 'ellipse':
        cv2.ellipse(img, (128, 128), (int(60 * aspect), 50), 0, 0, 360, bgr_color, -1)
    
    if is_textured:
        # Add granular texture
        noise = np.random.randint(-25, 25, (256, 256, 3), dtype=np.int16)
        img = np.clip(img.astype(np.int16) + noise, 0, 255).astype(np.uint8)

    if has_green:
        # Add surrounding green leaves
        cv2.circle(img, (70, 70), 30, (40, 160, 50), -1)
        cv2.circle(img, (186, 70), 30, (40, 160, 50), -1)

    _, enc = cv2.imencode('.jpg', img)
    res = classify_crop_image(enc.tobytes())
    status = "PASS" if res["crop_name"] == name else f"FAIL (got {res['crop_name']})"
    print(f"[{status}] Expected {name:12s} -> Detected: {res['crop_name']:12s} ({res['confidence']}%)")

if __name__ == '__main__':
    test_crop('Potato', (120, 160, 190), 'ellipse', 1.3)
    test_crop('Carrot', (20, 120, 240), 'ellipse', 2.0)
    test_crop('Brinjal', (80, 20, 70), 'ellipse', 1.4)
    test_crop('Coconut', (60, 100, 140), 'circle', is_textured=True)
    test_crop('Cabbage', (110, 185, 140), 'circle')
    test_crop('Orange', (20, 140, 240), 'circle')
    test_crop('Onion', (70, 45, 150), 'circle')
    test_crop('Apple', (40, 45, 200), 'circle')
    test_crop('Mango', (40, 180, 240), 'ellipse', 1.4)
    test_crop('Grapes', (60, 30, 40), 'circle')
    test_crop('Pomegranate', (30, 25, 150), 'circle')
    test_crop('Cauliflower', (215, 225, 230), 'circle', is_textured=True, has_green=True)
    test_crop('Jasmine', (235, 245, 248), 'circle', is_textured=True, has_green=True)
