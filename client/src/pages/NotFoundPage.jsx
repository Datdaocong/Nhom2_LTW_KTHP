import { Link } from 'react-router-dom';

const NotFoundPage = () => {
  return (
    <section className="container not-found-page">
      <h1>Không tìm thấy trang</h1>
      <Link to="/" className="btn btn-primary">
        Về lịch chiếu
      </Link>
    </section>
  );
};

export default NotFoundPage;
