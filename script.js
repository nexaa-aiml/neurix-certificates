const DATA_URL = "neurix_data.json";
const CERTIFICATE_BASE = "";

const form = document.getElementById("certificate-form");
const input = document.getElementById("regd-number");
const statusBox = document.getElementById("status");
const submitButton = form.querySelector("button");

let certificateIndex = null;

const normalizeRegd = (value) => value.trim().toUpperCase();

const encodePath = (path) =>
  path
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");

const setStatus = (message, type = "") => {
  statusBox.textContent = message;
  statusBox.className = `status${type ? ` ${type}` : ""}`;
};

async function loadCertificates() {
  if (certificateIndex) {
    return certificateIndex;
  }

  submitButton.disabled = true;

  try {
    const response = await fetch(DATA_URL, { cache: "no-store" });

    if (!response.ok) {
      throw new Error(`Could not load certificate data (${response.status}).`);
    }

    const rawData = await response.json();
    const normalized = new Map();

    Object.entries(rawData).forEach(([key, value]) => {
      const normalizedKey = normalizeRegd(key);
      normalized.set(normalizedKey, value);

      if (value && typeof value.regd === "string") {
        normalized.set(normalizeRegd(value.regd), value);
      }
    });

    certificateIndex = normalized;
    return certificateIndex;
  } catch (error) {
    throw error;
  } finally {
    submitButton.disabled = false;
  }
}

function downloadCertificate(record, regdNumber) {
  const filePath = `${CERTIFICATE_BASE}${record.certificate}`;
  const downloadUrl = encodePath(filePath);
  const anchor = document.createElement("a");
  anchor.href = downloadUrl;
  anchor.download = record.certificate.split("/").pop();
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setStatus("");
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const regdNumber = normalizeRegd(input.value);
  input.value = regdNumber;

  if (!regdNumber) {
    setStatus("Please enter your registration number.", "error");
    return;
  }

  try {
    const certificates = await loadCertificates();
    const record = certificates.get(regdNumber);

    if (!record || !record.certificate) {
      setStatus("Certificate not found for this registration number.", "error");
      return;
    }

    downloadCertificate(record, regdNumber);
  } catch (error) {
    setStatus("Unable to load certificate records right now. Please try again later.", "error");
    console.error(error);
  }
});

loadCertificates().catch(() => {
});
