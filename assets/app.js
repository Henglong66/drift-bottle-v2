const MAX_LENGTH = 300;
const EGG_TEXT = "瓜娃子";

const form = document.querySelector("#bottle-form");
const textArea = document.querySelector("#bottle-text");
const charCount = document.querySelector("#char-count");
const throwButton = document.querySelector("#throw-button");
const statusBox = document.querySelector("#status");
const pickButton = document.querySelector("#pick-button");
const bottleView = document.querySelector("#bottle-view");
const bottleTextBox = document.querySelector("#bottle-text-content");
const bottleTime = document.querySelector("#bottle-time");
const returnButton = document.querySelector("#return-button");
const eggDialog = document.querySelector("#egg-dialog");
const eggClose = document.querySelector("#egg-close");
const eggReturn = document.querySelector("#egg-return");

function updateCharCount() {
    const length = textArea.value.length;
    charCount.textContent = `${length} / ${MAX_LENGTH} 字`;
    charCount.classList.toggle("near-limit", length >= MAX_LENGTH * 0.9);
}

function showStatus(message, type = "") {
    statusBox.textContent = message;
    statusBox.className = `message ${type}`.trim();
    statusBox.hidden = !message;
}

async function readJson(response) {
    try {
        return await response.json();
    } catch {
        return {};
    }
}

function formatTime(value) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return new Intl.DateTimeFormat("zh-CN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
    }).format(date);
}

textArea.addEventListener("input", updateCharCount);

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    showStatus("");

    const text = textArea.value.trim();

    if (!text) {
        showStatus("瓶子内容不能为空。", "error");
        textArea.focus();
        return;
    }

    if (text.length > MAX_LENGTH) {
        showStatus("瓶子内容不能超过 300 个字。", "error");
        return;
    }

    if (text === EGG_TEXT) {
        form.reset();
        updateCharCount();
        eggDialog.showModal();
        return;
    }

    throwButton.disabled = true;
    throwButton.textContent = "正在投递……";

    try {
        const response = await fetch("/api/bottles", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ text }),
        });
        const data = await readJson(response);

        if (!response.ok) {
            throw new Error(data.error || "投递失败，请稍后再试。");
        }

        form.reset();
        updateCharCount();
        showStatus("漂流瓶已经扔进大海。", "success");
    } catch (error) {
        showStatus(error.message || "网络连接失败。", "error");
    } finally {
        throwButton.disabled = false;
        throwButton.textContent = "扔进大海";
    }
});

pickButton.addEventListener("click", async () => {
    showStatus("");
    bottleView.hidden = true;
    pickButton.disabled = true;
    pickButton.textContent = "正在打捞……";

    try {
        const response = await fetch("/api/random", {
            cache: "no-store",
        });
        const data = await readJson(response);

        if (!response.ok) {
            throw new Error(data.error || "暂时没有捞到瓶子。");
        }

        bottleTextBox.textContent = data.bottle.text;
        bottleTime.textContent =
            `投递时间：${formatTime(data.bottle.created_at)}`;
        bottleView.hidden = false;
        bottleView.scrollIntoView({ behavior: "smooth", block: "nearest" });
    } catch (error) {
        showStatus(error.message || "网络连接失败。", "error");
    } finally {
        pickButton.disabled = false;
        pickButton.textContent = "从海里捞一个漂流瓶";
    }
});

returnButton.addEventListener("click", () => {
    bottleView.hidden = true;
    pickButton.focus();
});

eggClose.addEventListener("click", () => eggDialog.close());
eggReturn.addEventListener("click", () => eggDialog.close());

updateCharCount();fetch("/api/track", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ path: window.location.pathname }),
    keepalive: true,
}).catch(() => {
    // 记录失败不影响网站正常使用
});