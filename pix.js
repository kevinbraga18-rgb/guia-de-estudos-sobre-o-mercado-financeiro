const pixPayment = {
    key: "+5521983090619",
    merchantName: "KEVIN FERREIRA BRAGA",
    merchantCity: "SAO JOAO MERITI",
    amount: "20.00",
    description: "E-book Impulso"
};

function pixField(id, value) {
    const length = new TextEncoder().encode(value).length;
    if (length > 99) {
        throw new Error("Campo Pix excede o limite permitido.");
    }

    return `${id}${String(length).padStart(2, "0")}${value}`;
}

function calculatePixCrc16(value) {
    let crc = 0xffff;

    for (const byte of new TextEncoder().encode(value)) {
        crc ^= byte << 8;
        for (let bit = 0; bit < 8; bit += 1) {
            crc = (crc & 0x8000) !== 0 ? (crc << 1) ^ 0x1021 : crc << 1;
            crc &= 0xffff;
        }
    }

    return crc.toString(16).toUpperCase().padStart(4, "0");
}

function createPixPayload() {
    const merchantAccount = [
        pixField("00", "br.gov.bcb.pix"),
        pixField("01", pixPayment.key),
        pixField("02", pixPayment.description)
    ].join("");
    const additionalData = pixField("05", "***");
    const payloadWithoutCrc = [
        pixField("00", "01"),
        pixField("01", "11"),
        pixField("26", merchantAccount),
        pixField("52", "0000"),
        pixField("53", "986"),
        pixField("54", pixPayment.amount),
        pixField("58", "BR"),
        pixField("59", pixPayment.merchantName),
        pixField("60", pixPayment.merchantCity),
        pixField("62", additionalData),
        "6304"
    ].join("");

    return `${payloadWithoutCrc}${calculatePixCrc16(payloadWithoutCrc)}`;
}

const pixQrContainer = document.querySelector("#pix-qr");
const pixPayloadField = document.querySelector("#pix-payload");
const pixStatus = document.querySelector("#pix-status");

try {
    const payload = createPixPayload();
    const qrCode = qrcode(0, "M");
    qrCode.addData(payload, "Byte");
    qrCode.make();
    pixQrContainer.innerHTML = qrCode.createSvgTag(5, 4, {
        text: "QR Code Pix de R$ 20,00 para o e-book Impulso"
    });
    pixPayloadField.value = payload;
} catch (error) {
    pixQrContainer.textContent = "Não foi possível gerar o QR Code Pix.";
    pixPayloadField.value = "";
    pixStatus.textContent = "Confira a chave e os dados Pix configurados.";
    throw error;
}

document.querySelector("#copy-pix").addEventListener("click", async () => {
    try {
        await navigator.clipboard.writeText(pixPayloadField.value);
        pixStatus.textContent = "Código Pix copiado.";
    } catch {
        pixPayloadField.focus();
        pixPayloadField.select();
        const copied = document.execCommand("copy");
        pixStatus.textContent = copied
            ? "Código Pix copiado."
            : "Não foi possível copiar. Selecione o código e copie manualmente.";
    }
});

document.querySelector("#download-pix-qr").addEventListener("click", () => {
    const qrSvg = pixQrContainer.querySelector("svg");
    if (!qrSvg) {
        pixStatus.textContent = "O QR Code ainda não está disponível para baixar.";
        return;
    }

    const file = new Blob([qrSvg.outerHTML], { type: "image/svg+xml;charset=utf-8" });
    const downloadUrl = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = "pix-e-book-impulso-20-reais.svg";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
    pixStatus.textContent = "QR Code Pix baixado.";
});
