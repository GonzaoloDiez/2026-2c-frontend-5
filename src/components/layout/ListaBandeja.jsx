import { Skeleton, Stack } from '@mui/material'
import PageState from './PageState.jsx'

export default function ListaBandeja({ etiqueta, enviados = false, altoCarga = 140, children, ...estado }) {
    return (
        <section className={enviados ? 'inbox-list sent' : 'inbox-list'} aria-label={etiqueta} tabIndex={0}>
            <PageState {...estado} skeleton={<Skeleton variant="rounded" height={altoCarga} />}>
                <Stack spacing={2}>{children}</Stack>
            </PageState>
        </section>
    )
}
