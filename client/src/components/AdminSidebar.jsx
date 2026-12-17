import { NavLink } from 'react-router-dom';

const AdminSidebar = () => {
  const getLinkClass = ({ isActive }) =>
    isActive ? 'admin-nav-link active' : 'admin-nav-link';

  return (
    <aside className="admin-sidebar">
      <h2 className="admin-sidebar-title">Quản trị rạp</h2>
      <nav className="admin-nav" aria-label="Điều hướng quản trị">
        <NavLink to="/admin/movies" className={getLinkClass}>
          Phim
        </NavLink>
        <NavLink to="/admin/showtimes" className={getLinkClass}>
          Suất chiếu
        </NavLink>
        <NavLink to="/admin/stats" className={getLinkClass}>
          Doanh thu
        </NavLink>
      </nav>
    </aside>
  );
};

export default AdminSidebar;
