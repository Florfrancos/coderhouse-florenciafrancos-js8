class Producto {
    constructor(id, color, stock, precio, imagen) {
        this.id = id;
        this.color = color;
        this.stock = stock;
        this.precio = precio;
        this.imagen = imagen;
    }
}

const remera1 = new Producto("remeraNegra", "Negra", 10, 10000, "imagenes/remera-negra.jpeg");
const remera2 = new Producto("remeraRoja", "Roja", 4, 7000, "imagenes/remera-roja.jpeg");
const remera3 = new Producto("remeraBlanca", "Blanca", 7, 8000, "imagenes/remera-blanca.jpeg");
const remera4 = new Producto("remeraVerde", "Verde", 8, 9000, "imagenes/remera-verde.jpeg");
const remera5 = new Producto("remeraAzul", "Azul", 5, 6000, "imagenes/remera-azul.jpeg");

const stockBajo = 3
const productosIniciales = [remera1, remera2, remera3, remera4, remera5];
const guardado = localStorage.getItem("productos");
let productos = guardado != null ? JSON.parse(guardado) : productosIniciales;
let carrito = JSON.parse(localStorage.getItem("carrito") ?? "[]");

const contenedorCatalogo = document.getElementById("catalogo");
const contenedorMensajes = document.getElementById("mensajes");
const contenedorCarrito = document.getElementById("carrito");

function guardarDatos() {
     localStorage.setItem("productos", JSON.stringify(productos));
    localStorage.setItem("carrito", JSON.stringify(carrito));
}

function renderizarProductos(lista) {
    contenedorCatalogo.innerHTML = "";

    for (const remera of lista) {
        const {id, color, precio, stock, imagen} = remera;
        contenedorCatalogo.innerHTML += `
            <section class="card">
                <img src="${imagen}" class="card-img-top" alt="Remera ${color}">
                <div class="card-body">
                    <h4 class="card-title">Remera ${color}</h4>
                    <p class="precio">Precio: $${precio}</p>
                    <p class="stock">Stock: ${stock}</p>
                    <button class="comprar" data-id="${id}">Comprar</button>
                </div>
            </section>
        `;

    }
}

function renderizarCarrito(lista) {
    contenedorCarrito.innerHTML = "";

    if (lista.length === 0) {
        contenedorCarrito.innerHTML = `<p class="vacio">Todavía no compraste nada</p>`;
        return;
    }

    lista.forEach((remera, indice) => {
        contenedorCarrito.innerHTML += `
            <p>Remera ${remera.color} - $${remera.precio}
            <button class="eliminar" data-indice="${indice}">Eliminar</button></p>
        `;
    });

    const total = lista.reduce((acc, remera) => acc + remera.precio, 0);
    contenedorCarrito.innerHTML += `<p class="total">Total: $${total}</p>`;
}

function comprarRemera(id) {
    const remeraComprada = productos.find((remera) => remera.id === id);

    if (remeraComprada?.stock > 0) {
        remeraComprada.stock--;
        carrito.push(remeraComprada);
        guardarDatos();
        renderizarProductos(productos);
        renderizarCarrito(carrito);

        const aviso = remeraComprada.stock === 0 ? `<p class ="error"> No quedan unidades de color ${remeraComprada.color}</p>`:
        remeraComprada.stock <= stockBajo ? `<p class ="error"> Quedan pocas unidades de la remera ${remeraComprada.color}</p>`: "";

        contenedorMensajes.innerHTML = `<p class="exito">Agregaste una remera ${remeraComprada.color} al carrito. Precio: $${remeraComprada.precio}. Stock restante: ${remeraComprada.stock}. </p>
        ${aviso}`;
    } else {
        contenedorMensajes.innerHTML = `<p class="error">No hay stock disponible para esa remera.</p>`;
    }
}

function eliminarDelCarrito(indice) {
    const indiceRemover = Number(indice);
    const remeraEliminada = carrito.splice(indiceRemover, 1)[0];

    if (remeraEliminada) {
        const remeraCatalogo = productos.find((remera) => remera.id === remeraEliminada.id);
        remeraCatalogo.stock++;
        guardarDatos();
        renderizarProductos(productos);
        renderizarCarrito(carrito);
        contenedorMensajes.innerHTML = `<p class="eliminada">Eliminaste una remera ${remeraEliminada.color}</p>`;
    }
}

contenedorCatalogo.addEventListener("click", (evento) => {
    if (evento.target.classList.contains("comprar")) {
        comprarRemera(evento.target.dataset.id);
    }
});

contenedorCarrito.addEventListener("click", (evento) => {
    if (evento.target.classList.contains("eliminar")) {
        eliminarDelCarrito(evento.target.dataset.indice);
    }
});

const buscadorTeclado = document.getElementById("buscador");

buscadorTeclado.addEventListener("input", (event) => {
    const texto = event.target.value.trim().toLowerCase();
    const productosBuscados = productos.filter((remera) => remera.color.toLowerCase().includes(texto));

    if (productosBuscados.length === 0) {
        contenedorCatalogo.innerHTML = `<p class="inexistente">No trabajamos ese color</p>`;
    } else {
        renderizarProductos(productosBuscados);
    }
});

const inputColor = document.getElementById("color");
const inputStock = document.getElementById("stock");
const inputPrecio = document.getElementById("precio");
const botonAgregar = document.getElementById("btn-agregar");

botonAgregar.addEventListener("click", () => {
    const color = inputColor.value.trim();
    const stock = Number(inputStock.value);
    const precio = Number(inputPrecio.value);
    if (stock <= 0 || precio <= 0) {
        contenedorMensajes.innerHTML = `<p class = "error">El stock y el precio tienen que ser números mayores a cero.</p>`;
        return;
    }
    if (color === "") {
        contenedorMensajes.innerHTML = `<p class = "error">El campo color no puede estar vacío.</p>`;
        return;
    }
    let colorExistente = productos.some ((remera) => remera.color.toLowerCase() === color.toLowerCase());
    if (colorExistente) {
        contenedorMensajes.innerHTML = `<p class = "error">El color ya existe.</p>`;
        return;}
        
    const remeraNueva = new Producto("remera" + color, color, stock, precio, "imagenes/remera-negra.jpeg");
    productos.push(remeraNueva);
    guardarDatos()

    renderizarProductos(productos);
    contenedorMensajes.innerHTML = `<p class = "exito">Producto agregado con éxito.</p>`;
    inputColor.value = "";
    inputPrecio.value ="";
    inputStock.value ="";
});

renderizarProductos(productos);
renderizarCarrito(carrito);