import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import BrandIcon from './BrandIcon';
import ThemeToggle from './ThemeToggle';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getNavClass = ({ isActive }) => (isActive ? 'nav-link active' : 'nav-link');

  return (
    <header className="site-header">
      <div className="container header-inner">
        <div className="header-left">
          <Link to="/" className="brand-logo">
            <span className="brand-icon-accent">
              <BrandIcon />
            </span>
            <span>Rạp Việt</span>
          </Link>

          <nav className="main-nav" aria-label="Điều hướng chính">
            <NavLink to="/" end className={getNavClass}>
              Lịch chiếu
            </NavLink>
            {user && (
              <NavLink to="/my-bookings" className={getNavClass}>
                Vé của tôi
              </NavLink>
            )}
            {user?.role === 'admin' && (
              <NavLink to="/admin/movies" className={getNavClass}>
                Quản trị
              </NavLink>
            )}
          </nav>
        </div>

        <div className="header-actions">
          <ThemeToggle />
          {user ? (
            <button type="button" className="header-auth-btn" onClick={handleLogout}>
              Đăng xuất
            </button>
          ) : (
            <NavLink to="/login" className="header-auth-btn">
              Đăng nhập
            </NavLink>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
