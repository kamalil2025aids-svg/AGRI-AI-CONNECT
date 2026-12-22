import io
import cv2
import numpy as np
from PIL import Image
from services.crop_detector import classify_crop_image

def create_synthetic_beetroot():
    # Beetroot: deep crimson / purplish-red (R: 125, G: 20, B: 55), taproot oval shape on light table
    img = np.full((300, 300, 3), 245, dtype=np.uint8) # light background
    # Draw oval beetroot
    cv2.ellipse(img, (150, 160), (75, 90), 0, 0, 360, (55, 20, 130), -1) # BGR
    # Add root texture and noise
    noise = np.random.randint(-10, 10, (300, 300, 3), dtype=np.int16)
    img = np.clip(img.astype(np.int16) + noise, 0, 255).astype(np.uint8)
    return img

def create_synthetic_banana():
    # Banana: bright warm yellow (R: 245, G: 215, B: 40), elongated curved shape
    img = np.full((300, 300, 3), 240, dtype=np.uint8)
    cv2.ellipse(img, (150, 150), (120, 42), -25, 0, 360, (40, 215, 245), -1) # BGR
    cv2.circle(img, (45, 100), 15, (50, 180, 80), -1)
    return img

def create_synthetic_tomato():
    # Tomato: scarlet lycopene red (R: 225, G: 35, B: 30), round circular shape
    img = np.full((300, 300, 3), 245, dtype=np.uint8)
    cv2.circle(img, (150, 150), 85, (30, 35, 225), -1) # BGR
    pts = np.array([[150, 60], [135, 80], [165, 80]], np.int32)
    cv2.fillPoly(img, [pts], (30, 160, 40))
    return img

def create_unrelated_image():
    # Unrelated: Blue metallic gadget / car / screenshot
    img = np.full((300, 300, 3), (210, 120, 40), dtype=np.uint8) # electric cyan-blue
    cv2.rectangle(img, (50, 50), (250, 250), (180, 80, 20), 4)
    cv2.line(img, (50, 150), (250, 150), (255, 255, 255), 2)
    return img

def compress_whatsapp(bgr_img):
    # Simulates WhatsApp JPEG compression: Q=50, chroma subsampling 4:2:0, resize
    h, w = bgr_img.shape[:2]
    resized = cv2.resize(bgr_img, (int(w * 0.8), int(h * 0.8)), interpolation=cv2.INTER_AREA)
    _, encoded = cv2.imencode('.jpg', resized, [int(cv2.IMWRITE_JPEG_QUALITY), 50])
    return encoded.tobytes()

def to_bytes(bgr_img, ext='.png'):
    _, encoded = cv2.imencode(ext, bgr_img)
    return encoded.tobytes()

if __name__ == '__main__':
    print("--- RUNNING 7 MANDATORY TEST CASES ---")

    # Test 1: Original beetroot image
    beetroot_img = create_synthetic_beetroot()
    res1 = classify_crop_image(to_bytes(beetroot_img))
    print(f"Test 1 [Original Beetroot]: detected={res1['detected']}, crop={res1['crop_name']}, confidence={res1['confidence']}%")

    # Test 2: WhatsApp-compressed beetroot image
    beetroot_wa = compress_whatsapp(beetroot_img)
    res2 = classify_crop_image(beetroot_wa)
    print(f"Test 2 [WhatsApp Beetroot]: detected={res2['detected']}, crop={res2['crop_name']}, confidence={res2['confidence']}%")

    # Test 3: Original banana image
    banana_img = create_synthetic_banana()
    res3 = classify_crop_image(to_bytes(banana_img))
    print(f"Test 3 [Original Banana]: detected={res3['detected']}, crop={res3['crop_name']}, confidence={res3['confidence']}%")

    # Test 4: WhatsApp-compressed banana image
    banana_wa = compress_whatsapp(banana_img)
    res4 = classify_crop_image(banana_wa)
    print(f"Test 4 [WhatsApp Banana]: detected={res4['detected']}, crop={res4['crop_name']}, confidence={res4['confidence']}%")

    # Test 5: Tomato image
    tomato_img = create_synthetic_tomato()
    res5 = classify_crop_image(to_bytes(tomato_img))
    print(f"Test 5 [Tomato]: detected={res5['detected']}, crop={res5['crop_name']}, confidence={res5['confidence']}%")

    # Test 6: Unrelated image (electronic gadget / blue metallic car)
    unrelated_img = create_unrelated_image()
    res6 = classify_crop_image(to_bytes(unrelated_img))
    print(f"Test 6 [Unrelated]: detected={res6['detected']}, crop={res6['crop_name']}, confidence={res6['confidence']}%")

    # Test 7: Random non-crop flat grayscale document
    gray_sc = np.full((300, 300, 3), 180, dtype=np.uint8)
    res7 = classify_crop_image(to_bytes(gray_sc))
    print(f"Test 7 [Grayscale / Non-Crop]: detected={res7['detected']}, crop={res7['crop_name']}, confidence={res7['confidence']}%")
