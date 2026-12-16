const canvas = document.querySelector("#lesson-canvas");
const context = canvas.getContext("2d");
const video = document.querySelector("#lesson-video");
const status = document.querySelector("#lesson-status");
const downloadButton = document.querySelector("#download-video");

const scenes = [
    {
        eyebrow: "BEM-VINDO AO IMPULSO",
        title: ["Aprenda antes", "de investir."],
        detail: ["Conhecimento é o primeiro passo", "para decisões financeiras mais conscientes."]
    },
    {
        eyebrow: "01 / PLANEJE",
        title: ["Defina seu", "objetivo."],
        detail: ["Para que é esse dinheiro?", "Quando você vai precisar dele?"]
    },
    {
        eyebrow: "02 / ENTENDA",
        title: ["Conheça os", "riscos."],
        detail: ["Ações podem subir e cair.", "Retorno passado não garante o futuro."]
    },
    {
        eyebrow: "03 / PESQUISE",
        title: ["Confira antes", "de decidir."],
        detail: ["Estude custos, prazos e liquidez.", "Consulte fontes confiáveis."]
    },
    {
        eyebrow: "04 / DIVERSIFIQUE",
        title: ["Evite depender", "de um só ativo."],
        detail: ["Diversificar pode reduzir concentração,", "mas não elimina o risco de perdas."]
    },
    {
        eyebrow: "IMPULSO · EDUCAÇÃO FINANCEIRA",
        title: ["Seu próximo passo", "começa aprendendo."],
        detail: ["Estude no seu ritmo.", "Faça escolhas alinhadas aos seus objetivos."]
    }
];

const sceneDuration = 2200;
const videoDuration = scenes.length * sceneDuration;
const width = canvas.width;
const height = canvas.height;

function drawScene(sceneIndex, progress, elapsed) {
    const scene = scenes[sceneIndex];
    const fadeIn = Math.min(1, progress * 5);
    const fadeOut = Math.min(1, (1 - progress) * 5);
    const opacity = Math.min(fadeIn, fadeOut);

    context.fillStyle = "#101b2d";
    context.fillRect(0, 0, width, height);

    const glow = context.createRadialGradient(1030, 155, 5, 1030, 155, 590);
    glow.addColorStop(0, "#253b4b");
    glow.addColorStop(1, "#101b2d");
    context.fillStyle = glow;
    context.fillRect(0, 0, width, height);

    context.save();
    context.globalAlpha = opacity;
    context.fillStyle = "#b6f36b";
    context.beginPath();
    context.roundRect(75, 58, 118, 52, 12);
    context.fill();
    context.fillStyle = "#101b2d";
    context.font = "800 28px Manrope, Arial, sans-serif";
    context.fillText("impulso.", 91, 93);

    context.fillStyle = "#b6f36b";
    context.font = "700 20px 'DM Sans', Arial, sans-serif";
    context.letterSpacing = "3px";
    context.fillText(scene.eyebrow, 78, 196);
    context.letterSpacing = "0px";

    context.fillStyle = "#ffffff";
    context.font = "700 74px Manrope, Arial, sans-serif";
    context.fillText(scene.title[0], 76, 310);
    context.fillStyle = "#b6f36b";
    context.fillText(scene.title[1], 76, 402);

    context.fillStyle = "#c1cad5";
    context.font = "400 27px 'DM Sans', Arial, sans-serif";
    context.fillText(scene.detail[0], 80, 488);
    context.fillText(scene.detail[1], 80, 532);

    context.strokeStyle = "#b6f36b";
    context.lineWidth = 5;
    context.beginPath();
    context.moveTo(81, 605);
    context.lineTo(81 + Math.max(12, 1080 * ((elapsed % 1800) / 1800)), 605);
    context.stroke();

    context.fillStyle = "#91a0b1";
    context.font = "500 18px 'DM Sans', Arial, sans-serif";
    context.fillText(`${String(sceneIndex + 1).padStart(2, "0")} / ${String(scenes.length).padStart(2, "0")}`, 1092, 650);
    context.restore();
}

async function createLessonVideo() {
    if (!canvas.captureStream || !window.MediaRecorder) {
        status.textContent = "Este navegador não permite criar o vídeo. Tente abrir a página no Chrome ou Edge atualizado.";
        return;
    }

    const format = [
        { mimeType: "video/mp4;codecs=avc1.42E01E", extension: "mp4" },
        { mimeType: "video/mp4", extension: "mp4" },
        { mimeType: "video/webm;codecs=vp8", extension: "webm" },
        { mimeType: "video/webm", extension: "webm" }
    ].find(({ mimeType }) => MediaRecorder.isTypeSupported(mimeType));

    if (!format) {
        status.textContent = "Não foi encontrado um formato de vídeo compatível neste navegador.";
        return;
    }

    const stream = canvas.captureStream(18);
    const chunks = [];
    let recorder;

    try {
        recorder = new MediaRecorder(stream, { mimeType: format.mimeType });
        recorder.addEventListener("dataavailable", (event) => {
            if (event.data.size > 0) {
                chunks.push(event.data);
            }
        });

        const recordingFinished = new Promise((resolve, reject) => {
            recorder.addEventListener("stop", resolve, { once: true });
            recorder.addEventListener("error", (event) => reject(event.error), { once: true });
        });

        recorder.start(250);
        const startedAt = performance.now();

        await new Promise((resolve) => {
            const renderFrame = () => {
                const elapsed = Math.max(0, performance.now() - startedAt);
                const sceneIndex = Math.max(0, Math.min(scenes.length - 1, Math.floor(elapsed / sceneDuration)));
                const progress = (elapsed - sceneIndex * sceneDuration) / sceneDuration;
                drawScene(sceneIndex, progress, elapsed);
                status.textContent = `Preparando vídeo educativo: parte ${sceneIndex + 1} de ${scenes.length}...`;

                if (elapsed < videoDuration) {
                    requestAnimationFrame(renderFrame);
                } else {
                    resolve();
                }
            };

            requestAnimationFrame(renderFrame);
        });

        recorder.stop();
        await recordingFinished;
        stream.getTracks().forEach((track) => track.stop());

        const videoBlob = new Blob(chunks, { type: recorder.mimeType || format.mimeType });
        if (videoBlob.size === 0) {
            throw new Error("O navegador gerou um vídeo vazio.");
        }

        const videoUrl = URL.createObjectURL(videoBlob);
        video.src = videoUrl;
        video.hidden = false;
        video.load();
        await new Promise((resolve, reject) => {
            const timeout = setTimeout(() => reject(new Error("O navegador não conseguiu carregar o vídeo.")), 10000);
            video.addEventListener("loadedmetadata", () => {
                clearTimeout(timeout);
                resolve();
            }, { once: true });
            video.addEventListener("error", () => {
                clearTimeout(timeout);
                reject(new Error(video.error ? video.error.message : "Falha ao carregar o vídeo."));
            }, { once: true });
        });
        canvas.hidden = true;
        downloadButton.disabled = false;
        downloadButton.addEventListener("click", () => {
            const link = document.createElement("a");
            link.href = videoUrl;
            link.download = `aula-primeiros-passos-mercado-financeiro.${format.extension}`;
            document.body.appendChild(link);
            link.click();
            link.remove();
        });

        status.textContent = "Aula pronta. Reproduzindo agora — você também pode baixar o vídeo.";
        try {
            await video.play();
        } catch {
            status.textContent = "Aula pronta. Pressione play para assistir ou baixe o vídeo.";
        }
    } catch (error) {
        stream.getTracks().forEach((track) => track.stop());
        video.hidden = true;
        video.removeAttribute("src");
        status.textContent = "Não foi possível gerar o vídeo. Atualize o navegador e tente novamente.";
        console.error("Falha ao criar a aula em vídeo:", error);
    }
}

drawScene(0, 1, 0);
createLessonVideo();
