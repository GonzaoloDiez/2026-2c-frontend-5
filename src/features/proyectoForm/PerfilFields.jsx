import { Box, Button, Checkbox, FormControlLabel, TextField } from '@mui/material'
import CampoTexto from '../../components/forms/CampoTexto.jsx'
import GrupoOpciones from '../../components/forms/GrupoOpciones.jsx'
import FormSection from '../../components/forms/FormSection.jsx'
import { COMPROMISOS, MODALIDADES } from '../../utils/etiquetas'
import { hoy } from './proyectoForm'

const enDosColumnas = { display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2.5 }

// Campos de UN perfil del proyecto.
// - errores: los del formulario; los de este perfil son "perfiles.<indice>.<campo>"
// - onCambio(campo, valor); onQuitar: si se puede sacar (siempre queda al menos uno)
// - habilidades: opciones del catálogo ({ valor, etiqueta })
const PerfilFields = ({ perfil, indice, errores, onCambio, onQuitar, habilidades }) => {
    const error = (campo) => errores[`perfiles.${indice}.${campo}`]
    const nombre = (campo) => `perfiles.${indice}.${campo}`
    const texto = (campo) => (evento) => onCambio(campo, evento.target.value)

    return (
        <FormSection titulo={`Perfil ${indice + 1}`}>
            <CampoTexto como="textarea" etiqueta="Descripción del perfil" nombre={nombre('descripcion')} valor={perfil.descripcion} onChange={texto('descripcion')} error={error('descripcion')} requerido minRows={2} />

            <GrupoOpciones leyenda="Habilidades requeridas" nombre={nombre('requeridas')} opciones={habilidades} seleccionadas={perfil.requeridas} onChange={(lista) => onCambio('requeridas', lista)} error={error('requeridas')} requerido ayuda="Para postularse hay que tenerlas todas." />
            <GrupoOpciones leyenda="Habilidades opcionales" nombre={nombre('opcionales')} opciones={habilidades} seleccionadas={perfil.opcionales} onChange={(lista) => onCambio('opcionales', lista)} error={error('opcionales')} />

            <Box sx={enDosColumnas}>
                <CampoTexto etiqueta="Horas de compromiso" nombre={nombre('cantidad')} tipo="number" inputMode="numeric" valor={perfil.cantidad} onChange={texto('cantidad')} error={error('cantidad')} requerido />
                <CampoTexto como="select" etiqueta="Unidad" nombre={nombre('tipo')} valor={perfil.tipo} onChange={texto('tipo')}>
                    {COMPROMISOS.map((opcion) => <option key={opcion.valor} value={opcion.valor}>{opcion.etiqueta}</option>)}
                </CampoTexto>
            </Box>

            <GrupoOpciones leyenda="Modalidades" nombre={nombre('modalidades')} opciones={MODALIDADES} seleccionadas={perfil.modalidades} onChange={(lista) => onCambio('modalidades', lista)} error={error('modalidades')} requerido enFila />

            <CampoTexto etiqueta="Cantidad máxima de colaboraciones (opcional)" nombre={nombre('limite')} tipo="number" inputMode="numeric" valor={perfil.limite} onChange={texto('limite')} error={error('limite')} ayuda="Vacío = sin límite." />

            <Box sx={enDosColumnas}>
                <FormControlLabel
                    control={<Checkbox checked={perfil.busquedaAbierta} onChange={(evento) => onCambio('busquedaAbierta', evento.target.checked)} />}
                    label="Búsqueda abierta (recibe postulaciones)"
                />
                {/* TextField directo: la fecha necesita la etiqueta siempre arriba (shrink) */}
                <TextField
                    label="Fecha de cierre (opcional)"
                    type="date"
                    name={nombre('abiertaHasta')}
                    value={perfil.abiertaHasta}
                    onChange={texto('abiertaHasta')}
                    error={Boolean(error('abiertaHasta'))}
                    helperText={error('abiertaHasta') || 'Vacía = sin fecha de cierre.'}
                    fullWidth
                    slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: hoy(), 'aria-invalid': error('abiertaHasta') ? true : undefined } }}
                />
            </Box>

            {onQuitar && (
                <Box>
                    <Button color="error" onClick={onQuitar}>Quitar el perfil {indice + 1}</Button>
                </Box>
            )}
        </FormSection>
    )
}

export default PerfilFields
