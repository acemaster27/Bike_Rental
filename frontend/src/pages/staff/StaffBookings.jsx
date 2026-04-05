import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { employee } from '../../api';
import { formatDateTime, BOOKING_STATUS_CONFIG } from '../../utils';
import { StatusBadge } from '../../components/ui/Badge';
import DataTable from '../../components/shared/DataTable';
import Button from '../../components/ui/Button';
import { PageLoader } from '../../components/ui/Spinner';

export default function StaffBookings() {
  const [bookingsList, setBookingsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const navigate = useNavigate();

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 20 };
      if (filter) params.status = filter;
      const data = await employee.getBookings(params);
      setBookingsList(data.bookings || []);
      setTotal(data.total || 0);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchBookings(); }, [filter, page]);

  const columns = [
    { header: 'Code', key: 'bookingCode', render: (row) => <span className="font-mono text-xs">{row.bookingCode}</span> },
    { header: 'Customer', render: (row) => (
      <div>
        <p className="font-medium text-gray-900 dark:text-white">{row.customer?.name}</p>
        <p className="text-xs text-gray-500">{row.customer?.phone}</p>
      </div>
    )},
    { header: 'Bike', render: (row) => <span>{row.bike?.name}</span> },
    { header: 'Pickup', render: (row) => <span className="text-xs">{formatDateTime(row.startTime)}</span> },
    { header: 'Status', render: (row) => <StatusBadge status={row.status} config={BOOKING_STATUS_CONFIG} /> },
    { header: '', render: (row) => <span className="text-snap-yellow text-xs font-medium">View →</span> },
  ];

  const filters = ['', 'CONFIRMED', 'ACTIVE', 'COMPLETED', 'CANCELLED'];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">All Bookings</h1>
        <Link to="/staff/book">
          <Button size="sm">+ Walk-in Booking</Button>
        </Link>
      </div>

      {/* Filter pills */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2">
        {filters.map(f => (
          <button key={f} onClick={() => { setFilter(f); setPage(1); }}
            className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
              filter === f
                ? 'bg-snap-yellow text-gray-900'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            {f || 'All'}
          </button>
        ))}
      </div>

      {loading ? <PageLoader /> : (
        <>
          <DataTable columns={columns} data={bookingsList} onRowClick={(row) => navigate(`/staff/bookings/${row.id}`)} />
          {total > 20 && (
            <div className="flex justify-center gap-2 mt-6">
              <Button variant="ghost" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>← Prev</Button>
              <span className="text-sm text-gray-500 py-2">Page {page}</span>
              <Button variant="ghost" size="sm" disabled={bookingsList.length < 20} onClick={() => setPage(p => p + 1)}>Next →</Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
