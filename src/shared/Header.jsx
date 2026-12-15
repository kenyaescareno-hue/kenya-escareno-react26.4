import { useAuth } from '../contexts/AuthContext.jsx';
import { useNavigate } from 'react-router';
import Navigation from './Navigation.jsx';

function Header() {
const { isAuthenticated, logout } = useAuth();
const navigate = useNavigate();

const handleLogout = async () => {
  await logout();
  navigate('/login', { replace: true });
};

return (
  <header>
    <h1>Todo App</h1>
    <Navigation />

    {isAuthenticated && (
      <button type="button" onClick={handleLogout}>
        Log Out
      </button>
    )}
  </header>
);
}

export default Header;
