export default {
  async fetch(request) {
    const url = new URL(request.url);
    const parts = url.pathname.split("/").filter(Boolean);

    if (
      parts.length < 4 ||
      parts[0] !== "s" ||
      !["movie", "serie"].includes(parts[1])
    ) {
      return new Response("Enlace no válido", { status: 404 });
    }

    const type = parts[1];
    const id = parts[2];

    if (!/^\d+$/.test(id)) {
      return new Response("ID no válido", { status: 400 });
    }

    const destination = new URL(
      "https://lincarter208-beep.github.io/Lin-peli-ofisial/"
    );

    destination.searchParams.set("ver", `${type}:${id}`);

    return Response.redirect(destination.toString(), 302);
  }
};
