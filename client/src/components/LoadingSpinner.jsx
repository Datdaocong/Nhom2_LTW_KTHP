const LoadingSpinner = ({ text = 'Đang tải dữ liệu...' }) => {
  return (
    <div className="loading-box" role="status">
      <div className="spinner" />
      <span>{text}</span>
    </div>
  );
};

export default LoadingSpinner;
