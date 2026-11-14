function jsonResponse(data, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: {
            "content-type": "application/json; charset=utf-8",
            "cache-control": "no-store",
        },
    });
}

function safeEqual(left, right) {
    if (left.length !== right.length) {
        return false;
    }

    let result = 0;

    for (let index = 0; index < left.length; index += 1) {
        result |= left.charCodeAt(index) ^ right.charCodeAt(index);
    }

    return result === 0;
}

export async function onRequestGet({ request, env }) {
    const expected = `Bearer ${env.ADMIN_TOKEN || ""}`;
    const supplied = request.headers.get("authorization") || "";

    if (!env.ADMIN_TOKEN || !safeEqual(expected, supplied)) {
        return jsonResponse({ error: "未授权" }, 401);
    }

    const listedKeys = [];
    let cursor = null;

    do {
        const page = await env.BOTTLES_KV.list({
            prefix: "visit:",
            cursor,
        });

        listedKeys.push(...page.keys);
        cursor = page.list_complete ? null : page.cursor;
    } while (cursor);

    const newestKeys = listedKeys.slice(-100).reverse();

    const visits = (
        await Promise.all(
            newestKeys.map(async (key) => {
                const raw = await env.BOTTLES_KV.get(key.name);

                if (!raw) {
                    return null;
                }

                try {
                    return JSON.parse(raw);
                } catch {
                    return null;
                }
            })
        )
    ).filter(Boolean);

    return jsonResponse({ visits });
}