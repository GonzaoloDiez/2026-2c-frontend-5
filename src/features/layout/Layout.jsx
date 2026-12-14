import { useLayoutEffect, useReducer, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from '../../components/headers/Navbar.jsx'
import Footer from '../../components/footers/Footer.jsx'
import './Layout.css'

const Layout = () => {
    const { pathname } = useLocation()
    const [versionBandejas, actualizarBandejas] = useReducer((version) => version + 1, 0)
    const marco = useRef(null)

    useLayoutEffect(() => {
        const contenedor = marco.current
        const barra = contenedor.querySelector('.MuiAppBar-root')
        const medir = () => contenedor.style.setProperty('--alto-barra', barra.offsetHeight + 'px')
        medir()
        if (typeof ResizeObserver === 'undefined') return
        const observer = new ResizeObserver(medir)
        observer.observe(barra)
        return () => observer.disconnect()
    }, [])

    useLayoutEffect(() => {
        document.documentElement.scrollTop = 0
    }, [pathname])

    return (
        <div ref={marco} className={pathname === '/' ? 'app-shell home-shell' : 'app-shell'}>
            <a className="skip-link" href="#contenido">Saltar al contenido</a>
            <Navbar versionBandejas={versionBandejas} />
            <main id="contenido" tabIndex="-1"><Outlet context={{ actualizarBandejas }} /></main>
            <Footer />
        </div>
    )
}

export default Layout
