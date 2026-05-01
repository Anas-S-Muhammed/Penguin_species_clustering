import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Laptop, Cpu, ChevronRight } from 'lucide-react';

interface PredictionData {
  culmen_length_mm: string;
  culmen_depth_mm: string;
  flipper_length_mm: string;
  body_mass_g: string;
}

interface LogLine {
  text: string;
  type: 'info' | 'success' | 'error' | 'result';
}

const CLUSTER_INFO = [
  { name: 'Cluster 0 (Potential Adelie)', color: 'text-blue-400', desc: 'Typically smaller penguins with medium bill depths.' },
  { name: 'Cluster 1 (Potential Gentoo)', color: 'text-green-400', desc: 'Larger penguins with longer flippers and higher body mass.' },
  { name: 'Cluster 2 (Potential Chinstrap)', color: 'text-orange-400', desc: 'Penguins with long bills and medium body mass.' },
];

export default function App() {
  const [data, setData] = useState<PredictionData>({
    culmen_length_mm: '45.0',
    culmen_depth_mm: '15.0',
    flipper_length_mm: '200.0',
    body_mass_g: '4000.0',
  });

  const [logs, setLogs] = useState<LogLine[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<number | null>(null);

  const addLog = (text: string, type: LogLine['type'] = 'info') => {
    setLogs((prev) => [...prev, { text, type }]);
  };

  const executeModel = async () => {
    setIsProcessing(true);
    setLogs([]);
    setResult(null);

    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

    addLog('> Initializing K-Means model (k=3)...');
    await sleep(400);
    addLog('> Standardizing feature scales...');
    await sleep(300);

    try {
      const response = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          culmen_length_mm: parseFloat(data.culmen_length_mm),
          culmen_depth_mm: parseFloat(data.culmen_depth_mm),
          flipper_length_mm: parseFloat(data.flipper_length_mm),
          body_mass_g: parseFloat(data.body_mass_g),
        }),
      });

      if (response.ok) {
        const res = await response.json();
        await sleep(400);
        addLog('> SUCCESS: Cluster assigned.', 'success');
        setResult(res.cluster_assignment);
      } else {
        addLog('> ERROR: Model inference failed.', 'error');
      }
    } catch (err) {
      addLog('> FATAL: System offline.', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-bg text-brand-text font-sans flex flex-col overflow-hidden">
      {/* Header Navigation */}
      <header className="flex items-center justify-between px-8 py-6 border-b border-brand-border">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 bg-zinc-800 rounded-sm flex items-center justify-center font-mono text-xs font-bold">P.</div>
          <div>
            <h1 className="text-lg font-medium tracking-tight uppercase">Penguin.Analytics.V1</h1>
            <p className="text-[10px] text-brand-muted uppercase tracking-widest">K-Means Clustering Engine / API Status: Active</p>
          </div>
        </div>
        <div className="hidden md:flex gap-12">
          <div className="text-right">
            <p className="text-[10px] text-brand-muted uppercase">Model Precision</p>
            <p className="font-mono text-sm leading-tight mt-1">k=3 (Inertia: 32.4k)</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-brand-muted uppercase">Kernel State</p>
            <p className="font-mono text-sm leading-tight mt-1">Ready</p>
          </div>
        </div>
      </header>

      {/* Main Content Grid */}
      <main className="flex-1 grid grid-cols-12 overflow-hidden">
        {/* Sidebar / Model Config */}
        <section className="col-span-3 border-r border-brand-border p-8 flex flex-col gap-10">
          <div>
            <h3 className="text-[11px] text-brand-muted uppercase tracking-[0.2em] mb-6">Engine Features</h3>
            <ul className="space-y-4">
              {[
                { name: 'Culmen Length', active: true },
                { name: 'Culmen Depth', active: true },
                { name: 'Flipper Length', active: true },
                { name: 'Body Mass', active: true },
                { name: 'Island Origin', active: false },
                { name: 'Sex Marker', active: false },
              ].map((f) => (
                <li key={f.name} className="flex justify-between items-center group">
                  <span className={`text-sm tracking-tight ${f.active ? 'text-white' : 'text-brand-muted'}`}>
                    {f.name}
                  </span>
                  <div className={`w-3 h-3 border border-brand-border flex items-center justify-center transition-all ${f.active ? 'bg-white' : 'bg-transparent'}`}>
                    {f.active && <div className="w-1.5 h-1.5 bg-black" />}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-auto">
            <div className="p-5 bg-zinc-900/50 border border-brand-border rounded-lg space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <p className="text-[10px] text-brand-muted uppercase tracking-wider">Predictor Online</p>
              </div>
              <div className="font-mono text-[10px] text-green-400/70 leading-relaxed break-all">
                URL: /api/predict<br/>
                METHOD: POST<br/>
                PAYLOAD: PenguinData
              </div>
            </div>
          </div>
        </section>

        {/* Main Data Visualization */}
        <section className="col-span-6 p-10 overflow-y-auto">
          <div className="mb-12 flex justify-between items-end">
            <div>
              <h2 className="font-serif italic text-3xl mb-2">The Elbow Method</h2>
              <p className="text-sm text-brand-muted max-w-md leading-relaxed">
                Determining optimal cluster variance reduction through inertia calculation across k-ranges [1..10].
              </p>
            </div>
            <div className="font-mono text-xs p-3 border border-brand-border bg-white/5 uppercase tracking-widest">
              Chosen K: 3
            </div>
          </div>

          {/* SVG Chart */}
          <div className="w-full h-72 relative mb-16 border-l border-b border-brand-border flex items-end px-6 py-6 group">
            <svg className="w-full h-full overflow-visible" viewBox="0 0 400 200">
              <defs>
                <linearGradient id="chartGradient" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#333" />
                  <stop offset="100%" stopColor="#fff" />
                </linearGradient>
              </defs>
              <path 
                d="M 10 20 L 50 60 L 100 130 L 150 165 L 200 180 L 250 188 L 300 192 L 350 195" 
                fill="none" 
                stroke="url(#chartGradient)" 
                strokeWidth="2"
                strokeDasharray="4 2"
                className="opacity-50"
              />
              <circle cx="150" cy="165" r="5" fill="#0A0A0A" stroke="white" strokeWidth="2" className="animate-pulse" />
              <text x="165" y="160" fill="white" className="font-mono text-[10px] uppercase tracking-widest">Elbow Discovery (k=3)</text>
              
              {/* Grid Lines */}
              {[50, 100, 150].map((y) => (
                <line key={y} x1="0" y1={y} x2="400" y2={y} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
              ))}
            </svg>
          </div>

          <div>
            <h3 className="text-[11px] text-brand-muted uppercase tracking-[0.2em] mb-6">Cluster Centroid Matrix</h3>
            <div className="border border-brand-border rounded-lg overflow-hidden">
              <table className="w-full text-left font-mono text-[11px]">
                <thead>
                  <tr className="bg-white/5 border-b border-brand-border text-brand-muted uppercase tracking-wider">
                    <th className="px-6 py-4 font-normal">Classification</th>
                    <th className="px-6 py-4 font-normal">Cul_Len</th>
                    <th className="px-6 py-4 font-normal">Cul_Dep</th>
                    <th className="px-6 py-4 font-normal">Flip_Len</th>
                    <th className="px-6 py-4 font-normal">Mass</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border">
                  {[
                    { label: '0 (Adelie)', len: 38.8, dep: 18.4, flip: 190.1, mass: '3706g' },
                    { label: '1 (Gentoo)', len: 47.6, dep: 15.0, flip: 217.2, mass: '5076g' },
                    { label: '2 (Chinstrap)', len: 48.8, dep: 18.4, flip: 195.8, mass: '3733g' },
                  ].map((row) => (
                    <tr key={row.label} className="hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4 text-white font-medium">{row.label}</td>
                      <td className="px-6 py-4">{row.len}</td>
                      <td className="px-6 py-4">{row.dep}</td>
                      <td className="px-6 py-4">{row.flip}</td>
                      <td className="px-6 py-4">{row.mass}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Live Predictor Side */}
        <section className="col-span-3 border-l border-brand-border p-8 flex flex-col bg-zinc-900/10">
          <h3 className="text-[11px] text-brand-muted uppercase tracking-[0.2em] mb-10">Predictive Simulation</h3>
          
          <div className="space-y-8">
            {(Object.entries({
              culmen_length_mm: 'Culmen Length',
              culmen_depth_mm: 'Culmen Depth',
              flipper_length_mm: 'Flipper Length',
              body_mass_g: 'Body Mass'
            }) as [keyof PredictionData, string][]).map(([key, label]) => (
              <div key={key} className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] uppercase text-brand-muted tracking-widest">{label}</label>
                  <span className="font-mono text-xs text-white bg-white/5 px-2 py-0.5 rounded border border-white/10">
                    {data[key]}
                  </span>
                </div>
                <input
                  type="range"
                  min={key === 'body_mass_g' ? 2500 : key === 'flipper_length_mm' ? 150 : 30}
                  max={key === 'body_mass_g' ? 6500 : key === 'flipper_length_mm' ? 240 : 60}
                  step={key === 'body_mass_g' ? 50 : 0.1}
                  value={data[key]}
                  onChange={(e) => setData({ ...data, [key]: e.target.value })}
                  className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-white hover:accent-zinc-300 transition-all"
                />
              </div>
            ))}

            <button
              onClick={executeModel}
              disabled={isProcessing}
              className={`w-full py-5 bg-white text-black text-xs font-bold uppercase tracking-[0.3em] mt-8 transition-all relative overflow-hidden group
                ${isProcessing ? 'opacity-50 cursor-not-allowed' : 'hover:bg-zinc-200 active:scale-[0.98]'}`}
            >
              <div className="relative z-10">
                {isProcessing ? 'CALCULATING...' : 'CALCULATE CLUSTER'}
              </div>
              {isProcessing && (
                <motion.div 
                  initial={{ x: '-100%' }}
                  animate={{ x: '100%' }}
                  transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                  className="absolute inset-0 bg-zinc-100/30"
                />
              )}
            </button>

            {/* Result Area */}
            <AnimatePresence mode="wait">
              {result !== null ? (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="p-8 border border-white/20 bg-white/[0.02] mt-12 flex flex-col items-center text-center relative"
                >
                  <div className="absolute top-0 right-0 p-2 opacity-10">
                    <Cpu className="w-12 h-12" />
                  </div>
                  <span className="text-[10px] text-brand-muted uppercase tracking-widest mb-4">Assignment Result</span>
                  <span className="text-5xl font-mono mb-4 tracking-tighter">#{result < 10 ? `0${result}` : result}</span>
                  <span className={`text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded bg-white/5 border border-white/10 ${CLUSTER_INFO[result].color}`}>
                    {CLUSTER_INFO[result].name.split(' ')[2]}
                  </span>
                  <p className="text-[10px] text-brand-muted mt-4 leading-tight max-w-[140px] italic">
                    {CLUSTER_INFO[result].desc}
                  </p>
                </motion.div>
              ) : isProcessing ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-12 flex flex-col items-center gap-4 text-brand-muted"
                >
                  <div className="w-8 h-8 border-2 border-white/10 border-t-white rounded-full animate-spin" />
                  <span className="text-[10px] uppercase tracking-widest text-white/50">Processing Logs...</span>
                </motion.div>
              ) : (
                <div key="placeholder" className="mt-12 h-[200px] border border-dashed border-brand-border rounded flex items-center justify-center text-center p-6 opacity-30 group-hover:opacity-100 transition-opacity">
                  <p className="text-[10px] uppercase tracking-widest font-mono">Awaiting Feature Execution</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </section>
      </main>

      {/* Status Footer */}
      <footer className="px-8 py-3 bg-brand-surface border-t border-brand-border flex items-center justify-between font-mono text-[10px] text-brand-muted uppercase tracking-wider">
        <div className="flex gap-8">
          <span className="flex items-center gap-2">
            <span className="text-white opacity-20">ID:</span> DC8-41A
          </span>
          <span className="flex items-center gap-2">
            <span className="text-white opacity-20">ENV:</span> PRODUCTION_V1
          </span>
        </div>
        <div className="flex gap-8">
          <span>Rows Processed: 344</span>
          <span className="flex items-center gap-2 text-green-500">
            <div className="w-1.5 h-1.5 rounded-full bg-current" />
            Pipeline Synchronized
          </span>
        </div>
      </footer>
    </div>
  );
}
