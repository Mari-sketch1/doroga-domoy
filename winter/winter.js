for (const trigger of document.querySelectorAll("[data-dialog]")) {
  trigger.addEventListener("click", () => {
    document.getElementById(trigger.dataset.dialog).showModal();
  });
}
