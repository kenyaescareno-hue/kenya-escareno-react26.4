import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import TextInputWithLabel from '../shared/TextInputWithLabel.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [isLoggingOn, setIsLoggingOn] = useState(false);

  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/todos';

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  const handleLogon = async (event) => {
    event.preventDefault();
    setAuthError('');
    setIsLoggingOn(true);

    const result = await login(email, password);

    if (result.success) {
      navigate(from, { replace: true });
    } else {
      setAuthError(result.error);
    }

    setIsLoggingOn(false);
  };

  return (
    <main>
      <h1>Log In</h1>

      {authError && <p role="alert">{authError}</p>}

      <form onSubmit={handleLogon}>
        <TextInputWithLabel
          elementId="email"
          labelText="Email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          maxLength={254}
	  required
        />

        <TextInputWithLabel
          elementId="password"
          labelText="Password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          type="password"
          maxLength={128}
	  required
        />

        <button type="submit" disabled={isLoggingOn}>
          {isLoggingOn ? 'Logging in...' : 'Log In'}
        </button>
      </form>
    </main>
  );
}

export default LoginPage;

