import * as faceapi from "face-api.js";

export const loadModels = async () => {
  const MODEL_URL = "/models"; // public/models folder

  await Promise.all([
    faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
    faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
  ]);
};

export const analyzeEmotion = async (video) => {
  if (!video) return null;

  const detection = await faceapi
    .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
    .withFaceExpressions();

  if (!detection) return null;

  return detection.expressions;
};
