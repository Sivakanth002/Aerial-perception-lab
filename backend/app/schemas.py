from typing import Dict, List, Optional
from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    status: str = Field(..., description="Overall status of the backend API service")
    api_version: str = Field(default="1.0.0", description="API version")
    model_loaded: bool = Field(..., description="Whether the YOLO model is loaded into memory")
    checkpoint_path: str = Field(..., description="Path to the active model checkpoint")
    model_architecture: str = Field(..., description="Model architecture designation")
    device: str = Field(..., description="Computation device (e.g. cuda:0 or cpu)")
    device_name: str = Field(..., description="Human-readable device / GPU name")
    cuda_available: bool = Field(..., description="True if PyTorch detects an active CUDA GPU")
    cuda_version: Optional[str] = Field(default=None, description="CUDA version used to build PyTorch (torch.version.cuda), if available")
    cudnn_version: Optional[int] = Field(default=None, description="Actual cuDNN runtime version, if available")
    pytorch_version: Optional[str] = Field(default=None, description="Actual PyTorch version, if available")
    precision: Optional[str] = Field(default=None, description="Model parameter precision/dtype (e.g. FP32)")
    input_resolution: Optional[int] = Field(default=640, description="Default inference input resolution baseline in pixels")
    load_error: Optional[str] = Field(default=None, description="Error message if model loading failed")
    classes: Dict[int, str] = Field(..., description="Map of class IDs to class names")


class BoundingBox(BaseModel):
    x1: float
    y1: float
    x2: float
    y2: float


class DetectionItem(BaseModel):
    target_id: str = Field(..., description="Formatted detection ID (e.g. DET-001)")
    class_id: int = Field(..., description="Numeric class ID")
    class_name: str = Field(..., description="Class name from model training vocabulary")
    confidence: float = Field(..., description="Confidence probability (0.0 to 1.0)")
    bbox: List[float] = Field(..., description="Pixel coordinates [x1, y1, x2, y2]")
    normalized_bbox: List[float] = Field(..., description="Normalized coordinates [0..1] [nx1, ny1, nx2, ny2]")
    area_pixels: float = Field(..., description="Bounding box area in pixels")


class TimingMetrics(BaseModel):
    preprocess_ms: float = Field(..., description="Ultralytics image preprocessing time in milliseconds (letterboxing, tensor conversion)")
    inference_ms: float = Field(..., description="PyTorch model core forward pass execution time in milliseconds")
    postprocess_ms: float = Field(..., description="Ultralytics NMS and bounding-box extraction time in milliseconds")
    total_ms: float = Field(..., description="Sum of measured model-stage timings (preprocess + inference + postprocess) in milliseconds")
    route_handler_ms: Optional[float] = Field(default=None, description="Route handler execution interval in milliseconds (payload read, format validation, PIL image decode, inference invocation, and detection formatting; stops before response serialization)")
    backend_request_ms: Optional[float] = Field(default=None, description="Alias for route_handler_ms for backward compatibility")


class PredictionResponse(BaseModel):
    success: bool
    image_width: int
    image_height: int
    total_detections: int
    detections: List[DetectionItem]
    class_counts: Dict[str, int]
    timings: TimingMetrics
    device: str
    device_name: str
    timestamp: str
