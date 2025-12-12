app.post("/api/predict-audio", upload.single("audio"), async (req, res) => {
    const { spawn } = require("child_process");

    const python = spawn("python", ["predict.py", req.file.path]);

    python.stdout.on("data", (data) => {
        const result = JSON.parse(data.toString());
        res.json(result);
    });
});
