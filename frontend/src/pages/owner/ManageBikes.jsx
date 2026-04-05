import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { owner } from '../../api';
import { formatCurrency, BIKE_STATUS_CONFIG } from '../../utils';
import { StatusBadge } from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import GlassCard from '../../components/ui/GlassCard';
import { PageLoader } from '../../components/ui/Spinner';

export function ManageBikes() {
  const [bikesList, setBikesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await owner.getBikes();
        setBikesList(data.bikes || []);
      } catch {}
      setLoading(false);
    };
    fetch();
  }, []);

  if (loading) return <PageLoader />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Manage Fleet</h1>
          <p className="text-gray-500 dark:text-gray-400">{bikesList.length} bikes in fleet</p>
        </div>
        <Link to="/owner/bikes/new"><Button>+ Add Bike</Button></Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {bikesList.map(bike => (
          <div key={bike.id} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 hover:shadow-md transition-all">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-bold text-gray-900 dark:text-white">{bike.name}</h3>
                <p className="text-xs text-gray-500">{bike.model}</p>
              </div>
              <StatusBadge status={bike.status} config={BIKE_STATUS_CONFIG} />
            </div>
            <p className="text-xs text-gray-400 font-mono mb-3">{bike.registrationNumber}</p>
            <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
              <span>Day: {formatCurrency(bike.priceDay)}</span>
              <span>Deposit: {formatCurrency(bike.cautionDeposit)}</span>
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" className="flex-1" onClick={() => navigate(`/owner/bikes/${bike.id}/edit`)}>Edit</Button>
              <Button variant="ghost" size="sm" className="flex-1 text-danger hover:bg-danger/10" onClick={async () => {
                if (!confirm('Decommission this bike?')) return;
                try { await owner.deleteBike(bike.id); window.location.reload(); } catch {}
              }}>Remove</Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AddBike() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '', model: '', registrationNumber: '', imageUrl: '',
    price8hrs: '', priceDay: '', priceWeek: '', priceMonth: '', cautionDeposit: '',
  });

  const update = (key, val) => setForm(p => ({ ...p, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await owner.createBike({
        ...form,
        price8hrs: parseInt(form.price8hrs),
        priceDay: parseInt(form.priceDay),
        priceWeek: parseInt(form.priceWeek),
        priceMonth: parseInt(form.priceMonth),
        cautionDeposit: parseInt(form.cautionDeposit),
      });
      navigate('/owner/bikes');
    } catch (err) {
      setError(err.message || 'Failed to add bike');
    }
    setLoading(false);
  };

  return (
    <div>
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-500 hover:text-snap-yellow mb-6">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg> Back
      </button>

      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Add New Bike</h1>

      <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
        {error && <div className="bg-danger/10 text-danger text-sm px-4 py-3 rounded-xl">{error}</div>}

        <GlassCard hover={false}>
          <h3 className="font-bold text-gray-900 dark:text-white mb-4">Basic Info</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Bike Name" value={form.name} onChange={e => update('name', e.target.value)} placeholder="e.g. Honda Activa 6G" required />
            <Input label="Model" value={form.model} onChange={e => update('model', e.target.value)} placeholder="e.g. 110cc Scooter" required />
            <Input label="Registration Number" value={form.registrationNumber} onChange={e => update('registrationNumber', e.target.value)} placeholder="JH XX AB 1234" required />
            <Input label="Image URL (optional)" value={form.imageUrl} onChange={e => update('imageUrl', e.target.value)} placeholder="https://..." />
          </div>
        </GlassCard>

        <GlassCard hover={false}>
          <h3 className="font-bold text-gray-900 dark:text-white mb-4">Pricing (₹)</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Input label="8 Hours" type="number" value={form.price8hrs} onChange={e => update('price8hrs', e.target.value)} required />
            <Input label="1 Day" type="number" value={form.priceDay} onChange={e => update('priceDay', e.target.value)} required />
            <Input label="1 Week" type="number" value={form.priceWeek} onChange={e => update('priceWeek', e.target.value)} required />
            <Input label="1 Month" type="number" value={form.priceMonth} onChange={e => update('priceMonth', e.target.value)} required />
          </div>
          <div className="mt-4">
            <Input label="Caution Deposit" type="number" value={form.cautionDeposit} onChange={e => update('cautionDeposit', e.target.value)} required />
          </div>
        </GlassCard>

        <Button type="submit" size="lg" className="w-full" loading={loading}>Add Bike</Button>
      </form>
    </div>
  );
}

export function EditBike() {
  const navigate = useNavigate();
  const bikeId = window.location.pathname.split('/')[3]; // /owner/bikes/:id/edit
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '', model: '', registrationNumber: '', imageUrl: '',
    price8hrs: '', priceDay: '', priceWeek: '', priceMonth: '', cautionDeposit: '',
  });

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await owner.getBikes();
        const bike = (data.bikes || []).find(b => b.id === bikeId);
        if (bike) {
          setForm({
            name: bike.name, model: bike.model, registrationNumber: bike.registrationNumber,
            imageUrl: bike.imageUrl || '', price8hrs: bike.price8hrs, priceDay: bike.priceDay,
            priceWeek: bike.priceWeek, priceMonth: bike.priceMonth, cautionDeposit: bike.cautionDeposit,
          });
        }
      } catch {}
      setLoading(false);
    };
    fetch();
  }, [bikeId]);

  const update = (key, val) => setForm(p => ({ ...p, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await owner.updateBike(bikeId, {
        ...form,
        price8hrs: parseInt(form.price8hrs),
        priceDay: parseInt(form.priceDay),
        priceWeek: parseInt(form.priceWeek),
        priceMonth: parseInt(form.priceMonth),
        cautionDeposit: parseInt(form.cautionDeposit),
      });
      navigate('/owner/bikes');
    } catch (err) {
      setError(err.message || 'Failed to update');
    }
    setSubmitting(false);
  };

  if (loading) return <PageLoader />;

  return (
    <div>
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-500 hover:text-snap-yellow mb-6">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg> Back
      </button>

      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Edit Bike</h1>

      <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
        {error && <div className="bg-danger/10 text-danger text-sm px-4 py-3 rounded-xl">{error}</div>}

        <GlassCard hover={false}>
          <h3 className="font-bold text-gray-900 dark:text-white mb-4">Basic Info</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Bike Name" value={form.name} onChange={e => update('name', e.target.value)} required />
            <Input label="Model" value={form.model} onChange={e => update('model', e.target.value)} required />
            <Input label="Registration" value={form.registrationNumber} onChange={e => update('registrationNumber', e.target.value)} required />
            <Input label="Image URL" value={form.imageUrl} onChange={e => update('imageUrl', e.target.value)} />
          </div>
        </GlassCard>

        <GlassCard hover={false}>
          <h3 className="font-bold text-gray-900 dark:text-white mb-4">Pricing (₹)</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Input label="8 Hours" type="number" value={form.price8hrs} onChange={e => update('price8hrs', e.target.value)} required />
            <Input label="1 Day" type="number" value={form.priceDay} onChange={e => update('priceDay', e.target.value)} required />
            <Input label="1 Week" type="number" value={form.priceWeek} onChange={e => update('priceWeek', e.target.value)} required />
            <Input label="1 Month" type="number" value={form.priceMonth} onChange={e => update('priceMonth', e.target.value)} required />
          </div>
          <div className="mt-4">
            <Input label="Caution Deposit" type="number" value={form.cautionDeposit} onChange={e => update('cautionDeposit', e.target.value)} required />
          </div>
        </GlassCard>

        <Button type="submit" size="lg" className="w-full" loading={submitting}>Save Changes</Button>
      </form>
    </div>
  );
}
