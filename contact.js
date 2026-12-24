(() => {
  "use strict";

  const EMAIL = "autobott.agency@gmail.com";
  const WHATSAPP = "918331853351";

  const form = document.getElementById("enquiry");
  const note = form.querySelector(".form-note");

  // There is no server: the visitor's own WhatsApp or mail app sends the message.
  // Each field's name is the label it gets in that message.
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const text = [...new Set(data.keys())]
      .map((key) => [key, data.getAll(key).map((v) => v.trim()).filter(Boolean).join(", ")])
      .filter(([, value]) => value)
      .map(([key, value]) => `${key}: ${value}`)
      .join("\n");

    if (event.submitter && event.submitter.value === "email") {
      const subject = encodeURIComponent(`${data.get("Service") || "Project"} enquiry from ${data.get("Name")}`);
      location.href = `mailto:${EMAIL}?subject=${subject}&body=${encodeURIComponent(text)}`;
      note.textContent = "Your email app should now be open. Press send there to reach us.";
    } else {
      window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
      note.textContent = "WhatsApp should now be open. Press send there to reach us.";
    }
  });
})();
