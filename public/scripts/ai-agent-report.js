const DRIFT_API_URL = "https://api.securelayer.co/submit";

const form = document.getElementById("driftReportForm");
const statusEl = document.getElementById("driftReportStatus");

if (form && statusEl) {
  const submitBtn = form.querySelector(".as-submit-btn");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    submitBtn.disabled = true;
    statusEl.textContent = "Submitting...";

    const intent = form.intent.value;
    const cleaned = {
      assigned_task: form.assigned_task.value,
      actual: form.actual.value,
      why: form.why.value,
      category: form.category.value,
      detected_by: form.detected_by.value,
      intent,
    };

    try {
      const res = await fetch(DRIFT_API_URL, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ cleaned }),
      });

      if (res.ok) {
        form.reset();
        statusEl.textContent =
          intent === "seeking_guidance"
            ? "Logged. We don't yet have automated guidance to offer -- right now this just helps us measure how many people want it. The best immediate step is usually to pause and confirm the original task with whoever assigned it."
            : "Logged. Thank you.";
      } else {
        const contentType = res.headers.get("content-type") ?? "";
        let message =
          res.status === 429
            ? "Too many submissions from this network — try again in about an hour."
            : `Submission failed (${res.status}).`;
        if (contentType.includes("application/json")) {
          const body = await res.json();
          if (Array.isArray(body.errors)) message = body.errors.join("; ");
        }
        statusEl.textContent = message;
      }
    } catch {
      statusEl.textContent = "Submission failed -- network error, try again.";
    } finally {
      submitBtn.disabled = false;
    }
  });
}
