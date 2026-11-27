import Header from '../../components/Header/Header';
import { getUsuarioActual } from '../../utils/session';
import './Profile.css';

// Perfil de la persona usuaria (por ahora con el usuario fijo, hasta que haya sesiones)
function Profile() {
    const usuario = getUsuarioActual();

    return (
        <>
            <Header titulo="Perfil" />
            <div className="content">
                <div className="perfil tarjeta">
                    <p><strong>Nombre:</strong> {usuario.name}</p>
                    <p><strong>Email:</strong> {usuario.email}</p>
                    <p><strong>Rol:</strong> {usuario.role}</p>
                </div>
            </div>
        </>
    );
}

export default Profile;
