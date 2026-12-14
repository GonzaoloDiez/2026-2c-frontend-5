import { useCallback } from 'react'
import { Box, Button, Link, Typography } from '@mui/material'
import { useSesion } from '../../context/SesionContext.jsx'
import { useAsync } from '../../hooks/useAsync'
import { obtenerContacto } from '../../services/colaboradorasService'

function DatosDeContacto({ contacto }) {
    if (!contacto?.mail && !contacto?.numeroTelefono) return 'Todavía no cargó datos de contacto.'
    return (
        <Box component="dl" sx={{
            m: 0, display: 'flex', flexWrap: 'wrap', gap: '4px 24px',
            '& > div': { display: 'flex', flexWrap: 'wrap', columnGap: 0.75, alignItems: 'baseline' },
            '& dd': { m: 0, overflowWrap: 'anywhere' },
        }}>
            {contacto.mail && (
                <div>
                    <Typography component="dt" variant="body2" color="text.secondary">Mail</Typography>
                    <dd><Link href={`mailto:${contacto.mail}`}>{contacto.mail}</Link></dd>
                </div>
            )}
            {contacto.numeroTelefono && (
                <div>
                    <Typography component="dt" variant="body2" color="text.secondary">Teléfono</Typography>
                    <dd><Link href={`tel:${contacto.numeroTelefono.replace(/[^+\d]/g, '')}`}>{contacto.numeroTelefono}</Link></dd>
                </div>
            )}
        </Box>
    )
}

function ConsultarContacto({ id }) {
    const cargar = useCallback(() => obtenerContacto(id), [id])
    const { data, loading, error, reload } = useAsync(cargar)
    if (loading) return 'Cargando datos de contacto…'
    if (error?.status === 403) return 'No tenés acceso a los datos de contacto.'
    if (error) return <>No pudimos cargar los datos de contacto. <Button size="small" onClick={reload}>Reintentar</Button></>
    return <DatosDeContacto contacto={data} />
}

export default function ContactInfo({ colaboradora }) {
    const { usuario } = useSesion()
    const propia = usuario?.rol === 'COLABORADOR' && usuario.colaboradorId === colaboradora.id
    let contenido = 'Ingresá con tu cuenta para consultar los datos de contacto.'
    if (propia && 'contacto' in colaboradora) {
        contenido = <DatosDeContacto contacto={colaboradora.contacto} />
    } else if (propia || usuario?.rol === 'COLECTIVO') {
        contenido = <ConsultarContacto id={colaboradora.id} />
    } else if (usuario) {
        contenido = 'No tenés acceso a los datos de contacto.'
    }
    return (
        <Box component="section" aria-label="Contacto">
            <Typography variant="subtitle2" component="h2" gutterBottom>Contacto</Typography>
            <Box aria-live="polite">{contenido}</Box>
        </Box>
    )
}
