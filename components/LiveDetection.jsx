
import { useEffect, useRef, useState } from "react";
import axios from "axios";

export default function LiveDetection() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [detections, setDetections] = useState([]);

  useEffect(() => {
    navigator.mediaDevices.getUserMedia({ video: true }).then((stream) => {
      videoRef.current.srcObject = stream;
    });

    const interval = setInterval(sendFrame, 700); // FPS control
    return () => clearInterval(interval);
  }, []);

  const sendFrame = async () => {
    if (!videoRef.current) return;

    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;

    const ctx = canvas.getContext("2d");
    ctx.drawImage(videoRef.current, 0, 0);

    const blob = await new Promise((res) => canvas.toBlob(res, "image/jpeg"));

    const formData = new FormData();
    formData.append("file", blob, "frame.jpg");

    try {
      const res = await axios.post(
        "http://127.0.0.1:8000/detect/upload-image",
        formData,
      );

      setDetections(res.data.detections);
      drawBoxes(res.data.detections);
    } catch (e) {
      console.log(e);
    }
  };

  const drawBoxes = (detections) => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    const ctx = canvas.getContext("2d");

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    detections.forEach((d) => {
      const [x1, y1, x2, y2] = d.box;

      ctx.strokeStyle = d.class.includes("no") ? "red" : "lime";
      ctx.lineWidth = 3;
      ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);

      ctx.fillStyle = "lime";
      ctx.fillText(`${d.class} ${d.conf.toFixed(2)}`, x1, y1 - 5);
    });
  };

  return (
    <div style={{ position: "relative" }}>
      <video ref={videoRef} autoPlay style={{ width: "100%" }} />
      <canvas
        ref={canvasRef}
        style={{ position: "absolute", top: 0, left: 0 }}
      />

      {/* PPE DETAILS PANEL */}
      <div style={{ marginTop: 10 }}>
        <h3>PPE Status</h3>
        {detections.map((d, i) => (
          <div key={i}>
            {d.class} — {(d.conf * 100).toFixed(1)}%
          </div>
        ))}
      </div>
    </div>
  );
}
