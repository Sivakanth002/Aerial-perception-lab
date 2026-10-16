import os
import sys
import io
from PIL import Image

# Ensure backend directory is in path
backend_dir = os.path.dirname(os.path.abspath(__file__))
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from starlette.testclient import TestClient
from app.main import app

def run_tests():
    print("=" * 60)
    print(" Aerial Perception Lab - Backend Integration Tests")
    print("=" * 60)

    # Initialize TestClient with lifespan events
    with TestClient(app) as client:
        # 1. Test Health Endpoints (/health and /api/health)
        print("\n[TEST 1] Testing /health and /api/health endpoints...")
        health_resp = client.get("/health")
        print(f"Health Status Code (/health): {health_resp.status_code}")
        assert health_resp.status_code == 200, f"Expected 200, got {health_resp.status_code}"
        health_data = health_resp.json()

        api_health_resp = client.get("/api/health")
        print(f"Health Status Code (/api/health): {api_health_resp.status_code}")
        assert api_health_resp.status_code == 200, f"Expected 200 for /api/health, got {api_health_resp.status_code}"

        print("Health Response Summary:")
        print(f"  - Status: {health_data.get('status')}")
        print(f"  - Model Loaded: {health_data.get('model_loaded')}")
        print(f"  - Checkpoint: {health_data.get('checkpoint_path')}")
        print(f"  - Device: {health_data.get('device')} ({health_data.get('device_name')})")
        print(f"  - CUDA Available: {health_data.get('cuda_available')}")
        print(f"  - Classes count: {len(health_data.get('classes', {}))}")
        assert health_data.get("model_loaded") is True, "Model should be loaded"
        assert health_data.get("status") == "online", "Service status should be online"
        assert os.path.exists(health_data.get("checkpoint_path", "")), "Checkpoint file must exist on disk"
        print("[PASS] Both /health and /api/health endpoints verified.")

        # Test backend/main.py entrypoint export
        import main as root_backend_module
        assert hasattr(root_backend_module, "app"), "backend/main.py must export 'app' for Vercel/ASGI entrypoint"
        print("[PASS] backend/main.py entrypoint export verified.")

        # 2. Test Invalid File Upload (Error Handling)
        print("\n[TEST 2] Testing Error Handling on invalid file...")
        bad_resp = client.post(
            "/predict",
            files={"file": ("test.txt", b"not an image", "text/plain")},
        )
        print(f"Invalid file response code: {bad_resp.status_code} (detail: {bad_resp.json().get('detail')})")
        assert bad_resp.status_code == 400, "Should reject non-image file"

        bad_api_resp = client.post(
            "/api/predict",
            files={"file": ("test.txt", b"not an image", "text/plain")},
        )
        assert bad_api_resp.status_code == 400, "Should reject non-image file on /api/predict"
        print("[PASS] Error handling verified on both /predict and /api/predict.")

        # 3. Test Real Image Inference
        print("\n[TEST 3] Testing Real Image Inference via /predict...")
        # Check for available test images
        project_root = os.path.dirname(backend_dir)
        test_image_path = os.path.join(project_root, "stitch-export", "screen.png")
        if not os.path.exists(test_image_path):
            test_image_path = os.path.join(project_root, "final_rendered.png")

        print(f"Loading real test image from: {test_image_path}")
        with open(test_image_path, "rb") as f:
            image_bytes = f.read()

        print(f"Uploaded image size: {len(image_bytes) / 1024:.1f} KB")

        predict_resp = client.post(
            "/predict",
            files={"file": ("survey_frame.png", image_bytes, "image/png")},
            data={"conf": "0.15", "iou": "0.45", "imgsz": "640"},
        )

        print(f"Predict Status Code: {predict_resp.status_code}")
        assert predict_resp.status_code == 200, f"Expected 200, got {predict_resp.status_code}: {predict_resp.text}"
        pred_data = predict_resp.json()

        print("\nPrediction Results Summary:")
        print(f"  - Success: {pred_data.get('success')}")
        print(f"  - Dimensions: {pred_data.get('image_width')}x{pred_data.get('image_height')}")
        print(f"  - Total Real Detections: {pred_data.get('total_detections')}")
        print(f"  - Class Distribution: {pred_data.get('class_counts')}")
        print(f"  - Timings: {pred_data.get('timings')}")
        print(f"  - Genuine Hardware: {pred_data.get('device_name')} ({pred_data.get('device')})")

        # Inspect top detections
        detections = pred_data.get("detections", [])
        if detections:
            print(f"\nTop 5 Genuine Detections (out of {len(detections)}):")
            for d in detections[:5]:
                print(f"  * {d['target_id']}: {d['class_name']} ({d['confidence'] * 100:.1f}%) | bbox={d['bbox']} | norm={d['normalized_bbox']}")

        assert pred_data.get("success") is True, "Prediction must be marked success"
        assert "timings" in pred_data, "Response must include timing metrics"
        timings = pred_data["timings"]
        assert timings["inference_ms"] > 0, "Inference timing must be recorded"
        assert timings["preprocess_ms"] >= 0, "Preprocess timing must be recorded"
        assert timings["postprocess_ms"] >= 0, "Postprocess timing must be recorded"
        expected_stage_sum = round(timings["preprocess_ms"] + timings["inference_ms"] + timings["postprocess_ms"], 2)
        assert abs(timings["total_ms"] - expected_stage_sum) < 0.05, f"total_ms ({timings['total_ms']}) must equal sum of 3 stage timings ({expected_stage_sum})"
        assert timings.get("route_handler_ms") is not None and timings["route_handler_ms"] > 0, "route_handler_ms must be measured"
        # Confirm unused/nullable backend_lifecycle_ms has been removed from body to eliminate None mismatch
        assert "backend_lifecycle_ms" not in timings, "backend_lifecycle_ms must NOT be present in body timings (source of truth is HTTP header)"
        process_header = predict_resp.headers.get("x-backend-process-ms") or predict_resp.headers.get("x-backend-lifecycle-ms")
        assert process_header is not None and float(process_header) > 0, "X-Backend-Process-Ms / X-Backend-Lifecycle-Ms header must be present"
        print(f"[PASS] Stage-sum timing verified: {timings['total_ms']} ms = preprocess({timings['preprocess_ms']}) + inference({timings['inference_ms']}) + postprocess({timings['postprocess_ms']})")
        print(f"[PASS] Route handler execution interval verified: {timings['route_handler_ms']} ms")
        print(f"[PASS] Server application-processing duration header (pre-response) verified: {process_header} ms")
        print(f"[PASS] No unused/nullable backend_lifecycle_ms in body timings verified.")
        # Verify /api/predict also succeeds
        api_predict_resp = client.post(
            "/api/predict",
            files={"file": ("survey_frame.png", image_bytes, "image/png")},
            data={"conf": "0.15", "iou": "0.45", "imgsz": "640"},
        )
        assert api_predict_resp.status_code == 200, f"/api/predict failed with status {api_predict_resp.status_code}"
        print("[PASS] Both /predict and /api/predict real inference routes verified.")
        print("\n[PASS] Real image successfully passed through API with actual YOLO predictions!")
        print("=" * 60)

if __name__ == "__main__":
    run_tests()
