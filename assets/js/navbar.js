document.addEventListener("DOMContentLoaded", function () {
  const btnTema = document.querySelector("#btnTema");
  const html = document.documentElement;
  if (!btnTema) {
    return;
  }
  const temaSalvo = localStorage.getItem("tema");
  const temaInicial = temaSalvo === "noite" ? "noite" : "dia";
  function aplicarTema(tema) {
    const modoNoite = tema === "noite";
    html.setAttribute("data-tema", tema);
    btnTema.setAttribute("aria-pressed", String(modoNoite));
    btnTema.setAttribute(
      "aria-label",
      modoNoite ? "Ativar modo dia" : "Ativar modo noite"
    );
    localStorage.setItem("tema", tema);
  }
  aplicarTema(temaInicial);
  btnTema.addEventListener("click", function () {
    const temaAtual = html.getAttribute("data-tema");
    const novoTema = temaAtual === "noite" ? "dia" : "noite";
    aplicarTema(novoTema);
  });
});