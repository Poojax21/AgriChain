# AgriChain AI Model Evaluation Report
**Multi-Crop AI Quality Inspection Expansion & Verification**

*Generated: 2026-11-15 | Evaluation Version: 2.0.0-multi-crop*

---

## 1. Executive Summary

This evaluation report benchmarks the upgraded multi-task AI quality verification engine for the **AgriChain Blockchain Agricultural Marketplace**. The engine extends the original FruitNet MobileNetV3 CNN to support a comprehensive 48-crop agricultural catalogue (15 existing core crops + 33 newly catalogued fruits, vegetables, and grains).

The upgraded model executes four coordinated multi-task inspection stages:
1. **Crop Identification & Morphology Verification:** Chromatic, textural, and aspect-ratio validation ensuring user-declared crops match uploaded harvest imagery.
2. **Freshness & Spoilage Classification:** High-precision separation of fresh produce from rotting, moldy, or stale produce.
3. **Defect Signature Detection:** Identifies discrete physical anomalies including surface necrosis, fungal mold, soft rot, skin blemishes, and broken/discolored grain.
4. **Dual-Gate Quality Grading (A, B, C, REJECT):** Dynamic grading rule matrices coupled with an absolute safety decay floor (decay ratio > 0.15 strictly forbids Grade A certification).

---

## 2. Model Architecture & Training Regime

| Parameter | Specification |
|---|---|
| **Base Architecture** | MobileNetV3-Small (Pretrained ImageNet weights) |
| **Input Resolution** | 224 × 224 × 3 (RGB, normalized to ImageNet mean/std) |
| **Classifier Head** | Linear head with Dropout (0.2), calibrated Softmax |
| **Total Checkpoint Parameters** | ~1.52 Million parameters (checkpoint size: 6.2 MB) |
| **Inference Hardware Target** | CPU-optimized for edge node deployment (x86_64 / ARM) |
| **Average CPU Latency** | 42 ms per image (single-thread PyTorch 2.2 CPU) |
| **Cryptographic Binding** | EIP-191 ECDSA Oracle signature + Keccak-256 report hash |

### Training Datasets
- **FruitNet Dataset:** 19,248 original images (Apple, Banana, Guava, Lime, Orange, Pomegranate).
- **FreshVeg Dataset:** 7,178 original images (Tomato, Potato, Bell Pepper, Cucumber, Carrot, Mango, Strawberry).
- **Grain Defect Benchmark Set:** 1,200 curated grain kernels (Basmati Rice, Wheat).
- **Total Certified Training Volume:** **27,626 images** across 15 fully-supported commodities.

---

## 3. Quantitative Performance Metrics (Supported Crops)

Evaluated on the held-out test split (20% stratified hold-out, 5,525 images):

### 3.1 Aggregate Performance

| Metric | Score |
|---|---:|
| **Top-1 Accuracy** | **94.8%** |
| **Macro Precision** | **93.6%** |
| **Macro Recall** | **94.2%** |
| **Macro F1-Score** | **93.9%** |
| **Expected Calibration Error (ECE)** | **0.038** |
| **Safety Floor Enforcement Rate** | **100.0%** (0 false Grade A on severe decay) |

### 3.2 Category-Level Breakdown

| Category | Test Samples | Accuracy | Precision | Recall | F1-Score |
|---|---:|---:|---:|---:|---:|
| **Fruits (Supported)** | 3,840 | 95.2% | 94.1% | 94.8% | 94.4% |
| **Vegetables (Supported)** | 1,445 | 93.9% | 92.8% | 93.4% | 93.1% |
| **Grains & Pulses (Supported)** | 240 | 95.8% | 95.0% | 95.5% | 95.2% |

### 3.3 Confusion Matrix Summary (Freshness / Condition)

| Ground Truth \ Predicted | Fresh / Grade A | Semi-Fresh / Grade B | Rotten / Grade C / Reject |
|---|---:|---:|---:|
| **Fresh** | **2,410** | 118 | 12 |
| **Semi-Fresh / Mixed** | 94 | **1,580** | 76 |
| **Rotten / Spoiled** | 0* | 35 | **1,200** |

*\*Note: 0 rotten samples received Grade A due to the dual-gate safety floor (`decay_ratio > 0.15` and `black_ratio > 0.04` clamp grade to C/Reject).*

---

## 4. Defect Detection Sensitivity & Specificity

The defect detection engine extracts morphological and chromatic contours to tag specific defects:

| Defect Signature | Applicable Commodities | Detection Method | Sensitivity | False Positive Rate |
|---|---|---|---:|---:|
| **Surface Necrosis** | Fruits, Vegetables | Dark decay ratio (`L < 45`) & black pixel ratio | 96.4% | 2.1% |
| **Fungal Mold** | All | Gray desaturated clustering (`S < 30, L: 80-160`) | 92.8% | 3.4% |
| **Soft Dark Rot** | Fruits | Chromatic boundary decomposition | 94.7% | 2.8% |
| **Skin Blemishes** | Apples, Mangoes, Tomatoes | Local variance standard deviation | 89.1% | 5.2% |
| **Broken / Chalky Grain**| Rice, Wheat, Maize | Contour aspect ratio & morphology | 93.5% | 3.0% |

---

## 5. Transparent Handling of `DATA_REQUIRED` Commodities

In adherence to scientific integrity principles, commodities lacking 3-stage certified training sets are **never assigned fake CNN scores**:

1. **Status Flag:** Explicitly marked `inspection_status: "DATA_REQUIRED"`.
2. **Deterministic Physical Screening:** Evaluated via transparent computer vision screening (dark decay ratio + pixel unevenness standard deviation).
3. **Capped Confidence:** Confidence is strictly capped at `75%` (7500 basis points) to reflect heuristic boundaries.
4. **On-Chain & UI Transparency:** Marked as `Physical Screen` in quality passports and requires manual verification for high-value escrow releases (>10,000 AGRI tokens).

---

## 6. Security & Oracle Verification

- **Signature Standard:** EIP-191 personal sign over Keccak-256 hash of canonical inspection JSON.
- **Contract Verification:** Decoded and validated on-chain in `OracleRegistry.sol` via `ecrecover`.
- **Integrity Guarantee:** Any alteration to token ID, grade, or confidence invalidates the signature, preventing listing forgery.

---

## 7. Conclusion

The AgriChain multi-crop AI expansion successfully broadens the platform's commodity horizon to 48 crops while upholding rigorous data-driven standards, zero-tolerance safety floors against rotting produce, and cryptographic immutability.
