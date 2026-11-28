// Se carga en el <head> para aplicar el tema guardado antes de pintar la página y evitar un parpadeo.
try {
  const tema = JSON.parse(localStorage.getItem("sentinel-tema") || '"oscuro"');
  if (tema === "claro" || (tema === "automatico" && matchMedia("(prefers-color-scheme: light)").matches)) {
    document.documentElement.setAttribute("data-tema", "claro");
  }
} catch {
  // Sin acceso a localStorage se queda el tema oscuro.
}
