const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".main-nav");

menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Abrir menu" : "Fechar menu");
    navigation.classList.toggle("is-open", !isOpen);
});

navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Abrir menu");
        navigation.classList.remove("is-open");
    });
});

const chartData = {
    shares: {
        label: "Exemplo fictício de ações",
        color: "#789a53",
        values: [1000, 1050, 1020, 1095, 1060, 1140, 1085, 1175, 1130, 1220, 1170, 1260]
    },
    fixed: {
        label: "Exemplo fictício de renda fixa",
        color: "#5085a2",
        values: [1000, 1007, 1015, 1022, 1030, 1037, 1045, 1052, 1060, 1067, 1075, 1090]
    },
    mixed: {
        label: "Exemplo fictício diversificado",
        color: "#b47b42",
        values: [1000, 1020, 1008, 1035, 1025, 1053, 1041, 1072, 1060, 1091, 1077, 1105]
    }
};

const chartLine = document.querySelector("#market-chart-line");
const chartArea = document.querySelector("#market-chart-area");
const chartPoint = document.querySelector("#market-chart-point");

function renderMarketChart(key) {
    const scenario = chartData[key];
    if (!scenario || !chartLine || !chartArea || !chartPoint) return;

    const left = 66;
    const right = 620;
    const top = 28;
    const bottom = 228;
    const minimum = 900;
    const maximum = 1300;
    const coordinates = scenario.values.map((value, index) => {
        const x = left + (right - left) * index / (scenario.values.length - 1);
        const y = bottom - (value - minimum) / (maximum - minimum) * (bottom - top);
        return { x, y };
    });
    const linePath = coordinates.map((point, index) =>
        `${index === 0 ? "M" : "L"} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`
    ).join(" ");
    const areaPath = `${linePath} L ${right} ${bottom} L ${left} ${bottom} Z`;
    const firstValue = scenario.values[0];
    const lastValue = scenario.values[scenario.values.length - 1];
    const change = ((lastValue - firstValue) / firstValue) * 100;
    const changeLabel = `${change > 0 ? "+" : ""}${change.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;

    chartLine.setAttribute("d", linePath);
    chartArea.setAttribute("d", areaPath);
    chartLine.setAttribute("stroke", scenario.color);
    chartArea.setAttribute("fill", `${scenario.color}33`);
    chartPoint.setAttribute("cx", coordinates[coordinates.length - 1].x.toFixed(1));
    chartPoint.setAttribute("cy", coordinates[coordinates.length - 1].y.toFixed(1));
    chartPoint.setAttribute("fill", scenario.color);
    document.querySelector("#chart-change").textContent = `No exemplo: ${changeLabel}`;
    document.querySelector("#chart-legend").textContent = scenario.label;
    document.querySelector("#chart-legend-swatch").style.backgroundColor = scenario.color;
    document.querySelector("#market-chart-description").textContent =
        `${scenario.label}: R$ 1.000 no início e R$ ${lastValue.toLocaleString("pt-BR")} ao final de doze meses. Simulação fictícia, não são cotações reais.`;
}

document.querySelectorAll("[data-chart]").forEach((button) => {
    button.addEventListener("click", () => {
        document.querySelectorAll("[data-chart]").forEach((option) => {
            option.setAttribute("aria-pressed", String(option === button));
        });
        renderMarketChart(button.dataset.chart);
    });
});
renderMarketChart("shares");

const guideSteps = [
    {
        title: "Comece pelo seu objetivo",
        message: "Anote para que é esse dinheiro e quando pretende usá-lo. Organize seu orçamento e considere uma reserva para imprevistos antes de investir."
    },
    {
        title: "Entenda seu perfil e os riscos",
        message: "Pense em como uma queda temporária afetaria seus planos. Ações e outros ativos de renda variável podem perder valor; não existe retorno garantido."
    },
    {
        title: "Pesquise a instituição",
        message: "Compare atendimento, segurança e custos. Verifique nos canais oficiais se a instituição está autorizada para o serviço que oferece."
    },
    {
        title: "Estude o investimento",
        message: "Leia informações oficiais sobre riscos, liquidez, prazo e taxas. Entenda o que pode fazer o preço variar e desconfie de promessas de lucro certo."
    },
    {
        title: "Revise os detalhes da ordem",
        message: "No aplicativo ou site da instituição, confira ativo, quantidade, tipo de ordem, preço ou limite, validade e custos antes de prosseguir."
    },
    {
        title: "Confirme somente se estiver seguro",
        message: "Uma ordem a mercado pode ser executada por um preço diferente do último visto; uma ordem limitada pode não ser executada. Revise a tela final e decida sem pressão."
    },
    {
        title: "Acompanhe com planejamento",
        message: "Guarde os comprovantes e reveja suas escolhas conforme seus objetivos, não por cada oscilação diária. Se precisar, procure um profissional qualificado."
    }
];

const guideTitle = document.querySelector("#guide-step-title");
const guideMessage = document.querySelector("#guide-message");
const guideStepNumber = document.querySelector("#guide-step-number");
const guideProgress = document.querySelector("#guide-progress");
const previousButton = document.querySelector("#guide-previous");
const nextButton = document.querySelector("#guide-next");
let currentGuideStep = 0;

function renderGuideStep() {
    const step = guideSteps[currentGuideStep];
    guideTitle.textContent = step.title;
    guideMessage.textContent = step.message;
    guideStepNumber.textContent = `ETAPA ${currentGuideStep + 1} DE ${guideSteps.length}`;
    guideProgress.style.width = `${((currentGuideStep + 1) / guideSteps.length) * 100}%`;
    previousButton.disabled = currentGuideStep === 0;
    nextButton.textContent = currentGuideStep === guideSteps.length - 1 ? "Recomeçar ↺" : "Próximo passo →";
}

previousButton.addEventListener("click", () => {
    if (currentGuideStep > 0) {
        currentGuideStep -= 1;
        renderGuideStep();
    }
});

nextButton.addEventListener("click", () => {
    currentGuideStep = currentGuideStep === guideSteps.length - 1 ? 0 : currentGuideStep + 1;
    renderGuideStep();
});
renderGuideStep();

document.querySelector("#signup-form").addEventListener("submit", (event) => {
    event.preventDefault();
    window.location.href = "video.html";
});
