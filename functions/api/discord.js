
export async function onRequest({ env }) {
  const TOKEN = env.DISCORD_BOT_TOKEN;
  const USER_ID = env.DISCORD_USER_ID;

  if (!TOKEN || !USER_ID) {
    return Response.json({ error: "not_configured" }, { status: 503 });
  }

  if (!/^\d{15,25}$/.test(USER_ID)) {
    return Response.json({ error: "invalid_user_id" }, { status: 400 });
  }

  try {
    const response = await fetch(
      `https://discord.com/api/v10/users/${USER_ID}`,
      { headers: { Authorization: `Bot ${TOKEN}` } }
    );

    if (!response.ok) {
      return Response.json({ error: "discord_unavailable" }, { status: 502 });
    }

    const u = await response.json();
    const ext = (hash) => hash?.startsWith("a_") ? "gif" : "png";

    const avatar = u.avatar
      ? `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.${ext(u.avatar)}?size=512`
      : `https://cdn.discordapp.com/embed/avatars/0.png`;

    const banner = u.banner
      ? `https://cdn.discordapp.com/banners/${u.id}/${u.banner}.${ext(u.banner)}?size=1024`
      : null;

    let bannerColor = u.banner_color || null;

    if (!bannerColor && typeof u.accent_color === "number") {
      bannerColor = "#" + u.accent_color.toString(16).padStart(6, "0");
    }

    return Response.json({
      id: u.id,
      username: u.username,
      displayName: u.global_name || u.username,
      avatar,
      banner,
      bannerColor
    });
  } catch {
    return Response.json({ error: "discord_unavailable" }, { status: 502 });
  }
}
