export async function onRequestPost({ request, env }) {
    const ip = request.headers.get("cf-connecting-ip") || "未知";
    const userAgent = request.headers.get("user-agent") || "未知";
    const now = new Date();

    const visit = {
        ip,
        user_agent: userAgent,
        country: request.cf?.country || "",
        city: request.cf?.city || "",
        created_at: now.toISOString(),
        path: "/",
    };

    const key = `visit:${now.getTime()}:${crypto.randomUUID()}`;

    await env.BOTTLES_KV.put(
        key,
        JSON.stringify(visit),
        { expirationTtl: 86400 }
    );

    return new Response(null, {
        status: 204,
        headers: { "cache-control": "no-store" },
    });
}