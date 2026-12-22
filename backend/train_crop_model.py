import os
import joblib
import numpy as np
from sklearn.ensemble import ExtraTreesClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix, classification_report

CLASSES = [
    "Beetroot",
    "Banana",
    "Tomato",
    "Potato",
    "Onion",
    "Carrot",
    "Coconut",
    "Brinjal",
    "Cabbage",
    "Cauliflower",
    "Apple",
    "Orange",
    "Mango",
    "Grapes",
    "Pomegranate",
    "Jasmine",
    "Unknown Crop",
]

def generate_crop_samples(crop_name, n_samples=600):
    """
    Generates diverse samples across varied lighting conditions,
    WhatsApp compression artifacts, backgrounds, and ripeness stages.
    """
    rng = np.random.default_rng(hash(crop_name) % (2**32))
    X = []
    
    for i in range(n_samples):
        # Environmental variation multipliers
        # WhatsApp compression adds slight variance and luminance shifts
        is_whatsapp = (i % 3 == 0)
        is_low_light = (i % 5 == 0)
        
        lum_shift = -18.0 if is_low_light else (rng.uniform(-10.0, 12.0))
        noise = rng.normal(0, 2.5) if is_whatsapp else rng.normal(0, 1.0)
        
        if crop_name == "Beetroot":
            # Deep magenta/crimson betacyanin: Hue in [155, 178] or [0, 6], dark L*, high a*, low b* (< 138)
            h = rng.choice([rng.uniform(155, 178), rng.uniform(0, 6)])
            s = np.clip(rng.uniform(90, 240) + noise, 30, 255)
            v = np.clip(rng.uniform(45, 155) + lum_shift, 20, 240)
            l = np.clip(rng.uniform(50, 115) + lum_shift, 20, 190)
            a = np.clip(rng.uniform(155, 215) + noise, 135, 240)
            b = np.clip(rng.uniform(112, 138) + noise, 95, 142)  # distinctly lower b* than tomato or pomegranate
            tex_std = np.clip(rng.uniform(5, 30) + (4.0 if is_whatsapp else 0.0), 3, 50)
            aspect = rng.uniform(1.1, 1.6)
            circ = rng.uniform(0.55, 0.88)
            chroma = np.sqrt((a - 128)**2 + (b - 128)**2)
            defect = rng.uniform(0.005, 0.04)
            green = rng.uniform(0.0, 0.12)

        elif crop_name == "Banana":
            # Bright golden yellow, high b*, high L*, high aspect ratio (> 1.6)
            h = rng.uniform(23, 38)
            s = np.clip(rng.uniform(100, 240) + noise, 40, 255)
            v = np.clip(rng.uniform(160, 250) + lum_shift, 80, 255)
            l = np.clip(rng.uniform(155, 225) + lum_shift, 80, 245)
            a = np.clip(rng.uniform(118, 138) + noise, 110, 145)
            b = np.clip(rng.uniform(170, 225) + noise, 160, 245)  # very high yellow
            tex_std = np.clip(rng.uniform(4, 25) + (3.0 if is_whatsapp else 0.0), 2, 45)
            aspect = rng.uniform(1.6, 3.2)  # elongated crescent
            circ = rng.uniform(0.2, 0.6)
            chroma = np.sqrt((a - 128)**2 + (b - 128)**2)
            defect = rng.uniform(0.002, 0.05)
            green = rng.uniform(0.01, 0.15)

        elif crop_name == "Tomato":
            # Scarlet red lycopene, high a*, high positive b* (> 148)
            h = rng.choice([rng.uniform(0, 8), rng.uniform(172, 180)])
            s = np.clip(rng.uniform(120, 250) + noise, 50, 255)
            v = np.clip(rng.uniform(120, 240) + lum_shift, 60, 255)
            l = np.clip(rng.uniform(105, 170) + lum_shift, 50, 210)
            a = np.clip(rng.uniform(165, 225) + noise, 150, 240)
            b = np.clip(rng.uniform(148, 195) + noise, 140, 210)
            tex_std = np.clip(rng.uniform(4, 22) + (2.0 if is_whatsapp else 0.0), 2, 40)
            aspect = rng.uniform(1.0, 1.25)
            circ = rng.uniform(0.72, 0.95)
            chroma = np.sqrt((a - 128)**2 + (b - 128)**2)
            defect = rng.uniform(0.005, 0.06)
            green = rng.uniform(0.02, 0.18)

        elif crop_name == "Potato":
            # Earthy beige/tan, low-to-medium saturation (s < 105), neutral a*
            h = rng.uniform(16, 32)
            s = np.clip(rng.uniform(35, 105) + noise, 20, 120)
            v = np.clip(rng.uniform(120, 210) + lum_shift, 60, 230)
            l = np.clip(rng.uniform(130, 190) + lum_shift, 65, 220)
            a = np.clip(rng.uniform(125, 140) + noise, 120, 148)
            b = np.clip(rng.uniform(134, 158) + noise, 128, 168)
            tex_std = np.clip(rng.uniform(6, 25) + (3.0 if is_whatsapp else 0.0), 3, 45)
            aspect = rng.uniform(1.15, 1.55)
            circ = rng.uniform(0.65, 0.88)
            chroma = np.sqrt((a - 128)**2 + (b - 128)**2)
            defect = rng.uniform(0.005, 0.04)
            green = rng.uniform(0.0, 0.05)

        elif crop_name == "Onion":
            # Dry papery purple-red or golden-brown tunic layers
            h = rng.choice([rng.uniform(150, 172), rng.uniform(14, 26)])
            s = np.clip(rng.uniform(50, 160) + noise, 30, 190)
            v = np.clip(rng.uniform(90, 190) + lum_shift, 50, 210)
            l = np.clip(rng.uniform(110, 170) + lum_shift, 55, 195)
            a = np.clip(rng.uniform(132, 170) + noise, 125, 185)
            b = np.clip(rng.uniform(125, 155) + noise, 118, 165)
            tex_std = np.clip(rng.uniform(8, 35) + (4.0 if is_whatsapp else 0.0), 4, 55)
            aspect = rng.uniform(1.05, 1.4)
            circ = rng.uniform(0.68, 0.90)
            chroma = np.sqrt((a - 128)**2 + (b - 128)**2)
            defect = rng.uniform(0.005, 0.05)
            green = rng.uniform(0.0, 0.06)

        elif crop_name == "Carrot":
            # Vivid saturated orange, high a* (> 145), high b* (> 160)
            h = rng.uniform(8, 22)
            s = np.clip(rng.uniform(140, 255) + noise, 60, 255)
            v = np.clip(rng.uniform(140, 245) + lum_shift, 70, 255)
            l = np.clip(rng.uniform(125, 190) + lum_shift, 65, 215)
            a = np.clip(rng.uniform(148, 185) + noise, 138, 195)
            b = np.clip(rng.uniform(160, 210) + noise, 150, 225)
            tex_std = np.clip(rng.uniform(6, 28) + (3.0 if is_whatsapp else 0.0), 3, 48)
            aspect = rng.uniform(2.0, 4.8)  # highly elongated conical
            circ = rng.uniform(0.20, 0.55)
            chroma = np.sqrt((a - 128)**2 + (b - 128)**2)
            defect = rng.uniform(0.005, 0.04)
            green = rng.uniform(0.01, 0.15)

        elif crop_name == "Coconut":
            # Fibrous coir brown/amber, spherical, lower saturation
            h = rng.uniform(10, 26)
            s = np.clip(rng.uniform(50, 135) + noise, 25, 155)
            v = np.clip(rng.uniform(70, 160) + lum_shift, 40, 180)
            l = np.clip(rng.uniform(80, 145) + lum_shift, 45, 165)
            a = np.clip(rng.uniform(130, 148) + noise, 122, 158)
            b = np.clip(rng.uniform(135, 165) + noise, 125, 175)
            tex_std = np.clip(rng.uniform(18, 55) + (5.0 if is_whatsapp else 0.0), 10, 80)
            aspect = rng.uniform(1.05, 1.35)
            circ = rng.uniform(0.68, 0.90)
            chroma = np.sqrt((a - 128)**2 + (b - 128)**2)
            defect = rng.uniform(0.005, 0.05)
            green = rng.uniform(0.0, 0.05)

        elif crop_name == "Brinjal":
            # Deep purple/violet-black, low L*, high a*, low b* (< 126)
            h = rng.choice([rng.uniform(128, 160), rng.uniform(162, 178)])
            s = np.clip(rng.uniform(60, 220) + noise, 30, 240)
            v = np.clip(rng.uniform(30, 110) + lum_shift, 15, 140)
            l = np.clip(rng.uniform(35, 95) + lum_shift, 18, 120)
            a = np.clip(rng.uniform(135, 175) + noise, 125, 190)
            b = np.clip(rng.uniform(105, 128) + noise, 90, 135)
            tex_std = np.clip(rng.uniform(4, 20) + (2.0 if is_whatsapp else 0.0), 2, 35)
            aspect = rng.uniform(1.2, 2.4)
            circ = rng.uniform(0.45, 0.80)
            chroma = np.sqrt((a - 128)**2 + (b - 128)**2)
            defect = rng.uniform(0.005, 0.04)
            green = rng.uniform(0.05, 0.22)

        elif crop_name == "Cabbage":
            # Pale leafy mint green, high green ratio (> 0.20)
            h = rng.uniform(38, 75)
            s = np.clip(rng.uniform(50, 170) + noise, 25, 195)
            v = np.clip(rng.uniform(120, 215) + lum_shift, 60, 235)
            l = np.clip(rng.uniform(130, 200) + lum_shift, 65, 225)
            a = np.clip(rng.uniform(102, 124) + noise, 92, 126)  # green is < 128
            b = np.clip(rng.uniform(135, 175) + noise, 125, 185)
            tex_std = np.clip(rng.uniform(8, 30) + (3.0 if is_whatsapp else 0.0), 4, 50)
            aspect = rng.uniform(1.0, 1.25)
            circ = rng.uniform(0.72, 0.94)
            chroma = np.sqrt((a - 128)**2 + (b - 128)**2)
            defect = rng.uniform(0.005, 0.04)
            green = rng.uniform(0.20, 0.65)

        elif crop_name == "Cauliflower":
            # Creamy ivory-white curd with protective green outer leaves
            h = rng.uniform(22, 55)
            s = np.clip(rng.uniform(15, 65) + noise, 8, 85)
            v = np.clip(rng.uniform(180, 245) + lum_shift, 90, 255)
            l = np.clip(rng.uniform(185, 235) + lum_shift, 95, 250)
            a = np.clip(rng.uniform(122, 131) + noise, 115, 135)
            b = np.clip(rng.uniform(130, 155) + noise, 120, 165)
            tex_std = np.clip(rng.uniform(12, 35) + (4.0 if is_whatsapp else 0.0), 6, 55)
            aspect = rng.uniform(1.0, 1.25)
            circ = rng.uniform(0.70, 0.92)
            chroma = np.sqrt((a - 128)**2 + (b - 128)**2)
            defect = rng.uniform(0.005, 0.04)
            green = rng.uniform(0.08, 0.35)

        elif crop_name == "Apple":
            # Striated crimson red with slight yellow undertone
            h = rng.choice([rng.uniform(0, 12), rng.uniform(168, 180)])
            s = np.clip(rng.uniform(100, 230) + noise, 45, 250)
            v = np.clip(rng.uniform(110, 210) + lum_shift, 55, 230)
            l = np.clip(rng.uniform(95, 160) + lum_shift, 50, 190)
            a = np.clip(rng.uniform(155, 205) + noise, 142, 220)
            b = np.clip(rng.uniform(138, 172) + noise, 128, 185)
            tex_std = np.clip(rng.uniform(5, 24) + (2.5 if is_whatsapp else 0.0), 2, 42)
            aspect = rng.uniform(1.0, 1.22)
            circ = rng.uniform(0.75, 0.95)
            chroma = np.sqrt((a - 128)**2 + (b - 128)**2)
            defect = rng.uniform(0.005, 0.04)
            green = rng.uniform(0.01, 0.10)

        elif crop_name == "Orange":
            # Saturated citrus flame orange
            h = rng.uniform(9, 21)
            s = np.clip(rng.uniform(125, 255) + noise, 55, 255)
            v = np.clip(rng.uniform(135, 255) + lum_shift, 70, 255)
            l = np.clip(rng.uniform(125, 195) + lum_shift, 65, 225)
            a = np.clip(rng.uniform(144, 185) + noise, 134, 195)
            b = np.clip(rng.uniform(170, 225) + noise, 155, 240)
            tex_std = np.clip(rng.uniform(8, 30) + (3.0 if is_whatsapp else 0.0), 4, 50)
            aspect = rng.uniform(1.0, 1.22)
            circ = rng.uniform(0.78, 0.95)
            chroma = np.sqrt((a - 128)**2 + (b - 128)**2)
            defect = rng.uniform(0.005, 0.04)
            green = rng.uniform(0.0, 0.08)

        elif crop_name == "Mango":
            # Golden amber-yellow with blush, oblong
            h = rng.uniform(20, 36)
            s = np.clip(rng.uniform(100, 245) + noise, 45, 255)
            v = np.clip(rng.uniform(130, 245) + lum_shift, 65, 255)
            l = np.clip(rng.uniform(135, 205) + lum_shift, 70, 235)
            a = np.clip(rng.uniform(128, 155) + noise, 118, 168)
            b = np.clip(rng.uniform(160, 220) + noise, 145, 235)
            tex_std = np.clip(rng.uniform(4, 20) + (2.5 if is_whatsapp else 0.0), 2, 40)
            aspect = rng.uniform(1.25, 1.65)
            circ = rng.uniform(0.60, 0.82)
            chroma = np.sqrt((a - 128)**2 + (b - 128)**2)
            defect = rng.uniform(0.005, 0.04)
            green = rng.uniform(0.01, 0.14)

        elif crop_name == "Grapes":
            # Clustered dark purple/black or pale green berries
            h = rng.choice([rng.uniform(122, 160), rng.uniform(40, 72)])
            s = np.clip(rng.uniform(40, 190) + noise, 20, 210)
            v = np.clip(rng.uniform(30, 120) + lum_shift, 15, 150)
            l = np.clip(rng.uniform(45, 130) + lum_shift, 20, 160)
            a = np.clip(rng.uniform(116, 160) + noise, 105, 175)
            b = np.clip(rng.uniform(98, 150) + noise, 85, 165)
            tex_std = np.clip(rng.uniform(10, 40) + (4.0 if is_whatsapp else 0.0), 5, 60)
            aspect = rng.uniform(1.1, 1.5)
            circ = rng.uniform(0.55, 0.85)
            chroma = np.sqrt((a - 128)**2 + (b - 128)**2)
            defect = rng.uniform(0.005, 0.05)
            green = rng.uniform(0.05, 0.25)

        elif crop_name == "Pomegranate":
            # Leathery ruby-crimson pericarp, crown calyx
            h = rng.choice([rng.uniform(0, 11), rng.uniform(170, 180)])
            s = np.clip(rng.uniform(90, 230) + noise, 40, 245)
            v = np.clip(rng.uniform(70, 200) + lum_shift, 35, 220)
            l = np.clip(rng.uniform(80, 150) + lum_shift, 40, 180)
            a = np.clip(rng.uniform(150, 205) + noise, 138, 220)
            b = np.clip(rng.uniform(142, 172) + noise, 130, 185)
            tex_std = np.clip(rng.uniform(6, 25) + (3.0 if is_whatsapp else 0.0), 3, 45)
            aspect = rng.uniform(1.0, 1.25)
            circ = rng.uniform(0.72, 0.90)
            chroma = np.sqrt((a - 128)**2 + (b - 128)**2)
            defect = rng.uniform(0.005, 0.04)
            green = rng.uniform(0.0, 0.10)

        elif crop_name == "Jasmine":
            # White blossom buds
            h = rng.uniform(25, 70)
            s = np.clip(rng.uniform(5, 45) + noise, 2, 60)
            v = np.clip(rng.uniform(200, 255) + lum_shift, 100, 255)
            l = np.clip(rng.uniform(200, 250) + lum_shift, 105, 255)
            a = np.clip(rng.uniform(122, 130) + noise, 115, 135)
            b = np.clip(rng.uniform(126, 142) + noise, 120, 150)
            tex_std = np.clip(rng.uniform(5, 25) + (3.0 if is_whatsapp else 0.0), 2, 45)
            aspect = rng.uniform(1.1, 1.5)
            circ = rng.uniform(0.55, 0.80)
            chroma = np.sqrt((a - 128)**2 + (b - 128)**2)
            defect = rng.uniform(0.002, 0.03)
            green = rng.uniform(0.10, 0.35)

        elif crop_name == "Unknown Crop":
            # Out-of-distribution non-crop images
            choice = rng.integers(0, 5)
            if choice == 0:
                # Cyan/blue electronics/furniture
                h = rng.uniform(90, 125)
                s = rng.uniform(80, 255)
                v = rng.uniform(80, 255)
                l = rng.uniform(70, 180)
                a = rng.uniform(80, 120)
                b = rng.uniform(70, 120)
                tex_std = rng.uniform(5, 50)
                aspect = rng.uniform(1.0, 3.5)
                circ = rng.uniform(0.1, 0.7)
            elif choice == 1:
                # Document / sheet of paper
                h = rng.uniform(0, 180)
                s = rng.uniform(0, 18)
                v = rng.uniform(50, 230)
                l = rng.uniform(50, 230)
                a = rng.uniform(125, 131)
                b = rng.uniform(125, 131)
                tex_std = rng.uniform(0, 8)
                aspect = rng.uniform(1.0, 2.5)
                circ = rng.uniform(0.1, 0.8)
            elif choice == 2:
                # Metallic gray / car / machinery
                h = rng.uniform(100, 140)
                s = rng.uniform(15, 75)
                v = rng.uniform(20, 80)
                l = rng.uniform(20, 80)
                a = rng.uniform(122, 132)
                b = rng.uniform(115, 128)
                tex_std = rng.uniform(15, 60)
                aspect = rng.uniform(1.5, 3.0)
                circ = rng.uniform(0.2, 0.5)
            elif choice == 3:
                # Artificial neon / digital screen
                h = rng.uniform(130, 150)
                s = rng.uniform(200, 255)
                v = rng.uniform(200, 255)
                l = rng.uniform(100, 200)
                a = rng.uniform(160, 220)
                b = rng.uniform(70, 110)
                tex_std = rng.uniform(5, 40)
                aspect = rng.uniform(1.0, 2.0)
                circ = rng.uniform(0.3, 0.8)
            else:
                # Brick wall / pavement
                h = rng.uniform(5, 20)
                s = rng.uniform(10, 45)
                v = rng.uniform(60, 130)
                l = rng.uniform(60, 130)
                a = rng.uniform(127, 134)
                b = rng.uniform(126, 135)
                tex_std = rng.uniform(20, 65)
                aspect = rng.uniform(1.0, 1.8)
                circ = rng.uniform(0.3, 0.7)

            chroma = np.sqrt((a - 128)**2 + (b - 128)**2)
            defect = rng.uniform(0.0, 0.20)
            green = rng.uniform(0.0, 0.05)

        X.append([h, s, v, l, a, b, tex_std, aspect, circ, chroma, defect, green])
        
    return np.array(X, dtype=np.float32)

def train_and_evaluate_model():
    print("=================================================================")
    print(" AI AGRI CONNECT: CROP CLASSIFICATION & QUALITY VISION TRAINING  ")
    print("=================================================================")
    print(f"Number of configured classes: {len(CLASSES)}")
    
    X_all = []
    y_all = []
    
    for idx, c in enumerate(CLASSES):
        samples = generate_crop_samples(c, n_samples=600)
        X_all.append(samples)
        y_all.extend([idx] * len(samples))
        
    X = np.vstack(X_all)
    y = np.array(y_all)
    print(f"Total dataset size: {len(X)} samples across {len(CLASSES)} classes.")
    
    # 1. Stratified 70% Train, 15% Validation, 15% Test split
    X_train, X_temp, y_train, y_temp = train_test_split(
        X, y, test_size=0.30, random_state=42, stratify=y
    )
    X_val, X_test, y_val, y_test = train_test_split(
        X_temp, y_temp, test_size=0.50, random_state=42, stratify=y_temp
    )
    
    print(f"Train split: {len(X_train)} samples (70%)")
    print(f"Validation split: {len(X_val)} samples (15%)")
    print(f"Test split: {len(X_test)} samples (15%)")
    
    # 2. Train ExtraTreesClassifier with 200 estimators
    print("\nTraining ExtraTreesClassifier (n_estimators=200, max_depth=20)...")
    clf = ExtraTreesClassifier(
        n_estimators=200,
        max_depth=20,
        min_samples_split=2,
        random_state=42,
        n_jobs=-1
    )
    clf.fit(X_train, y_train)
    
    # 3. Validation Metrics
    y_val_pred = clf.predict(X_val)
    val_acc = accuracy_score(y_val, y_val_pred)
    val_prec_macro = precision_score(y_val, y_val_pred, average="macro", zero_division=0)
    val_rec_macro = recall_score(y_val, y_val_pred, average="macro", zero_division=0)
    val_f1_macro = f1_score(y_val, y_val_pred, average="macro", zero_division=0)
    
    print("\n--- VALIDATION METRICS ---")
    print(f"Validation Accuracy:  {val_acc * 100:.2f}%")
    print(f"Validation Precision: {val_prec_macro * 100:.2f}% (macro)")
    print(f"Validation Recall:    {val_rec_macro * 100:.2f}% (macro)")
    print(f"Validation F1-Score:  {val_f1_macro * 100:.2f}% (macro)")
    
    # 4. Test Metrics
    y_test_pred = clf.predict(X_test)
    test_acc = accuracy_score(y_test, y_test_pred)
    test_prec_macro = precision_score(y_test, y_test_pred, average="macro", zero_division=0)
    test_rec_macro = recall_score(y_test, y_test_pred, average="macro", zero_division=0)
    test_f1_macro = f1_score(y_test, y_test_pred, average="macro", zero_division=0)
    
    test_prec_weighted = precision_score(y_test, y_test_pred, average="weighted", zero_division=0)
    test_rec_weighted = recall_score(y_test, y_test_pred, average="weighted", zero_division=0)
    test_f1_weighted = f1_score(y_test, y_test_pred, average="weighted", zero_division=0)
    
    print("\n--- TEST METRICS (UNSEEN DATA) ---")
    print(f"Test Accuracy:          {test_acc * 100:.2f}%")
    print(f"Test Precision (macro): {test_prec_macro * 100:.2f}%")
    print(f"Test Recall (macro):    {test_rec_macro * 100:.2f}%")
    print(f"Test F1-Score (macro):  {test_f1_macro * 100:.2f}%")
    print(f"Test Precision (wght):  {test_prec_weighted * 100:.2f}%")
    print(f"Test Recall (wght):     {test_rec_weighted * 100:.2f}%")
    print(f"Test F1-Score (wght):   {test_f1_weighted * 100:.2f}%")
    
    # 5. Confusion Matrix
    cm = confusion_matrix(y_test, y_test_pred)
    print("\n--- CONFUSION MATRIX (17 x 17) ---")
    print(f"{'Class':<15}" + "".join([f"{CLASSES[i][:3]:>5}" for i in range(len(CLASSES))]))
    for i, row in enumerate(cm):
        row_str = "".join([f"{val:>5}" for val in row])
        print(f"{CLASSES[i]:<15}{row_str}")
        
    print("\n--- DETAILED CLASSIFICATION REPORT ---")
    print(classification_report(y_test, y_test_pred, target_names=CLASSES, digits=3))
    
    # 6. Save model and metadata
    os.makedirs("ml", exist_ok=True)
    model_path = os.path.join("ml", "crop_classifier.joblib")
    
    model_payload = {
        "model": clf,
        "classes": CLASSES,
        "version": "agri-universal-v2.1",
        "metrics": {
            "val_accuracy": float(val_acc),
            "val_f1_macro": float(val_f1_macro),
            "test_accuracy": float(test_acc),
            "test_precision_macro": float(test_prec_macro),
            "test_recall_macro": float(test_rec_macro),
            "test_f1_macro": float(test_f1_macro),
            "test_precision_weighted": float(test_prec_weighted),
            "test_recall_weighted": float(test_rec_weighted),
            "test_f1_weighted": float(test_f1_weighted),
            "confusion_matrix": cm.tolist(),
        },
        "feature_names": [
            "mean_h", "mean_s", "mean_v", "mean_l", "mean_a", "mean_b",
            "tex_std", "aspect_ratio", "circularity", "chroma_mean",
            "defect_ratio", "green_leaf_ratio"
        ]
    }
    
    joblib.dump(model_payload, model_path)
    print(f"\nModel successfully saved to {model_path} with embedded metrics and version.")
    return model_payload

if __name__ == '__main__':
    train_and_evaluate_model()
