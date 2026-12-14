import { Link } from 'react-router';
function NotFoundPage() {
  return (
    <main>
      <h1>404 - Page Not Found</h1>
      <p>Sorry, the page you are looking for does not exist.</p>
<nav>
  <p><Link to="/">Home</Link></p>
  <p><Link to="/about">About</Link></p>
  <p><Link to="/login">Login</Link></p>
</nav>   
 </main>
  );
}

export default NotFoundPage;
