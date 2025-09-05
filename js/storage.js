const STORAGE_KEY = "registros";

function guardarEnStorage(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function obtenerDelStorage() {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

function eliminarDelStorage(id) {
  let registros = obtenerDelStorage();
  registros = registros.filter(registro => registro.id !== id);
  guardarEnStorage(registros);
}

function actualizarEnStorage(id, newData) {
  let registros = obtenerDelStorage();
  registros = registros.map(registro => {
    if (registro.id === id) {
      return { ...registro, ...newData }; // Mezcla los datos nuevos con los existentes
    }
    return registro;
  });
  guardarEnStorage(registros);
}

function generarIdUnico() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}
