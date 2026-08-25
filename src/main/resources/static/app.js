const API = '/api/productos';

const form = document.getElementById('producto-form');
const idInput = document.getElementById('producto-id');
const nombreInput = document.getElementById('nombre');
const descripcionInput = document.getElementById('descripcion');
const precioInput = document.getElementById('precio');
const stockInput = document.getElementById('stock');
const formTitle = document.getElementById('form-title');
const btnCancelar = document.getElementById('btn-cancelar');
const tbody = document.querySelector('#tabla-productos tbody');
const mensaje = document.getElementById('mensaje');
const buscarInput = document.getElementById('buscar');

function mostrarMensaje(texto, error = false) {
    mensaje.textContent = texto;
    mensaje.style.color = error ? '#dc2626' : '#6b7280';
}

function fmtPrecio(v) {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(v);
}

function escapar(texto) {
    const div = document.createElement('div');
    div.textContent = texto;
    return div.innerHTML;
}

async function cargarProductos(nombre = '') {
    try {
        const url = nombre ? `${API}?nombre=${encodeURIComponent(nombre)}` : API;
        const res = await fetch(url);
        const datos = await res.json();
        tbody.innerHTML = '';
        if (datos.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5">No hay productos.</td></tr>';
            return;
        }
        datos.forEach(p => {
            const tr = document.createElement('tr');
            const stockClass = p.stock === 0 ? 'stock-bajo' : '';
            tr.innerHTML = `
                <td>${escapar(p.nombre)}</td>
                <td>${escapar(p.descripcion || '')}</td>
                <td>${fmtPrecio(p.precio)}</td>
                <td class="${stockClass}">${p.stock}</td>
                <td>
                    <button class="btn-in" data-id="${p.id}" data-acc="in">+ Entrada</button>
                    <button class="btn-out" data-id="${p.id}" data-acc="out">- Salida</button>
                    <button class="btn-edit" data-id="${p.id}" data-acc="edit">Editar</button>
                    <button class="btn-delete" data-id="${p.id}" data-acc="del">Eliminar</button>
                </td>`;
            tbody.appendChild(tr);
        });
    } catch (e) {
        mostrarMensaje('Error al cargar productos.', true);
    }
}

function resetForm() {
    form.reset();
    idInput.value = '';
    formTitle.textContent = 'Nuevo producto';
    btnCancelar.style.display = 'none';
}

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = idInput.value;
    const payload = {
        nombre: nombreInput.value,
        descripcion: descripcionInput.value,
        precio: parseFloat(precioInput.value),
        stock: parseInt(stockInput.value, 10)
    };
    try {
        let res;
        if (id) {
            res = await fetch(`${API}/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
        } else {
            res = await fetch(API, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
        }
        if (!res.ok) throw new Error('Falló la operación');
        mostrarMensaje(id ? 'Producto actualizado.' : 'Producto creado.');
        resetForm();
        cargarProductos();
    } catch (e) {
        mostrarMensaje(e.message, true);
    }
});

btnCancelar.addEventListener('click', resetForm);

tbody.addEventListener('click', async (e) => {
    const id = e.target.dataset.id;
    const acc = e.target.dataset.acc;
    if (!id || !acc) return;

    if (acc === 'del') {
        if (confirm('¿Eliminar este producto?')) {
            await fetch(`${API}/${id}`, { method: 'DELETE' });
            cargarProductos();
        }
    } else if (acc === 'edit') {
        const res = await fetch(`${API}/${id}`);
        const p = await res.json();
        idInput.value = p.id;
        nombreInput.value = p.nombre;
        descripcionInput.value = p.descripcion || '';
        precioInput.value = p.precio;
        stockInput.value = p.stock;
        formTitle.textContent = 'Editar producto';
        btnCancelar.style.display = 'inline-block';
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (acc === 'in' || acc === 'out') {
        const cantidad = parseInt(prompt(`Cantidad a ${acc === 'in' ? 'ingresar' : 'retirar'}:`), 10);
        if (!cantidad || cantidad <= 0) return;
        try {
            const res = await fetch(`${API}/${id}/${acc === 'in' ? 'entrada' : 'salida'}?cantidad=${cantidad}`, {
                method: 'POST'
            });
            if (!res.ok) {
                const err = await res.text();
                throw new Error('No se pudo aplicar el movimiento');
            }
            cargarProductos();
        } catch (e) {
            mostrarMensaje(e.message, true);
        }
    }
});

document.getElementById('btn-buscar').addEventListener('click', () => cargarProductos(buscarInput.value));
document.getElementById('btn-todos').addEventListener('click', () => { buscarInput.value = ''; cargarProductos(); });
buscarInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') cargarProductos(buscarInput.value); });

cargarProductos();
