import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Box, Button } from '@mui/material'
import ConfirmDialog from '../../components/feedback/ConfirmDialog.jsx'
import { useSesion } from '../../context/SesionContext.jsx'
import { darDeBajaMiCuenta } from '../../services/perfilService.js'

export default function BajaDeCuenta({ usuario, disabled = false }) {
    const [confirmando, setConfirmando] = useState(false)
    const { cerrarSesion } = useSesion()
    const navegar = useNavigate()

    const confirmar = async () => {
        await darDeBajaMiCuenta(usuario)
        cerrarSesion('Tu cuenta se dio de baja.')
        navegar('/login', { replace: true })
    }

    return (
        <Box sx={{ textAlign: 'right' }}>
            <Button variant="outlined" color="error" disabled={disabled} onClick={() => setConfirmando(true)}>
                Dar de baja mi cuenta
            </Button>
            {confirmando && (
                <ConfirmDialog titulo="¿Dar de baja tu cuenta?" textoConfirmar="Confirmar baja"
                    onConfirmar={confirmar} onCancelar={() => setConfirmando(false)}>
                    La baja es permanente y se cerrará tu sesión. {usuario.rol === 'COLECTIVO'
                        ? 'Todos tus proyectos deben estar finalizados o eliminados. Las postulaciones pendientes se cancelarán y las colaboraciones activas finalizarán.'
                        : 'Tus postulaciones pendientes se cancelarán y tus colaboraciones activas finalizarán. Los colectivos verán el motivo y se liberarán los cupos.'}
                </ConfirmDialog>
            )}
        </Box>
    )
}
