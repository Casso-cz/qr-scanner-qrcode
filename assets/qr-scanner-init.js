document.addEventListener("DOMContentLoaded", function() {
    const startBtn = document.getElementById("qr-scanner-button");
    const modal = document.getElementById("qr-scanner-modal");
    const closeBtn = document.getElementById("qr-scanner-button-close");
    const cameraSelector = document.getElementById("qr-scanner-selector");
    const redirectModal = document.getElementById("qr-scanner-modal-redirect"); // <-- added

    let html5QrCode = null;
    let currentCameraId = null;

    async function startScanner() {
        modal.style.display = "flex";

        if (!html5QrCode) {
            html5QrCode = new Html5Qrcode("qr-scanner-reader");
        }

        const devices = await Html5Qrcode.getCameras();
        cameraSelector.innerHTML = "";

        let envCounter = 1;
        devices.forEach(device => {
            let label = (device.label || "").toLowerCase();
            let translated;

            if (
                label.includes("front") ||
                label.includes("user") ||
                label.includes("facetime") ||
                label.includes("true")
            ) {
                translated = "Přední kamera";
            } else if (
                label.includes("back") ||
                label.includes("rear") ||
                label.includes("environment") ||
                label.includes("telephoto") ||
                label.includes("wide")
            ) {
                translated = `Zadní kamera ${envCounter++}`;
            } else {
                translated = `Kamera ${envCounter++}`;
            }

            const option = document.createElement("option");
            option.value = device.id;
            option.textContent = translated;
            cameraSelector.appendChild(option);
        });

        // Try to restore saved camera
        const savedCameraId = localStorage.getItem("preferredCameraId");
        let preferredCam = devices.find(d => d.id === savedCameraId);

        // Default to environment camera if none saved
        if (!preferredCam) {
            preferredCam = devices.find(d =>
                d.label.toLowerCase().includes("back") ||
                d.label.toLowerCase().includes("rear") ||
                d.label.toLowerCase().includes("environment") ||
                d.label.includes("telephoto") ||
                d.label.includes("wide")
            ) || devices[0];
        }

        currentCameraId = preferredCam.id;
        cameraSelector.value = currentCameraId;

        await startCamera(currentCameraId);

        // Save user’s preferred camera when changed
        cameraSelector.addEventListener("change", async function () {
            const newCameraId = this.value;
            localStorage.setItem("preferredCameraId", newCameraId);
            await startCamera(newCameraId);
        });
    }

    // Helper function for success handling
    async function onScanSuccess(decodedText) {
        try {
            if (html5QrCode) {
                await html5QrCode.stop();
            }
        } catch (e) {
            console.warn("Chyba při zastavení kamery:", e);
        }

        // Hide the QR modal
        modal.style.display = "none";

        // Show redirect modal
        if (redirectModal) {
            redirectModal.style.display = "flex";
        }

        // Wait a moment before redirect
        setTimeout(() => {
            window.location.href = decodedText;
        }, 10);
    }

    async function startCamera(cameraId) {
        try {
            await html5QrCode.start(
                cameraId,
                { fps: 10 },
                async qrCodeMessage => {
                    console.log("QR kód načten:", qrCodeMessage);

                    // ✅ Check if it's a valid URL
                    if (/^https?:\/\//i.test(qrCodeMessage)) {
                        await onScanSuccess(qrCodeMessage); // ✅ use helper
                    } else {
                        alert("QR kód: " + qrCodeMessage);
                        try {
                            await html5QrCode.stop();
                        } catch (e) {
                            console.warn("Chyba při zastavení kamery:", e);
                        }
                    }
                },
                errorMessage => {
                    // optional: handle scan errors silently
                }
            );
        } catch (err) {
            console.error("Chyba při startu kamery:", err);
        }
    }

    async function stopScanner() {
        if (html5QrCode && html5QrCode._isScanning) {
            await html5QrCode.stop();
        }
        modal.style.display = "none";
    }

    cameraSelector.addEventListener("change", async () => {
        const newCameraId = cameraSelector.value;
        if (newCameraId !== currentCameraId) {
            await html5QrCode.stop();
            currentCameraId = newCameraId;
            await startCamera(newCameraId);
        }
    });

    startBtn.addEventListener("click", startScanner);
    closeBtn.addEventListener("click", stopScanner);
});