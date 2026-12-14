import { useAuth } from '../contexts/AuthContext.jsx';

function Header() {
  const { isAuthenticated, logout } = useAuth();

  return (
    <header>
      <h1>Todo App</h1>
      {isAuthenticated && (
        <button type="button" onClick={logout}>
          Log Out
        </button>
      )}
    </header>
  );
}

export default Header;
