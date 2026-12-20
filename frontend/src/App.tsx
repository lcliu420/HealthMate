import { useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { fetchHealth } from './services/api/health';

type ConnectionStatus = 'loading' | 'connected' | 'unavailable';

function Home() {
  const [status, setStatus] = useState<ConnectionStatus>('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetchHealth(controller.signal)
      .then((response) => setStatus(response.status === 'ok' ? 'connected' : 'unavailable'))
      .catch(() => {
        if (!controller.signal.aborted) setStatus('unavailable');
      });
    return () => controller.abort();
  }, [attempt]);

  const statusText = {
    loading: '正在检查后端连接…',
    connected: '后端连接正常',
    unavailable: '暂时无法连接后端',
  }[status];

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-6 py-16">
      <h1 className="text-4xl font-bold tracking-tight text-emerald-950">HealthMate</h1>
      <p className="mt-3 text-lg text-slate-600">本机开发环境</p>
      <section className="mt-8 rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold">服务连接</h2>
        <p role="status" className="mt-3 flex items-center gap-3 text-sm text-slate-700">
          <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${status === 'connected' ? 'bg-emerald-600' : status === 'unavailable' ? 'bg-red-500' : 'bg-amber-400'}`} />
          {statusText}
        </p>
        <button
          type="button"
          disabled={status === 'loading'}
          onClick={() => {
            setStatus('loading');
            setAttempt((current) => current + 1);
          }}
          className="mt-5 rounded-lg bg-emerald-800 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-900 disabled:opacity-50"
        >
          重新检查
        </button>
      </section>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
