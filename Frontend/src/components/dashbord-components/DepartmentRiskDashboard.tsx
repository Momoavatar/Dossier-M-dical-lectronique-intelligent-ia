import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { Calendar, TrendingUp, Users } from 'lucide-react';
import { Box, FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import api from "../../api/Axios";
import type{
    MonthlyConsultationData,
    MonthlyRateData,    
    DepartmentRiskLevel,
    AvailableMonth
} from './interfaces/department-risk.types';

const DepartmentRiskDashboard: React.FC = () => {
  const [consultationData, setConsultationData] = useState<MonthlyConsultationData[]>([]);
  const [rateData, setRateData] = useState<MonthlyRateData[]>([]);
  const [riskData, setRiskData] = useState<DepartmentRiskLevel[]>([]);
  const [availableMonths, setAvailableMonths] = useState<AvailableMonth[]>([]);
  const [selectedMonth, setSelectedMonth] = useState<string>('');
  const [loading, setLoading] = useState(true);

  // Couleurs pour les graphiques
  const barColors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#84CC16', '#F97316'];
  const riskColors = {
    green: '#10B981',
    yellow: '#F59E0B',
    red: '#EF4444'
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  useEffect(() => {
    if (selectedMonth) {
      const [month, year] = selectedMonth.split('-').map(Number);
      fetchFilteredData(month, year);
    } else {
      fetchAllData();
    }
  }, [selectedMonth]);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      const [consultationsRes, ratesRes, riskRes, monthsRes] = await Promise.all([
        api.get('/statistics/department-risk/consultations'),
        api.get('/statistics/department-risk/consultation-rates'),
        api.get('/statistics/department-risk/risk-levels'),
        api.get('/statistics/available-months')
      ]);

      setConsultationData(consultationsRes.data);
      setRateData(ratesRes.data);
      setRiskData(riskRes.data);
      setAvailableMonths(monthsRes.data);
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchFilteredData = async (month: number, year: number) => {
    try {
      setLoading(true);
      const [consultationsRes, ratesRes, riskRes] = await Promise.all([
        api.get(`/statistics/department-risk/consultations?month=${month}&year=${year}`),
        api.get(`/statistics/department-risk/consultation-rates?month=${month}&year=${year}`),
        api.get(`/statistics/department-risk/risk-levels?month=${month}&year=${year}`)
      ]);

      setConsultationData(consultationsRes.data);
      setRateData(ratesRes.data);
      setRiskData(riskRes.data);
    } catch (error) {
      console.error('Erreur lors du chargement des données filtrées:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCurrentMonthData = () => {
    if (!selectedMonth) {
      return {
        consultations: consultationData[consultationData.length - 1] || null,
        rates: rateData[rateData.length - 1] || null,
        risks: riskData[riskData.length - 1] || null
      };
    }

    const [month, year] = selectedMonth.split('-').map(Number);
    return {
      consultations: consultationData.find(d => d.month === month && d.year === year) || null,
      rates: rateData.find(d => d.month === month && d.year === year) || null,
      risks: riskData.find(d => d.month === month && d.year === year) || null
    };
  };

  const currentData = getCurrentMonthData();

  const formatBarChartData = () => {
    if (!currentData.consultations) return [];
    return currentData.consultations.departments.map(dept => ({
      department: dept.department.length > 15 ? dept.department.substring(0, 15) + '...' : dept.department,
      consultations: dept.consultations,
      fullName: dept.department
    }));
  };

  const formatPieChartData = () => {
    if (!currentData.rates) return [];
    return currentData.rates.departments.map((dept, index) => ({
      name: dept.department.length > 20 ? dept.department.substring(0, 20) + '...' : dept.department,
      value: dept.rate,
      totalEmployees: dept.totalEmployees,
      consultedEmployees: dept.consultedEmployees,
      fullName: dept.department,
      color: barColors[index % barColors.length]
    }));
  };

  const getRiskTableData = () => {
    if (!currentData.risks) return [];
    return currentData.risks.departments;
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-semibold text-gray-800">{data.fullName || label}</p>
          <p className="text-blue-600">
            Consultations: <span className="font-bold">{payload[0].value}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  const CustomPieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-semibold text-gray-800">{data.fullName}</p>
          <p className="text-gray-600">Taux: <span className="font-bold">{data.value.toFixed(1)}%</span></p>
          <p className="text-gray-600">Consultés: <span className="font-bold">{data.consultedEmployees}</span></p>
          <p className="text-gray-600">Total: <span className="font-bold">{data.totalEmployees}</span></p>
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="h-96 bg-gray-200 rounded-lg"></div>
              <div className="h-96 bg-gray-200 rounded-lg"></div>
            </div>
            <div className="h-64 bg-gray-200 rounded-lg"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={4}>         
          <FormControl variant="outlined" size="small" className="min-w-[200px]">
            <InputLabel>Filtrer par mois</InputLabel>
            <Select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              label="Filtrer par mois"
            >
              <MenuItem value="">6 derniers mois</MenuItem>
              {availableMonths.map((month) => (
                <MenuItem key={`${month.month}-${month.year}`} value={`${month.month}-${month.year}`}>
                  {month.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        {/* Graphiques principaux */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Graphique en barres - Consultations par département */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <TrendingUp className="text-blue-500" size={24} />
              <h3 className="text-xl font-bold text-gray-800">Consultations par Département</h3>
            </div>
            {currentData.consultations ? (
              <>
                <p className="text-gray-600 mb-4">
                  Période: {currentData.consultations.month}/{currentData.consultations.year}
                </p>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={formatBarChartData()} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis 
                        dataKey="department" 
                        tick={{ fontSize: 12, fill: '#666' }}
                        angle={-45}
                        textAnchor="end"
                        height={80}
                      />
                      <YAxis tick={{ fontSize: 12, fill: '#666' }} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar 
                        dataKey="consultations" 
                        fill="#3B82F6"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </>
            ) : (
              <div className="h-80 flex items-center justify-center text-gray-500">
                <p>Aucune donnée disponible</p>
              </div>
            )}
          </div>

          {/* Pie Chart - Taux de consultation */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <Users className="text-green-500" size={24} />
              <h3 className="text-xl font-bold text-gray-800">Taux de Consultation (%)</h3>
            </div>
            {currentData.rates ? (
              <>
                <p className="text-gray-600 mb-4">
                  Période: {currentData.rates.month}/{currentData.rates.year}
                </p>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={formatPieChartData()}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        dataKey="value"
                      >
                        {formatPieChartData().map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomPieTooltip />} />
                      <Legend 
                        wrapperStyle={{ fontSize: '12px' }}
                        formatter={(value) => value.length > 15 ? value.substring(0, 15) + '...' : value}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </>
            ) : (
              <div className="h-80 flex items-center justify-center text-gray-500">
                <p>Aucune donnée disponible</p>
              </div>
            )}
          </div>
        </div>

        {/* Tableau des niveaux de risque */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center gap-3 mb-6">
            <Calendar className="text-purple-500" size={24} />
            <h3 className="text-xl font-bold text-gray-800">Surveillance Département</h3>
          </div>
          
          {currentData.risks && currentData.risks.departments.length > 0 ? (
            <>
              <p className="text-gray-600 mb-4">
                Période: {currentData.risks.month}/{currentData.risks.year}
              </p>
              <div className="overflow-x-auto">
                <table className="w-full table-auto">
                  <thead>
                    <tr className="bg-gray-50 border-b">
                      <th className="text-left p-4 font-semibold text-gray-700">Département</th>
                      <th className="text-center p-4 font-semibold text-gray-700">Taux consultation (%)</th>
                      <th className="text-center p-4 font-semibold text-gray-700">Niveau d'alertes</th>
                      <th className="text-center p-4 font-semibold text-gray-700">Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getRiskTableData().map((dept, index) => (
                      <tr key={index} className="border-b hover:bg-gray-50 transition-colors">
                        <td className="p-4 font-medium text-gray-800">{dept.department}</td>
                        <td className="p-4 text-center text-gray-600">{dept.consultationRate.toFixed(1)}%</td>
                        <td className="p-4 text-center">
                          <span className="px-3 py-1 rounded-full text-sm font-medium bg-opacity-20"
                                style={{ 
                                  backgroundColor: `${riskColors[dept.riskColor]}20`,
                                  color: riskColors[dept.riskColor]
                                }}>
                            {dept.riskLevel}
                          </span>
                        </td>
                        <td className="p-4 text-center">
                          <div className={`w-4 h-4 rounded-full mx-auto`}
                               style={{ backgroundColor: riskColors[dept.riskColor] }}>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {/* Légende des couleurs */}
              <div className="mt-6 flex flex-wrap gap-6 justify-center">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full" style={{ backgroundColor: riskColors.green }}></div>
                  <span className="text-sm text-gray-600">Faible (&lt; 25%)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full" style={{ backgroundColor: riskColors.yellow }}></div>
                  <span className="text-sm text-gray-600">Modéré (25-50%)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full" style={{ backgroundColor: riskColors.red }}></div>
                  <span className="text-sm text-gray-600">Élevé (&gt; 50%)</span>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p>Aucune donnée de risque disponible</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DepartmentRiskDashboard;