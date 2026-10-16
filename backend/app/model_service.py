import io
import os
import time
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from PIL import Image
import torch
from ultralytics import YOLO

# Resolution order for YOLO11n weights:
# 1. Environment variable YOLO_CHECKPOINT_PATH
# 2. Packaged checkpoint within repository (backend/weights/best.pt)
# 3. Local training run directory on workstation
REPO_WEIGHTS_PATH = os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "weights", "best.pt"
)
WORKSTATION_CHECKPOINT_PATH = r"C:\Users\sivak\runs\detect\runs\visdrone\yolo11n_baseline\weights\best.pt"


def resolve_default_checkpoint() -> str:
    env_path = os.environ.get("YOLO_CHECKPOINT_PATH")
    if env_path and os.path.exists(env_path):
        return env_path
    if os.path.exists(REPO_WEIGHTS_PATH):
        return REPO_WEIGHTS_PATH
    if os.path.exists(WORKSTATION_CHECKPOINT_PATH):
        return WORKSTATION_CHECKPOINT_PATH
    return env_path or REPO_WEIGHTS_PATH


class YOLOModelService:
    def __init__(self, checkpoint_path: Optional[str] = None):
        self.checkpoint_path = checkpoint_path or resolve_default_checkpoint()
        self.model: Optional[YOLO] = None
        self.device = "cuda:0" if torch.cuda.is_available() else "cpu"
        self.device_name = torch.cuda.get_device_name(0) if torch.cuda.is_available() else "CPU Execution Provider"
        self.cuda_available = torch.cuda.is_available()
        self.cuda_version: Optional[str] = torch.version.cuda if torch.cuda.is_available() else None
        self.cudnn_version: Optional[int] = (
            torch.backends.cudnn.version()
            if torch.cuda.is_available() and torch.backends.cudnn.is_available()
            else None
        )
        self.pytorch_version: str = torch.__version__
        self.default_imgsz: int = 640
        self.precision: Optional[str] = None
        self.classes: Dict[int, str] = {}
        self.is_loaded = False
        self.load_error: Optional[str] = None

    def load_model(self) -> None:
        """Loads the YOLO model checkpoint once into memory."""
        self.is_loaded = False
        self.load_error = None
        if not os.path.exists(self.checkpoint_path):
            err_msg = f"Model checkpoint not found at: {self.checkpoint_path}"
            self.load_error = err_msg
            raise FileNotFoundError(err_msg)

        try:
            print(f"[ModelService] Loading checkpoint from {self.checkpoint_path} onto {self.device} ({self.device_name})...")
            self.model = YOLO(self.checkpoint_path)

            # Inspect parameter precision directly from checkpoint
            try:
                if hasattr(self.model, "model") and hasattr(self.model.model, "parameters"):
                    first_param = next(self.model.model.parameters(), None)
                    if first_param is not None:
                        # e.g. "FLOAT32"
                        self.precision = str(first_param.dtype).replace("torch.", "").upper()
            except Exception as e:
                print(f"[ModelService] Parameter precision notice: {e}")
                self.precision = None
            
            # Cache class mapping
            if hasattr(self.model, "names") and isinstance(self.model.names, dict):
                self.classes = {int(k): str(v) for k, v in self.model.names.items()}
            elif hasattr(self.model, "names") and isinstance(self.model.names, (list, tuple)):
                self.classes = {i: str(name) for i, name in enumerate(self.model.names)}
            else:
                self.classes = {}

            # Warm-up inference on a blank 640x640 frame to initialize compute kernels
            try:
                hardware_tag = "CUDA" if self.cuda_available else "CPU"
                print(f"[ModelService] Executing {hardware_tag} warmup cycle...")
                dummy_frame = Image.new("RGB", (self.default_imgsz, self.default_imgsz), (128, 128, 128))
                _ = self.model.predict(source=dummy_frame, device=self.device, verbose=False, imgsz=self.default_imgsz)
                print(f"[ModelService] {hardware_tag} warmup cycle complete.")
            except Exception as e:
                print(f"[ModelService] Warmup notice (non-fatal): {e}")

            self.is_loaded = True
        except Exception as exc:
            self.load_error = str(exc)
            self.is_loaded = False
            self.model = None
            raise

    def predict(
        self,
        image_bytes: bytes,
        conf_threshold: float = 0.25,
        iou_threshold: float = 0.45,
        imgsz: int = 640,
    ) -> Dict[str, Any]:
        """
        Validates, decodes, and runs genuine YOLO11n inference on an image.
        Returns detections, genuine timings, and class distribution.
        """
        if not self.is_loaded or self.model is None:
            raise RuntimeError("YOLO model is not initialized or loaded.")

        # Decode image
        try:
            image = Image.open(io.BytesIO(image_bytes))
            image = image.convert("RGB")
        except Exception as exc:
            raise ValueError(f"Failed to decode image payload: {str(exc)}")

        width, height = image.size
        wall_start = time.perf_counter()

        # Run inference using genuine model parameters
        results = self.model.predict(
            source=image,
            conf=conf_threshold,
            iou=iou_threshold,
            imgsz=imgsz,
            device=self.device,
            verbose=False,
        )
        wall_end = time.perf_counter()

        result = results[0]
        boxes = result.boxes

        # Extract timing metrics directly from Ultralytics result.speed
        preprocess_ms = round(float(result.speed.get("preprocess", 0.0)), 2)
        inference_ms = round(float(result.speed.get("inference", 0.0)), 2)
        postprocess_ms = round(float(result.speed.get("postprocess", 0.0)), 2)
        # Sum of measured model-stage timings (Ultralytics preprocess + model core inference + NMS postprocess)
        total_ms = round(preprocess_ms + inference_ms + postprocess_ms, 2)

        detections: List[Dict[str, Any]] = []
        class_counts: Dict[str, int] = {}

        if boxes is not None and len(boxes) > 0:
            for idx, box in enumerate(boxes):
                coords = box.xyxy[0].tolist()  # [x1, y1, x2, y2]
                x1, y1, x2, y2 = [round(float(c), 1) for c in coords]
                conf = round(float(box.conf[0].item()), 4)
                cls_id = int(box.cls[0].item())
                cls_name = self.classes.get(cls_id, f"class_{cls_id}")

                # Normalized coordinates [0..1]
                nx1 = max(0.0, min(1.0, round(x1 / width, 4)))
                ny1 = max(0.0, min(1.0, round(y1 / height, 4)))
                nx2 = max(0.0, min(1.0, round(x2 / width, 4)))
                ny2 = max(0.0, min(1.0, round(y2 / height, 4)))

                area = round((x2 - x1) * (y2 - y1), 1)

                target_id = f"DET-{idx + 1:03d}"

                detections.append({
                    "target_id": target_id,
                    "class_id": cls_id,
                    "class_name": cls_name,
                    "confidence": conf,
                    "bbox": [x1, y1, x2, y2],
                    "normalized_bbox": [nx1, ny1, nx2, ny2],
                    "area_pixels": area,
                })

                class_counts[cls_name] = class_counts.get(cls_name, 0) + 1

        # Sort detections descending by confidence
        detections.sort(key=lambda d: d["confidence"], reverse=True)

        return {
            "success": True,
            "image_width": width,
            "image_height": height,
            "total_detections": len(detections),
            "detections": detections,
            "class_counts": class_counts,
            "timings": {
                "preprocess_ms": preprocess_ms,
                "inference_ms": inference_ms,
                "postprocess_ms": postprocess_ms,
                "total_ms": total_ms,
            },
            "device": self.device,
            "device_name": self.device_name,
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }


# Global singleton instance
model_service = YOLOModelService()
