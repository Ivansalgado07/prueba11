const URL = "./my_model/";

let model, webcam, maxPredictions;
let streaming = false;

// cargar modelo
async function loadModel() {
    if (!model) {
        model = await tmImage.load(URL + "model.json", URL + "metadata.json");
        maxPredictions = model.getTotalClasses();
        createLabels();
    }
}

// crear labels en pantalla
function createLabels() {
    const container = document.getElementById("label-container");
    container.innerHTML = "";
    for (let i = 0; i < maxPredictions; i++) {
        const div = document.createElement("div");
        container.appendChild(div);
    }
}

// -------------------- WEBCAM --------------------

async function initWebcam() {
    await loadModel();

    if (!webcam) {
        webcam = new tmImage.Webcam(300, 300, true);
        await webcam.setup();
    }

    await webcam.play();
    streaming = true;

    document.getElementById("webcam-container").innerHTML = "";
    document.getElementById("webcam-container").appendChild(webcam.canvas);

    loop();
}

function stopWebcam() {
    streaming = false;
    if (webcam) webcam.stop();
}

async function loop() {
    if (!streaming) return;

    webcam.update();
    await predict(webcam.canvas);

    requestAnimationFrame(loop);
}

// -------------------- IMAGEN --------------------

document.getElementById("imageUpload").addEventListener("change", async (event) => {
    await loadModel();

    const file = event.target.files[0];
    const img = new Image();

    img.onload = async () => {
        const canvas = document.getElementById("imageCanvas");
        const ctx = canvas.getContext("2d");

        canvas.width = 300;
        canvas.height = 300;

        ctx.drawImage(img, 0, 0, 300, 300);

        await predict(canvas);
    };

    img.src = URL.createObjectURL(file);
});

// -------------------- PREDICCIÓN --------------------

async function predict(image) {
    const prediction = await model.predict(image);

    const container = document.getElementById("label-container");

    for (let i = 0; i < maxPredictions; i++) {
        container.childNodes[i].innerHTML =
            prediction[i].className + ": " + prediction[i].probability.toFixed(3);
    }
}