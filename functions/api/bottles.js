function jsonResponse(data, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: {
            "content-type": "application/json; charset=utf-8",
            "cache-control": "no-store",
        },
    });
}

export async function onRequestPost({ request, env }) {
    let payload;

    try {
        payload = await request.json();
    } catch {
        return jsonResponse({ error: "请求格式不正确" }, 400);
    }

    const text = typeof payload.text === "string"
        ? payload.text.trim()
        : "";

    if (!text) {
        return jsonResponse({ error: "瓶子内容不能为空" }, 400);
    }

    if (text.length > 300) {
        return jsonResponse({ error: "瓶子内容不能超过 300 个字" }, 400);
    }

   const id = crypto.randomUUID();
const ip =
    request.headers.get("CF-Connecting-IP") || "unknown";
const userAgent =
    request.headers.get("User-Agent") || "unknown";

const bottle = {
    id,
    text,
    created_at: new Date().toISOString(),
    ip,
    user_agent: userAgent,
};

    await env.BOTTLES_KV.put(
        `bottle:${id}`,
        JSON.stringify(bottle)
    );

    return jsonResponse({ bottle }, 201);
}