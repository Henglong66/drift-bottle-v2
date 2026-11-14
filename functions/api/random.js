function jsonResponse(data, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: {
            "content-type": "application/json; charset=utf-8",
            "cache-control": "no-store",
        },
    });
}

export async function onRequestGet({ env }) {
    const keys = [];
    let cursor = null;

    do {
        const page = await env.BOTTLES_KV.list({
            prefix: "bottle:",
            cursor,
        });

        keys.push(...page.keys);
        cursor = page.list_complete ? null : page.cursor;
    } while (cursor);

    if (keys.length === 0) {
        return jsonResponse({ error: "海里暂时没有瓶子" }, 404);
    }

    const randomKey = keys[Math.floor(Math.random() * keys.length)];
    const rawBottle = await env.BOTTLES_KV.get(randomKey.name);

    if (!rawBottle) {
        return jsonResponse({ error: "瓶子已经漂走了" }, 404);
    }

    try {
        return jsonResponse({ bottle: JSON.parse(rawBottle) });
    } catch {
        return jsonResponse({ error: "瓶子数据已损坏" }, 500);
    }
}