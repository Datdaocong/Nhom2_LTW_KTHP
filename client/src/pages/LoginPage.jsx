import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AlertMessage from '../components/AlertMessage';
import FormField from '../components/FormField';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const nextErrors = {};
    if (!formData.email.trim()) {
      nextErrors.email = 'Vui lòng nhập email';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      nextErrors.email = 'Email không đúng định dạng';
    }
    if (!formData.password) {
      nextErrors.password = 'Vui lòng nhập mật khẩu';
    }
    return nextErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    setApiError('');

    try {
      const user = await login(formData.email.trim(), formData.password);
      if (user.role === 'admin' && redirectTo === '/') {
        navigate('/admin/movies', { replace: true });
      } else {
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      setApiError(err.message || 'Đăng nhập thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="container auth-container">
      <div className="auth-card">
        <h1>Đăng nhập</h1>

        <AlertMessage type="error" message={apiError} onClose={() => setApiError('')} />

        <form onSubmit={handleSubmit} noValidate>
          <FormField id="login-email" label="Email" error={errors.email}>
            <input
              id="login-email"
              name="email"
              type="email"
              className="form-input"
              value={formData.email}
              onChange={handleChange}
            />
          </FormField>

          <FormField id="login-password" label="Mật khẩu" error={errors.password}>
            <input
              id="login-password"
              name="password"
              type="password"
              className="form-input"
              value={formData.password}
              onChange={handleChange}
            />
          </FormField>

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </button>
        </form>

        <p className="auth-footer">
          Chưa có tài khoản?{' '}
          <Link to="/register" className="accent-link">
            Đăng ký
          </Link>
        </p>
      </div>
    </section>
  );
};

export default LoginPage;
