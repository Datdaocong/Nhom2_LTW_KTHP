const FormField = ({
  id,
  label,
  error,
  hint,
  children,
  required = false
}) => {
  return (
    <div className="form-field">
      {label && (
        <label htmlFor={id} className="form-label">
          {label}
          {required && <span className="required-mark"> *</span>}
        </label>
      )}
      {children}
      {hint && <p className="form-hint">{hint}</p>}
      {error && <p className="form-error">{error}</p>}
    </div>
  );
};

export default FormField;
