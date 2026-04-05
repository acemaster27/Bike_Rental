import { useState, useEffect } from 'react';
import { owner } from '../../api';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import GlassCard from '../../components/ui/GlassCard';
import { formatCurrency } from '../../utils';
import { PageLoader } from '../../components/ui/Spinner';

export default function PlatformSettings() {
  const [config, setConfig] = useState({ helmetPrice: 0, lateFeePerHour: 50, maxLateFeeCap: 1000 });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await owner.getConfig();
        if (data.config) setConfig(data.config);
      } catch {}
      setLoading(false);
    };
    fetch();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSaved(false);
    try {
      await owner.updateConfig({
        helmetPrice: parseInt(config.helmetPrice),
        lateFeePerHour: parseInt(config.lateFeePerHour),
        maxLateFeeCap: parseInt(config.maxLateFeeCap),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err.message || 'Failed to save');
    }
    setSaving(false);
  };

  if (loading) return <PageLoader />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Platform Settings</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-8">Configure pricing and fees</p>

      <form onSubmit={handleSave} className="max-w-lg space-y-6">
        {error && <div className="bg-danger/10 text-danger text-sm px-4 py-3 rounded-xl">{error}</div>}
        {saved && <div className="bg-cyan-frost/10 text-cyan-frost text-sm px-4 py-3 rounded-xl">✅ Settings saved successfully!</div>}

        <GlassCard hover={false}>
          <h3 className="font-bold text-gray-900 dark:text-white mb-4">Helmet Pricing</h3>
          <Input
            label="Price per Helmet (₹)"
            type="number"
            value={config.helmetPrice}
            onChange={e => setConfig(p => ({ ...p, helmetPrice: e.target.value }))}
            min={0}
          />
          <p className="text-xs text-gray-400 mt-2">Charged per helmet per booking</p>
        </GlassCard>

        <GlassCard hover={false}>
          <h3 className="font-bold text-gray-900 dark:text-white mb-4">Late Return Fees</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Fee per Hour (₹)"
              type="number"
              value={config.lateFeePerHour}
              onChange={e => setConfig(p => ({ ...p, lateFeePerHour: e.target.value }))}
              min={0}
            />
            <Input
              label="Maximum Cap (₹)"
              type="number"
              value={config.maxLateFeeCap}
              onChange={e => setConfig(p => ({ ...p, maxLateFeeCap: e.target.value }))}
              min={0}
            />
          </div>
          <p className="text-xs text-gray-400 mt-2">
            Late fee is {formatCurrency(config.lateFeePerHour)}/hour, capped at {formatCurrency(config.maxLateFeeCap)}
          </p>
        </GlassCard>

        <Button type="submit" size="lg" className="w-full" loading={saving}>
          Save Settings
        </Button>
      </form>
    </div>
  );
}
