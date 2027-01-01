const SITE_URL = "https://lincarter208-beep.github.io/Lin-peli-ofisial/";
const TMDB_URL = "https://api.themoviedb.org/3";
const IMAGE_URL = "https://image.tmdb.org/t/p/w780";

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function slugify(value = "") {
  return String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "contenido";
}

function pageHTML({ title, description, poster, destination, shareURL, type }) {
  const safeTitle = escapeHTML(title);
  const safeDescription = escapeHTML(description);
  const safePoster = escapeHTML(poster);
  const safeDestination = escapeHTML(destination);
  const safeShareURL = escapeHTML(shareURL);
  const label = type === "movie" ? "PELÍCULA" : "SERIE";

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">

<title>${safeTitle} | L!N MOVIES</title>
<meta name="description" content="${safeDescription}">
<meta name="theme-color" content="#071522">

<meta property="og:type" content="website">
<meta property="og:site_name" content="L!N MOVIES">
<meta property="og:title" content="${safeTitle}">
<meta property="og:description" content="${safeDescription}">
<meta property="og:url" content="${safeShareURL}">
<meta property="og:image" content="${safePoster}">
<meta property="og:image:secure_url" content="${safePoster}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:alt" content="Póster de ${safeTitle}">
<meta property="og:locale" content="es_AR">

<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${safeTitle}">
<meta name="twitter:description" content="${safeDescription}">
<meta name="twitter:image" content="${safePoster}">

<style>
*{box-sizing:border-box}
body{
 margin:0;
 min-height:100vh;
 background:#071522;
 color:#fff;
 font-family:Arial,sans-serif;
 display:flex;
 justify-content:center;
 align-items:center;
 padding:24px;
}
.container{
 width:100%;
 max-width:390px;
 text-align:center;
}
.brand{
 font-size:13px;
 font-weight:900;
 letter-spacing:3px;
 color:#48d9d0;
 margin-bottom:17px;
}
.poster{
 width:100%;
 max-height:68vh;
 object-fit:contain;
 border-radius:15px;
 box-shadow:0 15px 50px #0009;
 background:#101c29;
}
.kind{
 margin-top:17px;
 color:#48d9d0;
 font-size:10px;
 font-weight:bold;
 letter-spacing:2px;
}
h1{
 font-size:25px;
 line-height:1.2;
 margin:9px 0;
}
.description{
 color:#b6c5d1;
 font-size:14px;
 line-height:1.5;
}
.open{
 display:block;
 margin-top:22px;
 padding:15px;
 background:#ed2638;
 color:white;
 text-decoration:none;
 font-weight:bold;
 border-radius:10px;
}
.footer{
 margin-top:20px;
 color:#718394;
 font-size:11px;
}
</style>
</head>

<body>
<main class="container">
 <div class="brand">L!N MOVIES</div>

 <img class="poster"
      src="${safePoster}"
      alt="Póster de ${safeTitle}">

 <div class="kind">${label}</div>
 <h1>${safeTitle}</h1>
 <p class="description">${safeDescription}</p>

 <a class="open" href="${safeDestination}">
   VER EN L!N MOVIES
 </a>

 <div class="footer">
   Tu entretenimiento comienza aquí.
 </div>
</main>

<script>
setTimeout(function(){
  window.location.replace(${JSON.stringify(destination)});
}, 1200);
</script>
</body>
</html>`;
}

export default {
 async fetch(request, env) {
  const url = new URL(request.url);
  const parts = url.pathname.split("/").filter(Boolean);

  if (request.method !== "GET") {
   return new Response("Método no permitido", {
    status:405,
    headers:{"Allow":"GET"}
   });
  }

  if (
   parts.length < 4 ||
   parts[0] !== "s" ||
   !["movie","serie"].includes(parts[1])
  ) {
   return new Response("Enlace no válido", {status:404});
  }

  const type = parts[1];
  const id = parts[2];

  if (!/^\d+$/.test(id)) {
   return new Response("ID no válido", {status:400});
  }

  if (!env.TMDB_KEY) {
   return new Response("Falta configurar la clave TMDB_KEY", {
    status:500
   });
  }

  try {
   const endpoint = type === "movie" ? "movie" : "tv";

   const apiURL =
    `${TMDB_URL}/${endpoint}/${id}` +
    `?api_key=${encodeURIComponent(env.TMDB_KEY)}` +
    `&language=es-ES`;

   const response = await fetch(apiURL, {
    headers:{"Accept":"application/json"}
   });

   if (!response.ok) {
    return new Response("No se encontró el contenido en TMDB", {
     status:404
    });
   }

   const data = await response.json();

   const title = data.title || data.name || "Contenido L!N MOVIES";

   const description =
    data.overview ||
    "Descubrí esta película o serie en L!N MOVIES.";

   const poster = data.poster_path
    ? IMAGE_URL + data.poster_path
    : "https://lincarter208-beep.github.io/Lin-peli-ofisial/favicon.png";

   const destinationURL = new URL(SITE_URL);
   destinationURL.searchParams.set("ver", `${type}:${id}`);

   const destination = destinationURL.toString();

   const shareURL =
    `${url.origin}/s/${type}/${id}/${slugify(title)}`;

   const html = pageHTML({
    title,
    description,
    poster,
    destination,
    shareURL,
    type
   });

   return new Response(html, {
    status:200,
    headers:{
     "Content-Type":"text/html; charset=UTF-8",
     "Cache-Control":"public, max-age=300",
     "X-Content-Type-Options":"nosniff"
    }
   });

  } catch (error) {
   return new Response("Error al preparar el enlace de L!N MOVIES", {
    status:500
   });
  }
 }
};
