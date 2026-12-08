import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import api from '../../api/Axios';

const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6'];

interface DiseaseData {
  disease: string;
  count: number;
}

const TopDiseaseChart: React.FC = () => {
  const [data, setData] = useState<DiseaseData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTopDiseases();
  }, []);

  const fetchTopDiseases = async () => {
    try {
      setLoading(true);
      const response = await api.get('statistics/top-disease');
      setData(response.data);
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
    } finally {
      setLoading(false);
    }
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 rounded-lg shadow-lg border border-gray-200">
          <p className="font-semibold text-sm mb-2">{label}</p>
          <div className="flex items-center gap-2 mb-1">
            <div
              className="w-3 h-3 rounded-sm"
              style={{ backgroundColor: payload[0].fill }}
            />
            <span className="text-xs">
              <strong>{payload[0].name}:</strong> {payload[0].value}
            </span>
          </div>
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!data.length) {
    return (
      <div className="p-6 text-center text-gray-500">
        Aucune donnée disponible.
      </div>
    );
  }

  return (
    <div className="mt-5">
      <h3 className="text-xl font-semibold mb-6 text-blue-700">
        Top 3 des maladies les plus fréquentes
      </h3>

      <ResponsiveContainer width="100%" height={500}>
        <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 80 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis
            dataKey="disease"
            angle={-45}
            textAnchor="end"
            height={100}
            tick={{ fontSize: 12 }}
          />
          <YAxis
            label={{ value: 'Nombre de cas', angle: -90, position: 'insideLeft' }}
            tick={{ fontSize: 12 }}
            allowDecimals={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar
            dataKey="count"
            name="Cas"
            fill={COLORS[0]}
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TopDiseaseChart;
