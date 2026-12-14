import { Autocomplete, Box, CircularProgress, FormControl, FormLabel, TextField, createFilterOptions } from '@mui/material'
import CampoTexto from '../../components/forms/CampoTexto.jsx'
import FormSection from '../../components/forms/FormSection.jsx'
import { useUbicaciones } from '../../hooks/useUbicaciones.js'
import { TIPOS_COLECTIVO, TIPOS_UBICACION, tipoDeUbicacion } from './registro.js'

// Dos columnas en escritorio, una en el celular
const columnas = { display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2.5 }

// Son ~4000 localidades: se busca también por provincia y se muestran las primeras 50.
const filtrarLocalidades = createFilterOptions({
    limit: 50,
    stringify: (localidad) => `${localidad.nombre} ${localidad.provincia}`
})

// Ciudad o barrio: sugiere las localidades precargadas, pero acepta texto libre
// (si el listado no se pudo cargar, el back valida igual).
const CampoLocalidad = ({ valor, onCambio, error, localidades }) => (
    <Autocomplete
        freeSolo
        options={localidades.lista}
        filterOptions={filtrarLocalidades}
        getOptionLabel={(opcion) => (typeof opcion === 'string' ? opcion : opcion.nombre)}
        renderOption={({ key, ...props }, opcion) => (
            <li key={key} {...props}>
                {opcion.nombre}
                <Box component="span" sx={{ color: 'text.secondary', ml: 1 }}>({opcion.provincia})</Box>
            </li>
        )}
        loading={localidades.cargando}
        loadingText="Cargando localidades…"
        noOptionsText="Sin coincidencias: podés escribirla igual."
        inputValue={valor}
        onInputChange={(evento, texto) => onCambio('ubicacionTexto', texto)}
        value={null}
        onChange={(evento, opcion) => {
            if (opcion) onCambio('ubicacionTexto', typeof opcion === 'string' ? opcion : opcion.nombre)
        }}
        renderInput={(params) => (
            <TextField
                {...params}
                label="Ciudad o barrio"
                name="ubicacionTexto"
                required
                error={Boolean(error)}
                helperText={
                    error ||
                    (localidades.error
                        ? 'No pudimos cargar el listado de localidades: escribila igual.'
                        : 'Empezá a escribir y elegí una de la lista.')
                }
                slotProps={{
                    ...params.slotProps,
                    htmlInput: {
                        ...params.slotProps.htmlInput,
                        'aria-invalid': error ? true : undefined,
                        autoComplete: 'address-level2'
                    },
                    input: {
                        ...params.slotProps.input,
                        endAdornment: (
                            <>
                                {localidades.cargando && <CircularProgress size={18} aria-hidden="true" />}
                                {params.slotProps.input.endAdornment}
                            </>
                        )
                    }
                }}
            />
        )}
    />
)

const PasoDatosColectivo = ({ datos, errores, onCambio, aviso, children, ubicacionOpcional = true }) => {
    const cambiar = (evento) => onCambio(evento.target.name, evento.target.value)
    const tipoUbicacion = tipoDeUbicacion(datos.ubicacionTipo)
    const { provincias, localidades } = useUbicaciones({ conLocalidades: tipoUbicacion?.valor === 'CIUDAD_BARRIO' })

    // Al cambiar el tipo de ubicación, el texto anterior deja de tener sentido.
    const cambiarTipoUbicacion = (evento) => {
        onCambio('ubicacionTipo', evento.target.value)
        onCambio('ubicacionTexto', '')
    }

    return (
        <FormSection titulo="Datos del colectivo">
            {aviso}

            <Box sx={columnas}>
                <CampoTexto
                    etiqueta="Nombre del colectivo"
                    nombre="nombre"
                    valor={datos.nombre}
                    onChange={cambiar}
                    error={errores.nombre}
                    requerido
                    autoComplete="organization"
                />
                <CampoTexto
                    como="select"
                    etiqueta="Tipo de colectivo"
                    nombre="tipo"
                    valor={datos.tipo}
                    onChange={cambiar}
                    error={errores.tipo}
                    requerido
                >
                    <option value="">Elegí una opción</option>
                    {TIPOS_COLECTIVO.map((tipo) => (
                        <option key={tipo.valor} value={tipo.valor}>{tipo.etiqueta}</option>
                    ))}
                </CampoTexto>
            </Box>

            <CampoTexto
                como="textarea"
                etiqueta="¿A qué se dedica?"
                nombre="descripcion"
                valor={datos.descripcion}
                onChange={cambiar}
                error={errores.descripcion}
                ayuda="Una descripción breve: la ven las colaboradoras en sus proyectos."
                requerido
                rows={3}
            />

            {/* Subgrupo con su propia leyenda (se sigue anunciando como grupo) */}
            <FormControl component="fieldset" variant="standard" fullWidth>
                <FormLabel component="legend" sx={{ mb: 2 }}>
                    {ubicacionOpcional ? 'Ubicación (opcional)' : 'Ubicación'}
                </FormLabel>
                <Box sx={columnas}>
                    <CampoTexto
                        como="select"
                        etiqueta="¿Dónde trabaja?"
                        nombre="ubicacionTipo"
                        valor={datos.ubicacionTipo}
                        onChange={cambiarTipoUbicacion}
                    >
                        {ubicacionOpcional && <option value="">Sin indicar</option>}
                        {TIPOS_UBICACION.map((tipo) => (
                            <option key={tipo.valor} value={tipo.valor}>{tipo.etiqueta}</option>
                        ))}
                    </CampoTexto>

                    {tipoUbicacion?.valor === 'PROVINCIA' && (
                        <CampoTexto
                            como="select"
                            etiqueta="Provincia"
                            nombre="ubicacionTexto"
                            valor={datos.ubicacionTexto}
                            onChange={cambiar}
                            error={errores.ubicacionTexto}
                            requerido
                        >
                            <option value="">Elegí una provincia</option>
                            {provincias.map((provincia) => (
                                <option key={provincia} value={provincia}>{provincia}</option>
                            ))}
                        </CampoTexto>
                    )}
                    {tipoUbicacion?.valor === 'CIUDAD_BARRIO' && (
                        <CampoLocalidad
                            valor={datos.ubicacionTexto}
                            onCambio={onCambio}
                            error={errores.ubicacionTexto}
                            localidades={localidades}
                        />
                    )}
                </Box>
            </FormControl>
            {children}
        </FormSection>
    )
}

export default PasoDatosColectivo
