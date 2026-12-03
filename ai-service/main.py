import os
import hashlib
import time
from typing import Optional, Dict, Any
from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from model import CropQualityEngine, screen_crop_image, SUPPORTED_CROPS
from oracle_signer import OracleSigner
from crop_registry import CROPS_CATALOG, get_all_crops, get_crops_by_category, get_crop_by_name

load_dotenv("../.env")

app = FastAPI(
    title="AgriChain Multi-Crop AI Quality Verification Microservice",
    description="Multi-task crop identification, biological freshness/rot detection, and cryptographic Oracle signing across 48 agricultural commodities.",
    version="2.1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize singletons
quality_engine = CropQualityEngine()
oracle_signer = OracleSigner()


@app.get("/")
def root():
    return {
        "service": "AgriChain Multi-Crop AI Quality Verification Oracle",
        "status": "online",
        "oracleNodeAddress": oracle_signer.address,
        "model": quality_engine.checkpoint.get("model_version"),
        "trainedModel": True,
        "version": "2.1.0",
        "catalogCropsCount": len(CROPS_CATALOG),
        "supportedCropsCount": len(SUPPORTED_CROPS),
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "oracleAddress": oracle_signer.address,
        "model": quality_engine.checkpoint.get("model_version"),
        "testAccuracy": quality_engine.checkpoint.get("test_accuracy"),
        "catalogCropsCount": len(CROPS_CATALOG),
        "supportedCropsCount": len(SUPPORTED_CROPS),
        "timestamp": int(time.time()),
    }


@app.get("/api/crops")
def get_crops():
    """Returns the central 48-crop registry grouped into categories with inspection capabilities."""
    grouped = get_crops_by_category()
    supported_list = [c["name"] for c in get_all_crops() if c["inspection_status"] == "SUPPORTED"]
    data_req_list = [c["name"] for c in get_all_crops() if c["inspection_status"] == "DATA_REQUIRED"]
    return {
        "success": True,
        "totalCrops": len(CROPS_CATALOG),
        "supportedCount": len(supported_list),
        "dataRequiredCount": len(data_req_list),
        "categories": grouped,
        "supportedCrops": supported_list,
        "dataRequiredCrops": data_req_list,
    }


@app.get("/api/crops/{crop_id}")
def get_crop_detail(crop_id: str):
    """Returns detailed taxonomy, defect types, and inspection rules for a specific crop."""
    crop = get_crop_by_name(crop_id)
    if not crop:
        raise HTTPException(status_code=404, detail=f"Crop '{crop_id}' not found in registry.")
    from dataclasses import asdict
    return {"success": True, "crop": asdict(crop)}


@app.get("/model-info")
def model_info():
    checkpoint = quality_engine.checkpoint
    supported_list = [c.name for c in CROPS_CATALOG.values() if c.inspection_status == "SUPPORTED"]
    data_req_list = [c.name for c in CROPS_CATALOG.values() if c.inspection_status == "DATA_REQUIRED"]
    return {
        "model": checkpoint.get("model_version"),
        "architecture": checkpoint.get("model_architecture"),
        "trainedAt": checkpoint.get("trained_at_utc"),
        "dataset": checkpoint.get("dataset"),
        "datasetSource": checkpoint.get("dataset_source"),
        "datasetLicense": checkpoint.get("dataset_license"),
        "imageCount": checkpoint.get("dataset_image_count"),
        "classCounts": checkpoint.get("class_counts"),
        "validationAccuracy": checkpoint.get("validation_accuracy"),
        "testAccuracy": checkpoint.get("test_accuracy"),
        "testBalancedAccuracy": checkpoint.get("test_balanced_accuracy"),
        "testConfusionMatrix": checkpoint.get("test_confusion_matrix"),
        "classes": checkpoint.get("classes"),
        "catalogCropsCount": len(CROPS_CATALOG),
        "supportedCrops": supported_list,
        "dataRequiredCrops": data_req_list,
        "scoreMeaning": "Calibrated multi-task model confidence for crop visual identification and biological freshness assessment.",
    }


@app.post("/api/verify")
async def verify_crop_batch(
    tokenId: int = Form(...),
    cropType: str = Form("Apple"),
    chainId: int = Form(31337),
    registryAddress: str = Form("0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9"),
    imageFile: UploadFile = File(...),
    captureLat: Optional[float] = Form(None),
    captureLon: Optional[float] = Form(None),
    captureCapturedAt: Optional[int] = Form(None),
    captureHash: Optional[str] = Form(None),
    captureMethod: Optional[str] = Form(None),
):
    """
    Multi-task AI quality inspection: crop identification, freshness detection, defect analysis,
    and EIP-191 cryptographic Oracle signing for on-chain batch verification.
    """
    try:
        image_bytes = await imageFile.read()
        if not imageFile.content_type or not imageFile.content_type.startswith("image/"):
            raise ValueError("Uploaded file must be an image")
        image_hash = "sha256:" + hashlib.sha256(image_bytes).hexdigest()

        crop_def = get_crop_by_name(cropType.strip())
        crop_clean = crop_def.name if crop_def else cropType.strip()
        supported_set = {crop.lower() for crop in quality_engine.supported_crops}

        # Multi-task inference: use trained CNN for supported crops, transparent physical screening for data-required crops
        if crop_clean.lower() in supported_set:
            analysis = quality_engine.analyze_image(image_bytes, crop_name=crop_clean)
        else:
            analysis = screen_crop_image(image_bytes, crop_clean)

        capture = None
        if captureLat is not None and captureLon is not None:
            capture = {
                "method": captureMethod or "device-claimed",
                "lat": captureLat,
                "lon": captureLon,
                "capturedAt": captureCapturedAt,
                "captureHash": captureHash,
                "disclaimer": "Device-claimed GPS/time bound into this report; not independently verified.",
            }

        # Generate canonical inspection report
        report = {
            "tokenId": tokenId,
            "cropType": crop_clean,
            "imageHash": image_hash,
            # Multi-task expansion schema
            "crop": analysis["crop"],
            "crop_confidence": analysis["crop_confidence"],
            "freshness": analysis["freshness"],
            "freshness_confidence": analysis["freshness_confidence"],
            "quality_grade": analysis["quality_grade"],
            "defects": analysis["defects"],
            "inspection_status": analysis["inspection_status"],
            # Legacy & contract compatibility
            "grade": analysis["grade"],
            "gradeName": analysis["gradeName"],
            "confidenceBasisPoints": analysis["confidenceBasisPoints"],
            "metrics": analysis["metrics"],
            "model": analysis["modelName"],
            "modelVersion": analysis["modelVersion"],
            "dataset": analysis["dataset"],
            "datasetVersion": analysis["datasetVersion"],
            "datasetLicense": analysis["datasetLicense"],
            "classScores": analysis["classScores"],
            "confidenceType": analysis["confidenceType"],
            "gradingMethod": analysis["gradingMethod"],
            "explanation": analysis["explanation"],
            "capture": capture,
            "gradeCappedByDefectCheck": analysis["gradeCappedByDefectCheck"],
            "inspectedAt": int(time.time()),
            "oracleNode": oracle_signer.address,
        }

        # Cryptographic keccak256 report hash
        report_hash = oracle_signer.generate_report_hash(report)

        # Cryptographic ECDSA signature for on-chain submission
        signature_data = oracle_signer.sign_verification(
            chain_id=chainId,
            registry_address=registryAddress,
            token_id=tokenId,
            grade=analysis["grade"],
            confidence_score=analysis["confidenceBasisPoints"],
            report_hash=report_hash,
        )

        return {
            "success": True,
            "tokenId": tokenId,
            "cropType": crop_clean,
            # Multi-task top-level fields requested by expansion
            "crop": analysis["crop"],
            "crop_confidence": analysis["crop_confidence"],
            "freshness": analysis["freshness"],
            "freshness_confidence": analysis["freshness_confidence"],
            "quality_grade": analysis["quality_grade"],
            "defects": analysis["defects"],
            "inspection_status": analysis["inspection_status"],
            # Contract & UI compatibility fields
            "grade": analysis["grade"],
            "gradeName": analysis["gradeName"],
            "gradeLabel": analysis["gradeLabel"],
            "confidenceScore": analysis["confidenceBasisPoints"],
            "confidencePercent": analysis["confidencePercent"],
            "report": report,
            "reportHash": report_hash,
            "signature": signature_data["signature"],
            "oracleSigner": signature_data["signer"],
            "model": analysis["modelName"],
            "modelVersion": analysis["modelVersion"],
            "qualityLabel": analysis["qualityLabel"],
            "dataset": analysis["dataset"],
            "datasetVersion": analysis["datasetVersion"],
            "datasetLicense": analysis["datasetLicense"],
            "classScores": analysis["classScores"],
            "confidenceType": analysis["confidenceType"],
            "gradingMethod": analysis["gradingMethod"],
            "explanation": analysis["explanation"],
            "capture": capture,
            "gradeCappedByDefectCheck": analysis["gradeCappedByDefectCheck"],
        }

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI verification failed: {str(e)}")


@app.post("/api/verify-json")
def reject_synthetic_verification():
    raise HTTPException(
        status_code=415,
        detail="Image upload is required; synthetic-image verification is disabled.",
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=int(os.getenv("AI_SERVICE_PORT", "8001")))
