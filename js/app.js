'use strict';

(() => {
    // 1. Selecciono el formulario, buscador, modal y contenedores de listas.
    const formSerie = document.querySelector(`#form-serie`);
    const inputSerie = document.querySelector(`#input-serie`);
    const listaSeries = document.querySelector(`#lista-series`);
    const estado = document.querySelector(`#estado`);

    const modal = document.querySelector(`#modal-serie`);
    const btnCerrarModal = document.querySelector(`#btn-cerrar-modal`);
    const modalImg = document.querySelector(`#modal-img`);
    const modalTitulo = document.querySelector(`#modal-titulo`);
    const modalNota = document.querySelector(`#modal-nota`);
    const modalResumen = document.querySelector(`#modal-resumen`);

    const contadorFav = document.querySelector(`#contador-favoritos`);
    const listaFav = document.querySelector(`#lista-favoritos`);

    // Botón y clic en el fondo oscuro para cerrar el modal
    btnCerrarModal.addEventListener(`click`, () => {
        modal.close();
    });

    modal.addEventListener(`click`, (e) => {
        if (e.target === modal) {
            modal.close();
        }
    });

    // 2. Leo de localStorage si ya había favoritos guardados antes.
    let FAVORITOS = [];
    const favGuardados = localStorage.getItem(`fav_series`);
    if (favGuardados) {
        FAVORITOS = JSON.parse(favGuardados);
    }

    // 3. Pinto la lista de FAVORITOS con su botón 'X' para borrar.
    const mostrarFavoritos = () => {
        listaFav.innerHTML = ``;
        contadorFav.textContent = `Favoritos guardados: ${FAVORITOS.length}`;

        FAVORITOS.forEach((_, i) => {
            const li = document.createElement(`li`);

            if (FAVORITOS[i].imagen) {
                const img = document.createElement(`img`);
                img.src = FAVORITOS[i].imagen;
                img.alt = FAVORITOS[i].titulo;
                li.appendChild(img);
            }

            const span = document.createElement(`span`);
            span.textContent = `${FAVORITOS[i].titulo} (${FAVORITOS[i].fecha})`;
            li.appendChild(span);

            const btnBorrar = document.createElement(`button`);
            btnBorrar.type = `button`;
            btnBorrar.className = `btn-borrar`;
            btnBorrar.textContent = `X`;

            btnBorrar.addEventListener(`click`, () => {
                const idABorrar = FAVORITOS[i].id;
                FAVORITOS = FAVORITOS.filter((item) => item.id !== idABorrar);
                localStorage.setItem(`fav_series`, JSON.stringify(FAVORITOS));
                mostrarFavoritos();
            });

            li.appendChild(btnBorrar);
            listaFav.appendChild(li);
        });
    };

    // Pinto los favoritos guardados nada más abrir la web
    mostrarFavoritos();

    // 4. Función asíncrona para buscar series en la API de TVMaze.
    const buscarSeries = async (nombre) => {
        estado.textContent = `Buscando en internet...`;
        listaSeries.innerHTML = ``;

        try {
            const respuesta = await fetch(
                `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(nombre)}`
            );
            if (!respuesta.ok) {
                throw new Error(`No encontrado`);
            }

            const datos = await respuesta.json();
            estado.textContent = `Encontrados ${datos.length} resultados`;

            datos.forEach((_, i) => {
                const li = document.createElement(`li`);

                if (datos[i].show.image) {
                    const img = document.createElement(`img`);
                    img.src = datos[i].show.image.medium;
                    img.alt = datos[i].show.name;
                    li.appendChild(img);
                }

                const span = document.createElement(`span`);
                span.textContent = `${datos[i].show.name} — ${datos[i].show.premiered || "Sin fecha"}`;
                li.appendChild(span);

                // Botón Ver ficha (abre el <dialog>)
                const btnFicha = document.createElement(`button`);
                btnFicha.type = `button`;
                btnFicha.className = `btn-accion btn-ficha`;
                btnFicha.textContent = `Ver ficha`;

                btnFicha.addEventListener(`click`, () => {
                    modalTitulo.textContent = datos[i].show.name;
                    modalNota.textContent = `Nota media: ${datos[i].show.rating?.average || "Sin nota"}`;

                    const resumen = datos[i].show.summary || `Sin sinopsis disponible.`;
                    modalResumen.textContent = resumen.replace(/<[^>]*>/g, ``);

                    if (datos[i].show.image) {
                        modalImg.src = datos[i].show.image.medium;
                        modalImg.alt = datos[i].show.name;
                        modalImg.hidden = false;
                    } else {
                        modalImg.hidden = true;
                    }

                    modal.showModal();
                });

                // Botón + Favorito (comprueba si ya está guardado)
                const btnGuardar = document.createElement(`button`);
                btnGuardar.type = `button`;
                btnGuardar.className = `btn-accion btn-guardar`;

                const estaGuardado = FAVORITOS.some((item) => item.id === datos[i].show.id);
                if (estaGuardado) {
                    btnGuardar.textContent = `✓ Guardado`;
                    btnGuardar.disabled = true;
                } else {
                    btnGuardar.textContent = `+ Favorito`;
                }

                btnGuardar.addEventListener(`click`, () => {
                    let foto = ``;
                    if (datos[i].show.image) {
                        foto = datos[i].show.image.medium;
                    }

                    const nuevoFav = {
                        id: datos[i].show.id,
                        titulo: datos[i].show.name,
                        fecha: datos[i].show.premiered || `Sin fecha`,
                        imagen: foto
                    };

                    const yaExiste = FAVORITOS.some((item) => item.id === nuevoFav.id);
                    if (!yaExiste) {
                        FAVORITOS.push(nuevoFav);
                        localStorage.setItem(`fav_series`, JSON.stringify(FAVORITOS));
                        mostrarFavoritos();
                        btnGuardar.textContent = `✓ Guardado`;
                        btnGuardar.disabled = true;
                    }
                });

                // Agrupo los dos botones en .tarjeta-acciones y los meto al <li>
                const acciones = document.createElement(`div`);
                acciones.className = `tarjeta-acciones`;
                acciones.appendChild(btnGuardar);
                acciones.appendChild(btnFicha);

                li.appendChild(acciones);
                listaSeries.appendChild(li);
            });
        } catch (error) {
            console.error(error);
            estado.textContent = `No se encontró nada con ese nombre.`;
        }
    };

    // 5. Escucho el envío del formulario de búsqueda.
    formSerie.addEventListener(`submit`, (e) => {
        e.preventDefault();
        const texto = inputSerie.value.trim();
        if (texto) {
            buscarSeries(texto);
        }
    });
})();