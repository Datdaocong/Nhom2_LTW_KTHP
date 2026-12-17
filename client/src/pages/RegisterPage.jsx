import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AlertMessage from '../components/AlertMessage';
import FormField from '../components/FormField';
import { useAuth } from '../context/AuthContext';

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const nextErrors = {};
    if (!formData.name.trim()) {
      nextErrors.name = 'Vui lòng nhập họ tên';
    }
    if (!formData.email.trim()) {
      nextErrors.email = 'Vui lòng nhập email';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      nextErrors.email = 'Email không đúng định dạng';
    }
    if (!formData.password) {
      nextErrors.password = 'Vui lòng nhập mật khẩu';
    } else if (formData.password.length < 6) {
      nextErrors.password = 'Mật khẩu phải có ít nhất 6 ký tự';
    }
    if (formData.confirmPassword !== formData.password) {
      nextErrors.confirmPassword = 'Mật khẩu nhập lại không khớp';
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
      await register(formData.name.trim(), formData.email.trim(), formData.password);
      navigate('/', { replace: true });
    } catch (err) {
      setApiError(err.message || 'Đăng ký thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="container auth-container">
      <div className="auth-card">
        <h1>Đăng ký</h1>

        <AlertMessage type="error" message={apiError} onClose={() => setApiError('')} />

        <form onSubmit={handleSubmit} noValidate>
          <FormField id="register-name" label="Họ tên" error={errors.name}>
            <input
              id="register-name"
              name="name"
              type="text"
              className="form-input"
              value={formData.name}
              onChange={handleChange}
            />
          </FormField>

          <FormField id="register-email" label="Email" error={errors.email}>
            <input
              id="register-email"
              name="email"
              type="email"
              className="form-input"
              value={formData.email}
              onChange={handleChange}
            />
          </FormField>

          <FormField
            id="register-password"
            label="Mật khẩu"
            hint="Ít nhất 6 ký tự"
            error={errors.password}
          >
            <input
              id="register-password"
              name="password"
              type="password"
              className="form-input"
              value={formData.password}
              onChange={handleChange}
            />
          </FormField>

          <FormField
            id="register-confirm"
            label="Nhập lại mật khẩu"
            error={errors.confirmPassword}
          >
            <input
              id="register-confirm"
              name="confirmPassword"
              type="password"
              className="form-input"
              value={formData.confirmPassword}
              onChange={handleChange}
            />
          </FormField>

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Đang đăng ký...' : 'Đăng ký'}
          </button>
        </form>

        <p className="auth-footer">
          Đã có tài khoản?{' '}
          <Link to="/login" className="accent-link">
            Đăng nhập
          </Link>
        </p>
      </div>
    </section>
  );
};

export default RegisterPage;
