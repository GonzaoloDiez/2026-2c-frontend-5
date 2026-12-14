// Reglas sobre las colaboradoras que devuelve el back.

// Nombre para mostrar: el de fantasía si tiene; si no, nombre y apellido.
// (El back exige al menos una forma de identificarse; la URL de Git no viene en las colaboraciones.)
export function nombreDeColaboradora(colaboradora) {
    if (colaboradora.nombreFantasia) return colaboradora.nombreFantasia
    const completo = [colaboradora.nombre, colaboradora.apellido].filter(Boolean).join(' ')
    return completo || colaboradora.urlPerfilGit || 'Colaboradora'
}
