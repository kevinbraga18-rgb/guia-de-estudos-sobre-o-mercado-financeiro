document.querySelectorAll("[data-copy-target]").forEach((button) => {
    button.addEventListener("click", async () => {
        const copyTarget = document.querySelector(button.dataset.copyTarget);
        const status = button.parentElement.querySelector(".copy-status");
        const text = copyTarget.innerText;

        try {
            await navigator.clipboard.writeText(text);
            status.textContent = "Texto copiado.";
            return;
        } catch {
            const temporaryField = document.createElement("textarea");
            temporaryField.value = text;
            temporaryField.setAttribute("readonly", "");
            temporaryField.style.position = "fixed";
            temporaryField.style.opacity = "0";
            document.body.appendChild(temporaryField);
            temporaryField.select();

            const copied = document.execCommand("copy");
            temporaryField.remove();
            status.textContent = copied
                ? "Texto copiado."
                : "Não foi possível copiar. Selecione o texto e copie manualmente.";
        }
    });
});
