import { useState } from 'react';
import AlertMessage from '../components/AlertMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import useFetch from '../hooks/useFetch';
import { formatCurrency, formatShortDate } from '../utils/format';

const AdminStatsPage = () => {
  const [fromInput, setFromInput] = useState('');
  const [toInput, setToInput] = useState('');
  const [appliedFilter, setAppliedFilter] = useState({ from: '', to: '' });

  const query = new URLSearchParams();
  if (appliedFilter.from) query.set('from', appliedFilter.from);
  if (appliedFilter.to) query.set('to', appliedFilter.to);
  const queryString = query.toString();

  const { data, loading, error } = useFetch(
    queryString ? `/stats/revenue?${queryString}` : '/stats/revenue'
  );

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    setAppliedFilter({ from: fromInput, to: toInput });
  };

  const summary = data?.summary || { totalRevenue: 0, totalTickets: 0 };
  const byMovie = data?.byMovie || [];
  const byDay = data?.byDay || [];

  return (
    <section className="admin-section">
      <div>
        <h1>Doanh thu</h1>
        <p className="stats-subtitle">Doanh thu từ vé đã xác nhận, tính theo ngày đặt vé</p>
      </div>

      <form className="stats-filter-bar" onSubmit={handleFilterSubmit}>
        <div className="filter-group">
          <label htmlFor="stats-from" className="form-label">
            Từ ngày
          </label>
          <input
            id="stats-from"
            type="date"
            className="form-input"
            value={fromInput}
            onChange={(e) => setFromInput(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label htmlFor="stats-to" className="form-label">
            Đến ngày
          </label>
          <input
            id="stats-to"
            type="date"
            className="form-input"
            value={toInput}
            onChange={(e) => setToInput(e.target.value)}
          />
        </div>

        <button type="submit" className="btn btn-primary">
          Lọc
        </button>
      </form>

      {loading && <LoadingSpinner text="Đang thống kê doanh thu..." />}
      {error && <AlertMessage type="error" message={error} />}

      {!loading && !error && (
        <>
          <div className="stats-summary-grid">
            <div className="stat-card">
              <span className="stat-label">Tổng doanh thu</span>
              <strong className="stat-value">{formatCurrency(summary.totalRevenue)}</strong>
            </div>
            <div className="stat-card">
              <span className="stat-label">Số vé đã bán</span>
              <strong className="stat-value">{summary.totalTickets}</strong>
            </div>
          </div>

          <div className="stats-block">
            <h2>Theo phim</h2>
            {byMovie.length === 0 ? (
              <p className="empty-text">Chưa có dữ liệu doanh thu theo phim.</p>
            ) : (
              <div className="table-card">
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Phim</th>
                        <th className="col-num">Số vé</th>
                        <th className="col-num">Doanh thu</th>
                      </tr>
                    </thead>
                    <tbody>
                      {byMovie.map((item) => (
                        <tr key={item.movieId}>
                          <td className="cell-strong">{item.title}</td>
                          <td className="col-num">{item.totalTickets}</td>
                          <td className="col-num">{formatCurrency(item.totalRevenue)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          <div className="stats-block">
            <h2>Theo ngày</h2>
            {byDay.length === 0 ? (
              <p className="empty-text">Chưa có dữ liệu doanh thu theo ngày.</p>
            ) : (
              <div className="table-card">
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Ngày đặt</th>
                        <th className="col-num">Số vé</th>
                        <th className="col-num">Doanh thu</th>
                      </tr>
                    </thead>
                    <tbody>
                      {byDay.map((item) => (
                        <tr key={item.date}>
                          <td className="cell-strong">{formatShortDate(item.date)}</td>
                          <td className="col-num">{item.totalTickets}</td>
                          <td className="col-num">{formatCurrency(item.totalRevenue)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
};

export default AdminStatsPage;
