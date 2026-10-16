'use client';

import React, { useState, useEffect } from 'react';
import { Sidebar } from '../components/Sidebar';
import { Header } from '../components/Header';
import { SubHeader } from '../components/SubHeader';
import { ViewportCanvas } from '../components/ViewportCanvas';
import { BentoMetrics } from '../components/BentoMetrics';
import { DetectionLedger } from '../components/DetectionLedger';
import { ExperimentsView, saveExperimentRun } from '../components/ExperimentsView';
import { DatasetView } from '../components/DatasetView';
import { ModelsView } from '../components/ModelsView';
import { SettingsView, DEFAULT_USER_SETTINGS } from '../components/SettingsView';
import {
  MOCK_DETECTIONS,
  INITIAL_SENSOR_TELEMETRY,
  INITIAL_LATENCY_METRICS,
  INITIAL_CLASS_DISTRIBUTION,
  INITIAL_SCALE_PROFILE,
} from '../data/mockPerceptionData';
import {
  BoundingBox,
  BackendHealthResponse,
  BackendPredictionResponse,
  ClassDistribution,
  DatasetItem,
  DetectionCategory,
  ExperimentRun,
  PipelineLatency,
  ScaleProfile,
  SensorTelemetry,
  UserSettings,
} from '../types/perception';
import { checkBackendHealth, runYOLOInference } from '../services/api';

const SETTINGS_KEY = 'aerial_perception_settings_v1';

function getCategoryForClass(className: string): DetectionCategory {
  const c = className.toLowerCase();
  if (['car', 'van', 'truck', 'bus', 'motor', 'bicycle', 'tricycle', 'awning-tricycle'].includes(c)) {
    return 'vehicles';
  }
  if (['pedestrian', 'people'].includes(c)) {
    return 'pedestrians';
  }
  return 'vehicles';
}

function getColorForClass(className: string): string {
  const c = className.toLowerCase();
  if (c === 'car') return 'bg-primary';
  if (c === 'van' || c === 'truck' || c === 'bus') return 'bg-secondary';
  if (c === 'pedestrian' || c === 'people') return 'bg-tertiary-fixed-dim';
  if (c === 'motor' || c === 'bicycle') return 'bg-primary-container';
  return 'bg-secondary-container';
}

function getInitialSettings(): UserSettings {
  if (typeof window === 'undefined') return DEFAULT_USER_SETTINGS;
  try {
    const stored = localStorage.getItem(SETTINGS_KEY);
    return stored ? JSON.parse(stored) : DEFAULT_USER_SETTINGS;
  } catch {
    return DEFAULT_USER_SETTINGS;
  }
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<string>('workbench');
  const [userSettings, setUserSettings] = useState<UserSettings>(() => getInitialSettings());
  const [viewMode, setViewMode] = useState<'split' | 'annotated' | 'raw'>(() => getInitialSettings().defaultViewMode);
  const [confThreshold, setConfThreshold] = useState<number>(() => getInitialSettings().defaultConf);
  const [iouThreshold, setIouThreshold] = useState<number>(() => getInitialSettings().defaultIou);
  const [selectedBoxId, setSelectedBoxId] = useState<string | null>(null);
  const [isInferring, setIsInferring] = useState<boolean>(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [customImageSrc, setCustomImageSrc] = useState<string | null>(null);
  const [isRunImageMissing, setIsRunImageMissing] = useState<boolean>(false);
  const [inferenceNotice, setInferenceNotice] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Ingested Dataset Items State
  const [datasetItems, setDatasetItems] = useState<DatasetItem[]>([]);

  // Backend Health State
  const [backendHealth, setBackendHealth] = useState<BackendHealthResponse | null>(null);

  // Real Inference Output State
  const [isRealInference, setIsRealInference] = useState<boolean>(false);
  const [activeModelThreshold, setActiveModelThreshold] = useState<number | undefined>(undefined);
  const [realDetections, setRealDetections] = useState<BoundingBox[]>([]);
  const [realLatencyMetrics, setRealLatencyMetrics] = useState<PipelineLatency>(INITIAL_LATENCY_METRICS);
  const [realClassDistributions, setRealClassDistributions] = useState<ClassDistribution[]>(INITIAL_CLASS_DISTRIBUTION);
  const [realScaleProfile, setRealScaleProfile] = useState<ScaleProfile>(INITIAL_SCALE_PROFILE);
  const [telemetry, setTelemetry] = useState<SensorTelemetry>(INITIAL_SENSOR_TELEMETRY);

  // Poll backend health status on mount
  useEffect(() => {
    let isMounted = true;

    async function loadHealth() {
      try {
        const health = await checkBackendHealth();
        if (isMounted) {
          setBackendHealth(health);
        }
      } catch {
        if (isMounted) {
          setBackendHealth(null);
        }
      }
    }

    void loadHealth();
    const interval = setInterval(() => {
      void loadHealth();
    }, 10000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  // Handle local survey image upload (JPEG, PNG, WebP)
  const handleUploadImage = (file: File) => {
    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    const validExts = ['.jpg', '.jpeg', '.png', '.webp'];
    const fileName = file.name.toLowerCase();
    const isExtValid = validExts.some((ext) => fileName.endsWith(ext));

    if (!validTypes.includes(file.type) && !isExtValid) {
      setErrorMessage(
        `Invalid file format: ${file.name}. Only JPEG, PNG, and WebP survey images are supported.`
      );
      return;
    }

    setErrorMessage(null);
    setUploadedFile(file);
    const url = URL.createObjectURL(file);
    setCustomImageSrc(url);
    setIsRunImageMissing(false);

    // Update telemetry header for user inspection
    setTelemetry((prev) => ({
      ...prev,
      orthoFileName: file.name,
      resolution: 'Loaded for Perception Ingest',
      isRealInference: false,
    }));

    setInferenceNotice(
      `Survey image loaded: ${file.name} (${(file.size / 1024).toFixed(1)} KB). Click "Run YOLO11n" to execute live inference.`
    );
  };

  // Run genuine YOLO11n inference on the active image
  const handleRunInference = async () => {
    // Prevent running inference on a historical inspection where the raw image is offline
    if (isRunImageMissing) {
      setErrorMessage(
        `Cannot execute inference: Original survey image "${telemetry.orthoFileName}" is not resident in memory after refresh. Please upload the image file to run new inference.`
      );
      return;
    }

    setIsInferring(true);
    setErrorMessage(null);
    setInferenceNotice('Submitting image to FastAPI backend & executing YOLO11n on CUDA GPU...');

    try {
      let fileToSubmit = uploadedFile;

      // If no file has been uploaded yet, only fetch default sample if user is in initial demo state
      if (!fileToSubmit) {
        if (
          telemetry.orthoFileName &&
          telemetry.orthoFileName !== 'DJI_MAVIC3E_ORTHO_20241018_0944Z.RAW' &&
          telemetry.orthoFileName !== 'sample_aerial.png'
        ) {
          throw new Error(
            `Original survey image "${telemetry.orthoFileName}" is not resident in memory. Please upload the image file.`
          );
        }
        setInferenceNotice('Fetching default aerial survey frame for inference...');
        const response = await fetch('/sample_aerial.png');
        if (!response.ok) {
          throw new Error('Default survey sample not available. Please click "Survey Img" to upload a JPEG, PNG, or WebP.');
        }
        const blob = await response.blob();
        fileToSubmit = new File([blob], 'sample_aerial.png', { type: 'image/png' });
        setUploadedFile(fileToSubmit);
        setCustomImageSrc('/sample_aerial.png');
      }

      const inferenceImgSz = userSettings.defaultImgSz || 640;

      const result: BackendPredictionResponse = await runYOLOInference(
        fileToSubmit,
        confThreshold,
        iouThreshold,
        inferenceImgSz
      );

      // Convert backend detections to frontend BoundingBox objects
      const parsedBoxes: BoundingBox[] = result.detections.map((d) => {
        const [nx1, ny1, nx2, ny2] = d.normalized_bbox;
        const category = getCategoryForClass(d.class_name);
        const isInfra = category === 'infrastructure';
        const isPed = category === 'pedestrians';

        return {
          id: `#${d.target_id}`,
          label: d.class_name.toUpperCase(),
          predictedClass: d.class_name,
          category,
          confidence: d.confidence,
          topPct: ny1 * 100,
          leftPct: nx1 * 100,
          widthPct: Math.max(0.4, (nx2 - nx1) * 100),
          heightPct: Math.max(0.4, (ny2 - ny1) * 100),
          colorScheme: isInfra ? 'secondary' : isPed ? 'tertiary' : 'primary',
          status: d.confidence >= 0.5 ? 'Verified' : 'Review Reqd',
          pixelCoords: d.bbox,
        };
      });

      // Compute class distributions from backend response
      const distributions: ClassDistribution[] = Object.entries(result.class_counts).map(
        ([name, count]) => ({
          name: name.toUpperCase(),
          category: getCategoryForClass(name),
          count,
          percentage: Number(((count / (result.total_detections || 1)) * 100).toFixed(1)),
          color: getColorForClass(name),
        })
      );

      // Compute scale profile based on max box dimensions in pixels
      let smallCount = 0;
      let medCount = 0;
      let lrgCount = 0;
      result.detections.forEach((d) => {
        const [x1, y1, x2, y2] = d.bbox;
        const maxDim = Math.max(x2 - x1, y2 - y1);
        if (maxDim < 32) smallCount++;
        else if (maxDim <= 96) medCount++;
        else lrgCount++;
      });

      const scaleProfile: ScaleProfile = {
        smallCount,
        medCount,
        lrgCount,
      };

      const stageSum = result.timings.total_ms;
      const stageSumFps = stageSum > 0 ? Math.round(1000 / stageSum) : 0;
      const coreFps = result.timings.inference_ms > 0 ? Math.round(1000 / result.timings.inference_ms) : 0;
      const clientObservedMs = result.timings.client_observed_ms;
      const clientEndToEndFps = clientObservedMs && clientObservedMs > 0 ? Math.round(1000 / clientObservedMs) : undefined;

      const latency: PipelineLatency = {
        preprocessMs: result.timings.preprocess_ms,
        modelCoreMs: result.timings.inference_ms,
        iouNmsMs: result.timings.postprocess_ms,
        totalMs: result.timings.total_ms,
        stageSumFps,
        coreFps,
        routeHandlerMs: result.timings.route_handler_ms ?? result.timings.backend_request_ms,
        backendLifecycleMs: result.timings.backend_lifecycle_ms,
        backendRequestMs: result.timings.backend_request_ms,
        clientObservedMs,
        clientEndToEndFps,
        fps: stageSumFps,
      };

      setRealDetections(parsedBoxes);
      setRealClassDistributions(distributions);
      setRealScaleProfile(scaleProfile);
      setRealLatencyMetrics(latency);
      setIsRealInference(true);
      setActiveModelThreshold(confThreshold);

      setTelemetry({
        orthoFileName: fileToSubmit.name,
        resolution: `${result.image_width}×${result.image_height} Native RGB`,
        gsd: `YOLO11n-VisDrone (${result.device_name})`,
        missionId: 'YOLO11n-LIVE',
        altitudeAgl: 'Local Frame Ingest',
        pitch: 'N/A (Local Frame)',
        timestamp: result.timestamp,
        groundFootprint: 'Pixel Coordinate Space',
        isRealInference: true,
      });

      // Record experiment run into persistent history
      const experimentRun: ExperimentRun = {
        id: `EXP-YOLO11N-${Date.now().toString().slice(-6)}`,
        timestamp: result.timestamp,
        sourceFileName: fileToSubmit.name,
        imageDimensions: `${result.image_width}×${result.image_height}`,
        confThreshold,
        iouThreshold,
        imgsz: inferenceImgSz,
        totalDetections: result.total_detections,
        classCounts: result.class_counts,
        timings: {
          preprocess_ms: result.timings.preprocess_ms,
          inference_ms: result.timings.inference_ms,
          postprocess_ms: result.timings.postprocess_ms,
          total_ms: result.timings.total_ms,
          route_handler_ms: result.timings.route_handler_ms ?? result.timings.backend_request_ms,
          backend_lifecycle_ms: result.timings.backend_lifecycle_ms,
          backend_request_ms: result.timings.backend_request_ms,
          client_observed_ms: result.timings.client_observed_ms,
          stage_sum_fps: stageSumFps,
          core_fps: coreFps,
          end_to_end_fps: clientEndToEndFps,
          fps: stageSumFps,
        },
        device: result.device,
        deviceName: result.device_name,
        detections: parsedBoxes,
      };
      saveExperimentRun(experimentRun);

      const timingSummary = clientObservedMs
        ? `${result.timings.total_ms}ms stage sum, ${clientObservedMs}ms HTTP round-trip`
        : `${result.timings.total_ms}ms stage sum`;

      setInferenceNotice(
        `YOLO11n executed on ${result.device_name}: ${result.total_detections} genuine detections (${timingSummary}). Logged to Experiments.`
      );
      setTimeout(() => setInferenceNotice(null), 7000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setErrorMessage(`Inference failed: ${msg}`);
      setInferenceNotice(null);
    } finally {
      setIsInferring(false);
    }
  };

  // Restore a historical experiment run into the Workbench
  const handleLoadRunToWorkbench = (run: ExperimentRun) => {
    setRealDetections(run.detections);
    setConfThreshold(run.confThreshold);
    setIouThreshold(run.iouThreshold);

    // Verify whether the source image binary is available in the current browser session
    let resolvedImageSrc: string | null = null;
    let isAvailable = false;

    if (run.sourceFileName === 'sample_aerial.png' || run.sourceFileName === 'orthophoto_survey_042.jpg') {
      resolvedImageSrc = '/sample_aerial.png';
      isAvailable = true;
    } else if (uploadedFile && uploadedFile.name === run.sourceFileName && customImageSrc) {
      resolvedImageSrc = customImageSrc;
      isAvailable = true;
    } else {
      const matchDataset = datasetItems.find((d) => d.fileName === run.sourceFileName);
      if (matchDataset && matchDataset.objectUrl) {
        resolvedImageSrc = matchDataset.objectUrl;
        isAvailable = true;
      }
    }

    if (isAvailable && resolvedImageSrc) {
      setCustomImageSrc(resolvedImageSrc);
      setIsRunImageMissing(false);
    } else {
      setCustomImageSrc(null);
      setIsRunImageMissing(true);
    }

    // Reconstruct latency safely handling legacy/missing fields
    const totalMs = run.timings.total_ms || ((run.timings.preprocess_ms || 0) + (run.timings.inference_ms || 0) + (run.timings.postprocess_ms || 0));
    const stageSumFps = run.timings.stage_sum_fps ?? (totalMs > 0 ? Math.round(1000 / totalMs) : (run.timings.fps || 0));
    const coreFps = run.timings.core_fps ?? ((run.timings.inference_ms || 0) > 0 ? Math.round(1000 / run.timings.inference_ms) : 0);
    const clientObservedMs = run.timings.client_observed_ms;
    const clientEndToEndFps = run.timings.end_to_end_fps ?? (clientObservedMs && clientObservedMs > 0 ? Math.round(1000 / clientObservedMs) : undefined);

    const latency: PipelineLatency = {
      preprocessMs: run.timings.preprocess_ms || 0,
      modelCoreMs: run.timings.inference_ms || 0,
      iouNmsMs: run.timings.postprocess_ms || 0,
      totalMs,
      stageSumFps,
      coreFps,
      routeHandlerMs: run.timings.route_handler_ms ?? run.timings.backend_request_ms,
      backendLifecycleMs: run.timings.backend_lifecycle_ms,
      backendRequestMs: run.timings.backend_request_ms,
      clientObservedMs,
      clientEndToEndFps,
      fps: stageSumFps,
    };
    setRealLatencyMetrics(latency);

    // Reconstruct class distribution
    const distributions: ClassDistribution[] = Object.entries(run.classCounts).map(
      ([name, count]) => {
        const countNum = Number(count);
        return {
          name: name.toUpperCase(),
          category: getCategoryForClass(name),
          count: countNum,
          percentage: Number(((countNum / (run.totalDetections || 1)) * 100).toFixed(1)),
          color: getColorForClass(name),
        };
      }
    );
    setRealClassDistributions(distributions);

    setIsRealInference(true);
    setActiveModelThreshold(run.confThreshold);

    setTelemetry((prev) => ({
      ...prev,
      orthoFileName: run.sourceFileName,
      resolution: `${run.imageDimensions} (Historical Benchmark)`,
      gsd: `YOLO11n-VisDrone (${run.deviceName})`,
      missionId: run.id,
      timestamp: run.timestamp,
      isRealInference: true,
    }));

    setActiveTab('workbench');
    setInferenceNotice(
      isAvailable
        ? `Historical experiment ${run.id} (${run.totalDetections} detections on ${run.deviceName}) loaded with image into Workbench.`
        : `Historical experiment ${run.id} telemetry loaded. Note: Source image binary was cleared on page reload.`
    );
    setTimeout(() => setInferenceNotice(null), 6000);
  };

  const handleClearMissingImage = () => {
    setIsRunImageMissing(false);
    setIsRealInference(false);
    setCustomImageSrc(null);
    setRealDetections([]);
    setTelemetry(INITIAL_SENSOR_TELEMETRY);
  };

  // Dataset Import Handlers
  const handleImportDatasetFiles = (files: File[]) => {
    const newItems: DatasetItem[] = files.map((file) => {
      const objectUrl = URL.createObjectURL(file);
      const item: DatasetItem = {
        id: `img-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type || 'image',
        importedAt: new Date().toISOString(),
        file,
        objectUrl,
      };

      // Read dimensions asynchronously
      const img = new Image();
      img.onload = () => {
        setDatasetItems((prev) =>
          prev.map((it) =>
            it.id === item.id ? { ...it, width: img.naturalWidth, height: img.naturalHeight } : it
          )
        );
      };
      img.src = objectUrl;

      return item;
    });

    setDatasetItems((prev) => [...newItems, ...prev]);
    setInferenceNotice(`Imported ${files.length} survey image(s) into dataset session.`);
    setTimeout(() => setInferenceNotice(null), 5000);
  };

  const handleRemoveDatasetItem = (id: string) => {
    setDatasetItems((prev) => {
      const target = prev.find((it) => it.id === id);
      if (target?.objectUrl) {
        URL.revokeObjectURL(target.objectUrl);
      }
      return prev.filter((it) => it.id !== id);
    });
  };

  const handleLoadDatasetImageToWorkbench = (file: File) => {
    handleUploadImage(file);
    setActiveTab('workbench');
  };

  // Settings Save Handler
  const handleSaveSettings = (newSettings: UserSettings) => {
    setUserSettings(newSettings);
    setConfThreshold(newSettings.defaultConf);
    setIouThreshold(newSettings.defaultIou);
    setViewMode(newSettings.defaultViewMode);
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(newSettings));
    } catch (e) {
      console.error('Failed to persist settings:', e);
    }
  };

  // Determine active detections: if live inference occurred, filter from real detections; otherwise mock data
  const baseDetections = isRealInference ? realDetections : MOCK_DETECTIONS;
  const filteredDetections = baseDetections.filter((d) => d.confidence >= confThreshold);

  // Files currently resident in browser session memory
  const sessionAvailableFileNames = [
    'sample_aerial.png',
    'orthophoto_survey_042.jpg',
    ...(uploadedFile ? [uploadedFile.name] : []),
    ...datasetItems.map((d) => d.fileName),
  ];

  return (
    <div className="flex bg-surface-dim min-h-screen text-on-surface">
      {/* Left Navigation Sidebar */}
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} backendHealth={backendHealth} />

      {/* Main Content Area offset by fixed sidebar width (240px) */}
      <div className="pl-[240px] flex flex-col flex-1 min-h-screen w-full">
        {/* Top Operational Header with genuine hardware & backend health */}
        <Header
          backendHealth={backendHealth}
          isRealInference={isRealInference}
          realLatencyMs={isRealInference ? realLatencyMetrics.totalMs : null}
        />

        {/* Main Workstation Body below fixed header (h-14) */}
        <main className="relative pt-14 w-full flex-1 bg-surface-dim">
          {/* Operational Success / Diagnostic Notice */}
          {inferenceNotice && (
            <div className="bg-primary/10 border-b border-primary/30 px-space-md py-1.5 flex items-center justify-between text-primary font-label-sm text-label-sm font-mono animate-fadeIn">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px]">check_circle</span>
                <span>{inferenceNotice}</span>
              </div>
              <button
                type="button"
                onClick={() => setInferenceNotice(null)}
                className="text-on-surface-variant hover:text-on-surface text-[14px]"
              >
                ✕
              </button>
            </div>
          )}

          {/* Operational Error Alert Banner */}
          {errorMessage && (
            <div className="bg-rose-500/10 border-b border-rose-500/30 px-space-md py-2 flex items-center justify-between text-rose-300 font-label-sm text-label-sm font-mono animate-fadeIn">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] text-rose-400">warning</span>
                <span>{errorMessage}</span>
              </div>
              <button
                type="button"
                onClick={() => setErrorMessage(null)}
                className="text-on-surface-variant hover:text-on-surface text-[14px]"
              >
                ✕
              </button>
            </div>
          )}

          {/* View Routing Based on Active Tab */}
          {activeTab === 'workbench' && (
            <div className="flex flex-col w-full">
              {/* Sub-Header / Operational Controls Bar */}
              <SubHeader
                telemetry={telemetry}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
                isInferring={isInferring}
                onRunInference={handleRunInference}
                filteredDetections={filteredDetections}
                onUploadImage={handleUploadImage}
                isImageMissing={isRunImageMissing}
              />

              {/* Main Workstation Layout: HUD Viewport + Bento Metric Wings */}
              <div className="p-space-sm grid grid-cols-12 gap-space-sm select-none">
                {/* Dominant Left Wing: Orthophoto Canvas & Inspection Overlays (8 cols) */}
                <div className="col-span-12 xl:col-span-8 flex flex-col gap-space-sm">
                  <ViewportCanvas
                    telemetry={telemetry}
                    viewMode={viewMode}
                    confThreshold={confThreshold}
                    selectedBoxId={selectedBoxId}
                    onSelectBox={setSelectedBoxId}
                    customImageSrc={customImageSrc}
                    boxes={filteredDetections}
                    isRealInference={isRealInference}
                    isImageMissing={isRunImageMissing}
                    onClearMissingImage={handleClearMissingImage}
                  />
                </div>

                {/* Right Wing: Bento Telemetry, Latency Breakdown & Model Parameters (4 cols) */}
                <div className="col-span-12 xl:col-span-4 flex flex-col gap-space-sm">
                  <BentoMetrics
                    totalDetectionsCount={filteredDetections.length}
                    latencyMetrics={isRealInference ? realLatencyMetrics : INITIAL_LATENCY_METRICS}
                    classDistributions={isRealInference ? realClassDistributions : INITIAL_CLASS_DISTRIBUTION}
                    scaleProfile={isRealInference ? realScaleProfile : INITIAL_SCALE_PROFILE}
                    confThreshold={confThreshold}
                    onConfChange={setConfThreshold}
                    iouThreshold={iouThreshold}
                    onIouChange={setIouThreshold}
                    isRealInference={isRealInference}
                    activeModelThreshold={activeModelThreshold}
                    onRerunInference={handleRunInference}
                    isImageMissing={isRunImageMissing}
                  />
                </div>
              </div>

              {/* Bottom Bento: High-Density Detection Telemetry Ledger */}
              <DetectionLedger
                detections={filteredDetections}
                selectedBoxId={selectedBoxId}
                onSelectBox={setSelectedBoxId}
                isRealInference={isRealInference}
              />
            </div>
          )}

          {activeTab === 'experiments' && (
            <ExperimentsView
              onLoadRunToWorkbench={handleLoadRunToWorkbench}
              onNavigateToWorkbench={() => setActiveTab('workbench')}
              sessionAvailableFileNames={sessionAvailableFileNames}
            />
          )}

          {activeTab === 'dataset' && (
            <DatasetView
              datasetItems={datasetItems}
              onImportFiles={handleImportDatasetFiles}
              onRemoveItem={handleRemoveDatasetItem}
              onLoadImageToWorkbench={handleLoadDatasetImageToWorkbench}
              onNavigateToWorkbench={() => setActiveTab('workbench')}
            />
          )}

          {activeTab === 'models' && (
            <ModelsView
              backendHealth={backendHealth}
              onRefreshHealth={async () => {
                try {
                  const health = await checkBackendHealth();
                  setBackendHealth(health);
                } catch {
                  setBackendHealth(null);
                }
              }}
              onNavigateToWorkbench={() => setActiveTab('workbench')}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              settings={userSettings}
              onSaveSettings={handleSaveSettings}
              onNavigateToWorkbench={() => setActiveTab('workbench')}
            />
          )}
        </main>
      </div>
    </div>
  );
}
