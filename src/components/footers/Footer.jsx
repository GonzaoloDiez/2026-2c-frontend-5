import { Link } from 'react-router-dom'
import './Footer.css'

const Footer = () => {
    return(
        <footer className="site-footer">
        <div className="container">
            <Link className="brand" to="/">
            <span className="brand-mark" aria-hidden="true">&lt;/&gt;</span>
            <span>Código a Voluntad</span>
            </Link>
            <p>Proyecto de código abierto de la UTN FRBA.</p>
            <p>Hecho para que el conocimiento circule.</p>
        </div>
        </footer>
    )
}

export default Footer