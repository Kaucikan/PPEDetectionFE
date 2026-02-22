import React, { useRef, useState, useEffect, useCallback } from "react";
import API from "../services/api";
import { DetectionResult, Violation } from "../types";

interface CameraStreamProps {
  onViolation: (v: Violation) => void;
}

const CameraStream: React.FC<CameraStreamProps> = ({ onViolation }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [isStreaming, setIsStreaming] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [lastResult, setLastResult] = useState<DetectionResult | null>(null);
  const [showStream, setShowStream] = useState(false);


  // ------------------ Capture frame + send to backend ------------------
  const drawBoxes = (detections: any[]) => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    detections.forEach((d) => {
      const [x1, y1, x2, y2] = d.box;

      ctx.strokeStyle = d.class.includes("no") ? "red" : "lime";
      ctx.lineWidth = 3;
      ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);

      ctx.fillStyle = "lime";
      ctx.fillText(`${d.class} ${(d.conf * 100).toFixed(1)}%`, x1, y1 - 5);
    });
  };

  const captureAndAnalyze = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current || analyzing) return;

    setAnalyzing(true);

    const canvas = canvasRef.current;
    const video = videoRef.current;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    ctx?.drawImage(video, 0, 0);

    canvas.toBlob(async (blob) => {
      if (!blob) return;

      try {
        const formData = new FormData();
        formData.append("file", blob, "frame.jpg");

        const res = await fetch(`${API}/detect/upload-image`, {
          method: "POST",
          body: formData,
        });

        const json = await res.json();
        const backend = json.data;

        // ⭐ draw bounding boxes from backend
        if (backend.detections) {
          drawBoxes(backend.detections);
        }

        const uiResult: DetectionResult = {
          isSafe: backend.violation_count === 0,
          violations: backend.violations || [],
          confidence: backend.total_objects ? 0.9 : 0.5,
        };

        setLastResult(uiResult);

        if (!uiResult.isSafe) {
          uiResult.violations.forEach((v: Violation) =>
            onViolation({
              id: Math.random().toString(36),
              timestamp: new Date().toLocaleTimeString(),
              type: v.type,
              severity: v.severity,
              description: v.description,
              status: "Pending",
            }),
          );
        }
      } catch (err) {
        console.error(err);
      }

      setAnalyzing(false);
    }, "image/jpeg");
  }, [analyzing, onViolation]);

  // ------------------ Run every 3 sec ------------------
  useEffect(() => {
    if (!isStreaming) return;
    const interval = setInterval(captureAndAnalyze, 3000);
    return () => clearInterval(interval);
  }, [isStreaming, captureAndAnalyze]);

  // ------------------ UI ------------------
  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow border">
        <div className="flex justify-between mb-4">
          <h2 className="font-bold">Live Field Monitor</h2>

          {!showStream ? (
            <button
              onClick={() => setShowStream(true)}
              className="bg-green-500 text-white px-3 py-1 rounded"
            >
              Start
            </button>
          ) : (
            <button
              onClick={async () => {
                await fetch(`${API}/stop-stream`);
                setShowStream(false);
              }}
              className="bg-red-500 text-white px-3 py-1 rounded"
            >
              Stop
            </button>
          )}
        </div>

        <div className="relative bg-black rounded-xl overflow-hidden">
          {showStream ? (
            <img
              src={`${API}/video`}
              style={{ width: "700px", height: "420px", objectFit: "cover" }}
            />
          ) : (
            <div className="text-white p-10 text-center">Camera stopped</div>
          )}
        </div>
      </div>

      {lastResult && (
        <div
          className={`p-4 rounded ${lastResult.isSafe ? "bg-green-100" : "bg-red-100"}`}
        >
          {lastResult.isSafe ? "✅ Safe" : "🚨 Violation"}
        </div>
      )}
      {lastResult && lastResult.violations?.length > 0 && (
        <div className="bg-white p-4 rounded shadow">
          <h3 className="font-bold mb-2">Detected Issues</h3>

          {lastResult.violations.map((v, i) => (
            <div key={i}>🚨 {v.type}</div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CameraStream;
