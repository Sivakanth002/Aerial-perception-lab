import os
import time
from contextlib import asynccontextmanager
from typing import Optional

from fastapi import FastAPI, File, Form, HTTPException, Query, Request, UploadFile, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.model_service import model_service
from app.schemas import HealthResponse, PredictionResponse

ALLOWED_CONTENT_TYPES = {
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
}
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
MAX_FILE_SIZE = 50 * 1024 * 1024  # 50 MB limit for high-res aerial frames


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Loads the trained YOLO11n checkpoint once on application startup.
    Ensures model weights and CUDA context stay hot across all subsequent requests.
    """
    print("[FastAPI] Commencing server startup...")
    try:
        model_service.load_model()
        print("[FastAPI] YOLO11n checkpoint ready for live perception requests.")
    except Exception as exc:
        print(f"[FastAPI] CRITICAL: Failed to load YOLO checkpoint: {exc}")
        model_service.load_error = str(exc)
        model_service.is_loaded = False
    yield
    print("[FastAPI] Commencing server shutdown...")


app = FastAPI(
    title="Aerial Perception Lab - CV Inference API",
    description="Local high-performance YOLO perception API for drone orthophoto detection and telemetry.",
    version="1.0.0",
    lifespan=lifespan,
)

# Configure CORS for local Next.js frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-Backend-Lifecycle-Ms", "X-Backend-Process-Ms"],
)


@app.middleware("http")
async def add_backend_lifecycle_timing(request: Request, call_next):
    """
    Measures server application-processing duration (pre-response):
    from middleware entry through routing, multipart body parsing,
    route handler execution, and in-memory response object creation.

    NOTE ON SCOPE: This timer stops when call_next(request) returns the Response object.
    It measures backend application processing duration before the response body is streamed
    over the TCP socket to the client. It does NOT measure network transfer time or client
    reception. Complete round-trip duration is measured separately on the client.
    """
    process_start = time.perf_counter()
    response = await call_next(request)
    process_ms = round((time.perf_counter() - process_start) * 1000.0, 2)
    response.headers["X-Backend-Process-Ms"] = str(process_ms)
    response.headers["X-Backend-Lifecycle-Ms"] = str(process_ms)
    return response


@app.get("/", tags=["General"])
async def root():
    return {
        "service": "Aerial Perception Lab API",
        "version": "1.0.0",
        "docs_url": "/docs",
        "health_url": "/health",
        "predict_url": "/predict",
    }


@app.get("/health", response_model=HealthResponse, tags=["Diagnostics"])
@app.get("/api/health", response_model=HealthResponse, tags=["Diagnostics"])
async def get_health():
    """
    Reports whether the local API and YOLO model are loaded and ready on GPU/CPU.
    Does not report ready until model initialization has successfully completed.
    """
    is_ready = bool(model_service.is_loaded and model_service.model is not None)
    status_str = "online" if is_ready else ("error" if model_service.load_error else "degraded")

    return HealthResponse(
        status=status_str,
        api_version="1.0.0",
        model_loaded=is_ready,
        checkpoint_path=model_service.checkpoint_path,
        model_architecture="YOLO11n-VisDrone",
        device=model_service.device,
        device_name=model_service.device_name,
        cuda_available=model_service.cuda_available,
        cuda_version=model_service.cuda_version,
        cudnn_version=model_service.cudnn_version,
        pytorch_version=model_service.pytorch_version,
        precision=model_service.precision,
        input_resolution=model_service.default_imgsz,
        load_error=model_service.load_error,
        classes=model_service.classes if is_ready else {},
    )


@app.post("/predict", response_model=PredictionResponse, tags=["Inference"])
@app.post("/api/predict", response_model=PredictionResponse, tags=["Inference"])
async def predict_image(
    file: UploadFile = File(..., description="Aerial survey image (JPEG, PNG, or WebP)"),
    conf: float = Form(0.25, description="Confidence score threshold (0.05 to 0.95)"),
    iou: float = Form(0.45, description="IoU threshold for Non-Maximum Suppression (0.1 to 0.9)"),
    imgsz: int = Form(640, description="Model inference resolution"),
):
    """
    Accepts an aerial survey image, executes genuine YOLO inference using the loaded model,
    and returns detected bounding boxes, classes, confidences, and processing timings.
    """
    if not model_service.is_loaded or model_service.model is None:
        err_msg = model_service.load_error or "YOLO model is not loaded or failed to initialize during startup."
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Perception engine offline: {err_msg}",
        )

    # Start route handler timer.
    # Note on scope: multipart parsing has already completed by FastAPI/Starlette before this handler is entered.
    # This timer measures payload buffer read, format validation, PIL image decode, YOLO inference execution,
    # and detection formatting. It stops before Pydantic response validation and HTTP serialization.
    handler_start = time.perf_counter()

    # Validate filename extension
    filename = file.filename or "unknown"
    _, ext = os.path.splitext(filename.lower())
    if ext not in ALLOWED_EXTENSIONS and file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file format '{ext or file.content_type}'. Must be JPEG, PNG, or WebP.",
        )

    # Read payload bytes
    try:
        content = await file.read()
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to read uploaded file payload: {str(exc)}",
        )

    if len(content) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file payload is empty (0 bytes).",
        )

    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds maximum allowed size of {MAX_FILE_SIZE // (1024 * 1024)} MB.",
        )

    # Clamp thresholds to sensible bounds
    conf = max(0.01, min(0.99, conf))
    iou = max(0.01, min(0.99, iou))
    imgsz = max(320, min(1920, imgsz))

    # Execute actual YOLO inference
    try:
        prediction_result = model_service.predict(
            image_bytes=content,
            conf_threshold=conf,
            iou_threshold=iou,
            imgsz=imgsz,
        )
        handler_end = time.perf_counter()
        route_handler_ms = round((handler_end - handler_start) * 1000.0, 2)
        prediction_result["timings"]["route_handler_ms"] = route_handler_ms
        prediction_result["timings"]["backend_request_ms"] = route_handler_ms  # backward compatibility alias
        return PredictionResponse(**prediction_result)
    except ValueError as ve:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Image decoding error: {str(ve)}",
        )
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Model inference failed: {str(exc)}",
        )
