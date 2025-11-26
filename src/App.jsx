import { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// --- UTILIDADES ---
// Función para limpiar asíntotas (valores infinitos)
const cleanValue = (val) => {
  if (!isFinite(val)) return null;
  if (Math.abs(val) > 20) return null;
  return val;
};

// --- COMPONENTE INDIVIDUAL (Aquí está la magia del rendimiento) ---
// Este componente tiene su PROPIO estado. Si cambia, no afecta a los demás.
const TrigSection = ({ title, color, funcType, defaultDomain = ['auto', 'auto'], description }) => {
  // Estado local independiente
  const [C, setC] = useState(1);
  const [a, setA] = useState(1);
  const [b, setB] = useState(0);
  const [k, setK] = useState(0);

  // useMemo hace que los datos solo se recalculen si cambian C, a, b o k de ESTE componente
  const data = useMemo(() => {
    const generatedData = [];
    const step = 0.1;
    
    for (let x = -2 * Math.PI; x <= 2 * Math.PI; x += step) {
      let originalVal = 0;
      let transformedVal = 0;
      const xFixed = parseFloat(x.toFixed(2));

      // Lógica según el tipo de función
      switch (funcType) {
        case 'sin':
          originalVal = Math.sin(x);
          transformedVal = C * Math.sin(a * x + b) + k;
          break;
        case 'cos':
          originalVal = Math.cos(x);
          transformedVal = C * Math.cos(a * x + b) + k;
          break;
        case 'tan':
          originalVal = cleanValue(Math.tan(x));
          transformedVal = cleanValue(C * Math.tan(a * x + b) + k);
          break;
        case 'cot':
          const tanVal = Math.tan(x);
          originalVal = cleanValue(tanVal !== 0 ? 1 / tanVal : null);
          const tTan = Math.tan(a * x + b);
          transformedVal = cleanValue(tTan !== 0 ? C * (1 / tTan) + k : null);
          break;
        case 'sec':
          const cosVal = Math.cos(x);
          originalVal = cleanValue(cosVal !== 0 ? 1 / cosVal : null);
          const tCos = Math.cos(a * x + b);
          transformedVal = cleanValue(tCos !== 0 ? C * (1 / tCos) + k : null);
          break;
        case 'csc':
          const sinVal = Math.sin(x);
          originalVal = cleanValue(sinVal !== 0 ? 1 / sinVal : null);
          const tSin = Math.sin(a * x + b);
          transformedVal = cleanValue(tSin !== 0 ? C * (1 / tSin) + k : null);
          break;
        default:
          break;
      }

      generatedData.push({
        x: xFixed,
        original: originalVal,
        transformed: transformedVal
      });
    }
    return generatedData;
  }, [C, a, b, k, funcType]); // Dependencias: solo recalcula si esto cambia

  // Colores dinámicos basados en el tema
  const colors = {
    blue: { light: '#93C5FD', dark: '#1D4ED8', bg: 'bg-blue-50', border: 'border-blue-600', text: 'text-blue-800' },
    purple: { light: '#C4B5FD', dark: '#7C3AED', bg: 'bg-purple-50', border: 'border-purple-600', text: 'text-purple-800' },
    emerald: { light: '#6EE7B7', dark: '#047857', bg: 'bg-emerald-50', border: 'border-emerald-600', text: 'text-emerald-800' },
    rose: { light: '#FDA4AF', dark: '#BE123C', bg: 'bg-rose-50', border: 'border-rose-600', text: 'text-rose-800' },
    orange: { light: '#FDBA74', dark: '#C2410C', bg: 'bg-orange-50', border: 'border-orange-600', text: 'text-orange-800' },
    cyan: { light: '#67E8F9', dark: '#0E7490', bg: 'bg-cyan-50', border: 'border-cyan-600', text: 'text-cyan-800' },
  };
  
  const theme = colors[color];

  return (
    <section className="mb-12 border-b pb-8 last:border-0">
      <h2 className={`text-2xl font-bold ${theme.text} mb-2 uppercase tracking-wider`}>{title}</h2>
      <p className="text-sm text-gray-500 mb-6">{description}</p>
      
      {/* Controles */}
      <div className="bg-white rounded-lg shadow-sm p-5 mb-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'C (Amplitud)', val: C, set: setC, min: 0.1, max: 3, help: 'Estira verticalmente' },
          { label: 'a (Frecuencia)', val: a, set: setA, min: 0.1, max: 3, help: 'Cambia el periodo' },
          { label: 'b (Desfase)', val: b, set: setB, min: -2, max: 2, help: 'Mueve horizontalmente' },
          { label: 'k (Vertical)', val: k, set: setK, min: -3, max: 3, help: 'Mueve verticalmente' }
        ].map((ctrl, i) => (
          <div key={i} className="space-y-2">
            <div className="flex justify-between">
              <label className="text-sm font-bold text-gray-700">{ctrl.label}</label>
              <span className="text-sm font-mono text-gray-500">{ctrl.val.toFixed(2)}</span>
            </div>
            <input 
              type="range" 
              min={ctrl.min} max={ctrl.max} step="0.1" 
              value={ctrl.val} 
              onChange={(e) => ctrl.set(parseFloat(e.target.value))} 
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
            <p className="text-xs text-gray-400">{ctrl.help}</p>
          </div>
        ))}
      </div>

      {/* Gráfico */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="x" type="number" domain={[-2 * Math.PI, 2 * Math.PI]} tickFormatter={(t) => t.toFixed(1)} />
            <YAxis domain={defaultDomain} allowDataOverflow={true} width={30} />
            <Tooltip formatter={(v) => v ? v.toFixed(2) : '∞'} />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="original" 
              stroke={theme.light} 
              strokeWidth={2} 
              dot={false} 
              name={`Original ${funcType}(x)`} 
              isAnimationActive={false} // Desactiva animación para respuesta instantánea
              connectNulls={false}
            />
            <Line 
              type="monotone" 
              dataKey="transformed" 
              stroke={theme.dark} 
              strokeWidth={2} 
              dot={false} 
              name="Transformada" 
              isAnimationActive={false} // Clave para rendimiento
              connectNulls={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Resumen matemático pequeño */}
      <div className={`mt-4 ${theme.bg} p-4 rounded-md border-l-4 ${theme.border} text-sm`}>
        <strong>Ecuación actual:</strong> f(x) = {C.toFixed(2)} · {funcType}({a.toFixed(2)}x + {b.toFixed(2)}) + {k.toFixed(2)}
      </div>
    </section>
  );
};

// --- COMPONENTE PRINCIPAL ---
export default function TrigAppOptimized() {
  return (
    <div className="w-full min-h-screen bg-gray-50 p-6 md:p-12 font-sans">
      <div className="max-w-6xl mx-auto">
        <header className="mb-10 text-center">
          <h1 className="text-4xl font-extrabold text-gray-900 mb-4">Laboratorio de Trigonometría</h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Visualiza en tiempo real cómo los parámetros (C, a, b, k) transforman las funciones trigonométricas. 
          </p>
        </header>

        <TrigSection 
          title="1. Seno (sin)" 
          funcType="sin" 
          color="blue" 
          description="Función periódica suave. Base de las ondas sonoras y de luz."
        />
        
        <TrigSection 
          title="2. Coseno (cos)" 
          funcType="cos" 
          color="purple" 
          description="Idéntica al seno pero desplazada π/2. Modela oscilaciones armónicas."
        />

        <TrigSection 
          title="3. Tangente (tan)" 
          funcType="tan" 
          color="emerald" 
          defaultDomain={[-10, 10]}
          description="Creciente entre asíntotas verticales. Relación opuesto/adyacente."
        />

        <TrigSection 
          title="4. Cotangente (cot)" 
          funcType="cot" 
          color="rose" 
          defaultDomain={[-10, 10]}
          description="Inversa de la tangente (1/tan). Decreciente entre asíntotas."
        />

        <TrigSection 
          title="5. Secante (sec)" 
          funcType="sec" 
          color="orange" 
          defaultDomain={[-10, 10]}
          description="Inversa del coseno (1/cos). Forma de 'U' alternadas."
        />

        <TrigSection 
          title="6. Cosecante (csc)" 
          funcType="csc" 
          color="cyan" 
          defaultDomain={[-10, 10]}
          description="Inversa del seno (1/sin)."
        />
        
        <footer className="text-center text-gray-400 text-sm mt-12 pb-6">
           Renderizado optimizado con componentes aislados y useMemo.
        </footer>
      </div>
    </div>
  );
}