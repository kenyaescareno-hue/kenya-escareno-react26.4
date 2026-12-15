import './App.css';
import Header from './shared/Header.jsx';
import { Routes, Route, Navigate } from 'react-router';
import AboutPage from './pages/AboutPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RequireAuth from './components/RequireAuth.jsx';
import TodosPage from './pages/TodosPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';

function App() {

  return (
    <div>
      <Header />

<Routes>
<Route path="/" element={<Navigate to="/todos" replace />} />
<Route path="/about" element={<AboutPage />} />
<Route path="/login" element={<LoginPage />} />
<Route
  path="/todos"
  element={
    <RequireAuth>
      <TodosPage />
    </RequireAuth>
  }
/>
<Route
  path="/profile"
  element={
    <RequireAuth>
      <ProfilePage />
    </RequireAuth>
  }
/>
<Route path="*" element={<NotFoundPage />} />
</Routes>
    </div>
  );
}

export default App;
