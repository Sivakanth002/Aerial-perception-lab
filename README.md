[README.md](https://github.com/user-attachments/files/33592052/README.md)
# Aerial Perception Lab

**A local-first workbench for analysing drone imagery with a custom YOLO11n object detector.**

Aerial Perception Lab combines a research-oriented web interface with a FastAPI inference service. It lets you upload aerial images, run a VisDrone-trained YOLO11n checkpoint, inspect detections, and review the performance measurements returned by the model service.

> **Project status:** The local application and Vercel-style local routing have been tested. A public cloud deployment has not yet been verified. Values marked as demo or illustrative in the interface must not be treated as real measurements.

## Interface

![Aerial Perception Lab interface reference](stitch-export/screen.png)

*The image above is the Stitch-exported design reference included in this repository. Runtime detections and performance values should be taken from actual inference results, not the design mock-up.*

## Highlights

- **Real image inference** — run a locally packaged YOLO11n checkpoint through FastAPI.
- **Aerial-image workbench** — upload JPEG, PNG, and WebP images and switch between raw, annotated, and comparison views.
- **Detection overlays** — inspect bounding boxes, class labels, confidence scores, and pixel coordinates.
- **Interactive viewport** — zoom, pan, and inspect detections while keeping boxes aligned with the image.
- **Threshold controls** — configure confidence and IoU/NMS thresholds and choose the inference image size for a run.
- **Detection ledger and exports** — filter detections and export supported annotation formats, including CSV and COCO-style JSON. GeoJSON requires valid geographic referencing; ordinary pixel coordinates are not GPS coordinates.
- **Experiment history** — retain run metadata, detections, and timing information in browser storage for comparison.
- **Dataset workspace** — import selected local images, inspect dimensions and file sizes, and explicitly load an image into the workbench.
- **Model diagnostics** — inspect backend readiness, the loaded checkpoint, supported classes, and the actual execution device.
- **Settings** — save local preferences for thresholds, inference resolution, and viewport behaviour.

## Architecture

```mermaid
flowchart LR
    A[Browser / Next.js UI] -->|Upload image + thresholds| B[FastAPI]
    B --> C[YOLO11n model service]
    C --> D[backend/weights/best.pt]
    C --> E[CPU or CUDA device]
    C --> F[Detections + timing metrics]
    F --> B
    B --> A
    A --> G[Overlay, ledger, metrics, experiment history]
```

### Technology stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS v4 |
| API | FastAPI, Uvicorn, Pydantic |
| Detection | Ultralytics YOLO11n |
| ML runtime | PyTorch, TorchVision, Pillow |
| Local persistence | Browser `localStorage` for preferences and experiment metadata |
| Deployment configuration | Vercel Services configuration in `vercel.json` |

## Repository layout

```text
aerial-perception-lab/
├── vercel.json
├── backend/
│   ├── main.py                 # ASGI entry point
│   ├── requirements.txt
│   ├── run_server.py
│   ├── test_backend.py
│   ├── app/
│   │   ├── main.py             # FastAPI routes
│   │   ├── model_service.py    # Loads checkpoint and runs inference
│   │   └── schemas.py          # API response schemas
│   └── weights/
│       └── best.pt             # Trained YOLO11n checkpoint
├── frontend/
│   ├── src/app/                # Next.js app and global styles
│   ├── src/components/         # Workbench, metrics, ledger, and views
│   ├── src/data/               # UI seed/reference data and export helpers
│   ├── src/services/api.ts     # Frontend API client
│   └── package.json
└── stitch-export/
    ├── DESIGN.md
    ├── code.html
    └── screen.png              # Stitch design reference
```

## Getting started locally

### Prerequisites

- Node.js and npm
- Python and `pip`
- The checkpoint at `backend/weights/best.pt` (included in this repository)
- A CUDA-capable NVIDIA GPU and compatible PyTorch/CUDA setup for local GPU inference; CPU inference is also supported

Versions and available acceleration depend on the environment. The application queries the backend for runtime device details rather than assuming a GPU is available.

### 1. Start the FastAPI backend

From the repository root, create and activate a Python environment, then install the backend dependencies:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r backend\requirements.txt
python backend\run_server.py
```

The API runs locally at `http://127.0.0.1:8000` by default. Check its health response at:

- `http://127.0.0.1:8000/health`
- `http://127.0.0.1:8000/docs` — interactive API documentation

**GPU note:** For CUDA acceleration, install a PyTorch/TorchVision build compatible with your NVIDIA driver and CUDA setup using the official [PyTorch installation selector](https://pytorch.org/get-started/locally/). Then install the remaining dependencies from `backend/requirements.txt`. Do not assume that a CPU-only environment will use your local GPU.

### 2. Configure and start the frontend

In `frontend/.env.local`, set the local API URL:

```dotenv
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

Then, in a second terminal:

```powershell
Set-Location frontend
npm install
npm run dev
```

Open `http://localhost:3000`.

Keep both servers running while using local inference. The frontend's local API setting is ignored by Git; do not commit `.env.local` files or secrets.

### 3. Run checks

Frontend lint and production build:

```powershell
Set-Location frontend
npm run lint
npm run build
```

Backend integration tests, from the repository root and with the backend environment activated:

```powershell
python backend\test_backend.py
```

The integration tests exercise health reporting, invalid-file handling, timing fields, and real inference through the API. A successful build alone does not verify the complete browser workflow.

## API overview

The API exposes matching root and `/api` route variants so that local development and the configured Vercel rewrite can use the same backend:

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/health` or `/api/health` | Reports API/model readiness, execution device, runtime details, and supported classes |
| `POST` | `/predict` or `/api/predict` | Runs inference on an uploaded image |
| `GET` | `/docs` | FastAPI interactive documentation |

`POST /predict` accepts multipart form data:

- `file` — JPEG, PNG, or WebP image
- `conf` — confidence threshold
- `iou` — IoU threshold used by non-maximum suppression (NMS)
- `imgsz` — inference image size

The response includes image dimensions, detections with class IDs/names, confidence scores, pixel and normalized bounding boxes, class counts, and separately defined timing measurements. Timing fields have different scopes; do not treat model-stage time, server processing duration, and browser-observed round-trip time as interchangeable.

## Model and research notes

The packaged checkpoint is a YOLO11n detector fine-tuned for the 10 VisDrone classes:

`pedestrian`, `people`, `bicycle`, `car`, `van`, `truck`, `tricycle`, `awning-tricycle`, `bus`, `motor`.

A documented preliminary evaluation of the local checkpoint reported the following when the model was trained for 20 epochs at an image size of 640 and evaluated on the VisDrone validation split at an inference size of 960:

| Metric | Reported result |
|---|---:|
| Precision | 0.410 |
| Recall | 0.354 |
| mAP@0.5 | 0.315 |
| mAP@0.5:0.95 | 0.181 |

These are results from one specific configuration, not a state-of-the-art claim. Comparisons with other papers are only meaningful when datasets, splits, model sizes, image sizes, training schedules, and evaluation protocols are comparable. The application is a tool for inspecting detections; visualising boxes does not itself demonstrate a research improvement.

## Deployment notes

The repository contains a root `vercel.json` intended for a Vercel Services deployment with separate frontend and backend services. Local Vercel CLI testing confirmed that both services could be detected and that `/api/health` and `/api/predict` routed successfully in the local Services development environment.

**A public cloud deployment is not yet verified.** Before publishing, confirm the Vercel project is configured for Services and test the actual cloud build and runtime.

Important differences between local and cloud operation:

- **Local machine:** the backend can use a compatible CUDA-enabled PyTorch runtime and your NVIDIA GPU.
- **Vercel serverless backend:** the deployment should be expected to use CPU unless GPU compute is explicitly provided by another hosting service. The API reports its real runtime device.
- **Image upload size:** Vercel Functions have a 4.5 MB request-body limit. Larger images may need resizing/cropping or local inference.
- **Cold starts and bundle size:** PyTorch/Ultralytics imports and checkpoint loading can make serverless startup slower and increase the function bundle size. Verify limits and settings against the current Vercel plan before relying on cloud inference.
- **Experiment history:** run metadata and detection records are stored in browser `localStorage`. Original image binaries are not persisted there, so an image may be unavailable for re-inference after a page refresh even though its historical metrics remain inspectable.

## Data integrity principles

- Hardware and runtime values should come from the backend health response.
- Demo/mock data must be clearly identified and never presented as real inference output.
- Detection bounding boxes are image pixel coordinates unless valid geographic calibration is provided.
- Confidence threshold changes filter or alter the output selection; they do not retrain the model.
- Model-stage timings, backend processing measurements, and client round-trip time must remain separately labelled.

## License and third-party components

This repository integrates open-source software, including Next.js, FastAPI, PyTorch, and Ultralytics. Review the applicable licenses for those dependencies before redistributing the application or using it commercially. In particular, review the [Ultralytics licensing terms](https://www.ultralytics.com/license) for your intended use. Add a repository-level `LICENSE` only after deciding which license you intend to grant for your own code.

## Acknowledgements

Built as a hands-on computer-vision and engineering project around UAV imagery, small-object detection, and the VisDrone benchmark.
