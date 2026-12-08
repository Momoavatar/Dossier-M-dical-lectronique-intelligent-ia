import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import api from '../../api/Axios';

const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6'];

interface DepartmentData {
  department: string;
  totalEmployees: number;
  consultedEmployees: number;
  rate: number;
}

interface MonthData {
  month: number;
  year: number;
  monthLabel: string;
  departments: DepartmentData[];
}

interface ChartData {
  monthLabel: string;
  [key: string]: number | string;
}

const AnnualConsultationChart: React.FC = () => {
  const [data, setData] = useState<MonthData[]>([]);
  const [departments, setDepartments] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnnualData();
  }, []);

  const fetchAnnualData = async () => {
    try {
      setLoading(true);
      const response = await api.get('/statistics/annual-consultation-rates');
      const fetchedData: MonthData[] = response.data;
      setData(fetchedData);

      // Extraire tous les départements uniques
      const allDepartments = new Set<string>();
      fetchedData.forEach((monthData) => {
        monthData.departments.forEach((dept) => {
          allDepartments.add(dept.department);
        });
      });

      setDepartments(Array.from(allDepartments));
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
    } finally {
      setLoading(false);
    }
  };

  // Transformation des données pour Recharts
  const chartData: ChartData[] = data
    .sort((a, b) => a.month - b.month)
    .map((monthData) => {
      const entry: ChartData = { monthLabel: monthData.monthLabel };

      monthData.departments.forEach((dept) => {
        entry[dept.department] = dept.rate;
      });

      return entry;
    });

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 rounded-lg shadow-lg border border-gray-200">
          <p className="font-semibold text-sm mb-2">{label}</p>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center gap-2 mb-1">
              <div
                className="w-3 h-3 rounded-sm"
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-xs">
                <strong>{entry.name}:</strong> {entry.value.toFixed(2)}%
              </span>
            </div>
          ))}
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

  if (!chartData.length) {
    return (
      <div className="p-6 text-center text-gray-500">
        Aucune donnée disponible pour cette année.
      </div>
    );
  }

  return (
    <div className="mt-5">
      <h3 className="text-xl font-semibold mb-6 text-blue-700">
        Taux de Consultation - Année {new Date().getFullYear()}
      </h3>

      <ResponsiveContainer width="100%" height={500}>
        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 80 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis
            dataKey="monthLabel"
            angle={-45}
            textAnchor="end"
            height={100}
            tick={{ fontSize: 12 }}
          />
          <YAxis
            label={{ value: 'Taux de consultation (%)', angle: -90, position: 'insideLeft' }}
            tick={{ fontSize: 12 }}
            domain={[0, 100]}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="rect" iconSize={10} />

          {departments.map((dept, index) => (
            <Bar
              key={dept}
              dataKey={dept}
              name={dept}
              fill={COLORS[index % COLORS.length]}
              radius={[4, 4, 0, 0]}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default AnnualConsultationChart;
