export default {
  async fetch(request) {
    const url = new URL(request.url);
    const parts = url.pathname.split("/").filter(Boolean);

    // Comprobar el estado del Worker
    if (url.pathname === "/" || url.pathname === "/mira") {
      return new Response(
        "L!N MOVIES SHARE - Worker funcionando correctamente",
        {
          headers: {
            "Content-Type": "text/plain; charset=UTF-8"
          }
        }
      );
    }

    // Formato: /s/movie/1003596/vengadores-doomsday
    if (
      parts[0] !== "s" ||
      parts.length < 3 ||
      !["movie", "serie"].includes(parts[1])
    ) {
      return new Response("Enlace no válido", { status: 404 });
    }

    const type = parts[1];
    const id = parts[2];

    if (!/^\d+$/.test(id)) {
      return new Response("ID no válido", { status: 400 });
    }

    // Abrir directamente L!N MOVIES
    const destination = new URL(
      "https://lincarter208-beep.github.io/Lin-peli-ofisial/"
    );

    destination.searchParams.set("ver", `${type}:${id}`);

    return Response.redirect(destination.toString(), 302);
  }
};
