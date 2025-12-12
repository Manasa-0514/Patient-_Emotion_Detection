// utils/live-detection.js

let videoEl = null;
let stream = null;
let cameraActive = false;

/**
 * Start the camera and stream to the given video element.
 */
export async function startCamera(videoElementId) {
    videoEl = document.getElementById(videoElementId);

    if (cameraActive) {
        console.log("Camera already running.");
        return true;
    }

    try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
        videoEl.srcObject = stream;
        await videoEl.play();

        cameraActive = true;
        console.log("Camera started.");
        return true;
    } catch (error) {
        console.error("Error starting camera:", error);
        return false;
    }
}

/**
 * Stop the camera properly and clear video feed.
 */
export function stopCamera() {
    if (!cameraActive || !stream) {
        console.log("Camera already stopped.");
        return;
    }

    stream.getTracks().forEach(track => track.stop());
    stream = null;

    if (videoEl) {
        videoEl.srcObject = null; // Clear video feed
    }

    cameraActive = false;
    console.log("Camera stopped.");
}

/**
 * Toggle the camera on/off.
 */
export async function toggleCamera(videoElementId) {
    if (cameraActive) {
        stopCamera();
        return false; // camera is now off
    }
    
    const started = await startCamera(videoElementId);
    return started; // true if camera turned on
}

/**
 * Check if camera is currently active.
 */
export function isCameraOn() {
    return cameraActive;
}

/**
 * Capture a video frame to canvas (used for emotion analysis).
 */
export function getVideoFrame() {
    if (!videoEl || !cameraActive) return null;

    const canvas = document.createElement("canvas");
    canvas.width = videoEl.videoWidth;
    canvas.height = videoEl.videoHeight;

    const ctx = canvas.getContext("2d");
    ctx.drawImage(videoEl, 0, 0);

    return canvas;
}
