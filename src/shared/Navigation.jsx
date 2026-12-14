import { NavLink } from 'react-router';
import { useAuth } from '../contexts/AuthContext.jsx';

function Navigation() {
  const { isAuthenticated } = useAuth();

  const getNavLinkStyle = ({ isActive }) => ({
    fontWeight: isActive ? 'bold' : 'normal',
    textDecoration: isActive ? 'underline' : 'none',
  });

  return (
    <nav>
      <ul style={{
        listStyle: 'none',
        display: 'flex',
        gap: '1rem',
        padding: 0,
      }}>
        <li>
          <NavLink to="/" style={getNavLinkStyle}>
            Home
          </NavLink>
        </li>

        <li>
          <NavLink to="/about" style={getNavLinkStyle}>
            About
          </NavLink>
        </li>

        {isAuthenticated ? (
          <>
            <li>
              <NavLink to="/todos" style={getNavLinkStyle}>
                Todos
              </NavLink>
            </li>
            <li>
              <NavLink to="/profile" style={getNavLinkStyle}>
                Profile
              </NavLink>
            </li>
          </>
        ) : (
          <li>
            <NavLink to="/login" style={getNavLinkStyle}>
              Login
            </NavLink>
          </li>
        )}
      </ul>
    </nav>
  );
}

export default Navigation;
