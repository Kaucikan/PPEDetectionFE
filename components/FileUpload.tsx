import React, { useState } from "react";
import API from "../services/api";
import { DetectionResult } from "../types";
const BACKEND = "http://localhost:8000";

const FileUpload: React.FC = () => {
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DetectionResult | null>(null);

  // -----------------------------
  // Handle file select
  // -----------------------------
const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  if (!e.target.files?.[0]) return;

  const selected = e.target.files[0];
  setFile(selected);
  setPreview(URL.createObjectURL(selected));

  setResult(null);
  setResultImage(null); // ⭐ important fix
};

  // -----------------------------
  // Send image to FastAPI
  // -----------------------------
const analyzeFile = async () => {
  if (!file) return;

  setLoading(true);

  try {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch(`${API}/detect/upload-image`, {
      method: "POST",
      body: formData,
    });

    const json = await res.json(); // ⭐ parse first

    if (!json.success) throw new Error(json.error);

    const backend = json.data;

    // ⭐ THIS WAS THE PROBLEM
    setResultImage(`${BACKEND}/${backend.file_path}`);

    setResult({
      isSafe: backend.violation_count === 0,
      violations: backend.violations || [],
      confidence: backend.total_objects > 0 ? 0.9 : 0.5,
    });
  } catch (err) {
    console.error(err);
    alert("Detection failed. Check backend.");
  } finally {
    setLoading(false);
  }
};
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="bg-white p-10 rounded-3xl shadow-sm border text-center">
        <h2 className="text-3xl font-bold mb-2">Manual PPE Check</h2>
        <p className="text-slate-500 mb-8">Upload an image for PPE detection</p>

        {/* Upload Box */}
        <input
          type="file"
          accept="image/*,video/*"
          hidden
          id="upload"
          onChange={handleFileChange}
        />

        <label
          htmlFor="upload"
          className="cursor-pointer block border-2 border-dashed rounded-2xl p-10 hover:border-orange-400"
        >
          {resultImage ? (
            <img src={resultImage} className="max-h-96 mx-auto rounded-xl" />
          ) : preview ? (
            <img src={preview} className="max-h-96 mx-auto rounded-xl" />
          ) : (
            <p className="text-slate-500">Click to upload image</p>
          )}
        </label>

        {file && (
          <button
            onClick={analyzeFile}
            disabled={loading}
            className="mt-6 px-10 py-3 bg-orange-500 text-white rounded-xl"
          >
            {loading ? "Analyzing..." : "Run Detection"}
          </button>
        )}
      </div>

      {/* Result */}
      {result && (
        <div
          className={`p-6 rounded-2xl border ${result.isSafe ? "bg-green-50" : "bg-red-50"}`}
        >
          <h3 className="text-xl font-bold mb-3">
            {result.isSafe ? "✅ Site Safe" : "🚨 Violation Detected"}
          </h3>

          {result.violations.length === 0 ? (
            <p>No PPE violations detected.</p>
          ) : (
            result.violations.map((v, i) => (
              <div key={i} className="mb-2">
                <b>{v.type}</b> — {v.description}
              </div>
            ))
          )}

          <p className="mt-4 text-sm">
            Confidence: {(result.confidence * 100).toFixed(0)}%
          </p>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
