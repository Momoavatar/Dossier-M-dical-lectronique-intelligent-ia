import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, LineChart, Line, Legend
} from 'recharts';
import { Calendar, TrendingUp, Users, Percent } from 'lucide-react';
import {
  Box, Typography, FormControl, InputLabel, Select, MenuItem
} from '@mui/material';
import api from "../../api/Axios";
import type {
  AbsenteeismTotalRate,
  AbsenteeismDepartmentRate,
  AbsenteeismAverageDuration,
  AvailableMonth
} from './interfaces/absenteeism.types';

const AbsenteeismDashboard: React.FC = () => {
  const [totalRate, setTotalRate] = useState<AbsenteeismTotalRate[]>([]);
  const [deptRate, setDeptRate] = useState<AbsenteeismDepartmentRate[]>([]);
  const [avgDuration, setAvgDuration] = useState<AbsenteeismAverageDuration[]>([]);
  const [availableMonths, setAvailableMonths] = useState<AvailableMonth[]>([]);
  const [selectedMonth, setSelectedMonth] = useState<string>('');
  const [loading, setLoading] = useState(true);

  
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
      const [totalRes, deptRes, avgRes, monthsRes] = await Promise.all([
        api.get("/statistics/absenteeism/total-rate"),
        api.get("/statistics/absenteeism/department-rate"),
        api.get("/statistics/absenteeism/average-duration"),
        api.get("/statistics/available-months"),
      ]);
      setTotalRate(totalRes.data);
      setDeptRate(deptRes.data);
      setAvgDuration(avgRes.data);
      setAvailableMonths(monthsRes.data);
    } catch (err) {
      console.error("Erreur lors du chargement des KPI Absentéisme:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchFilteredData = async (month: number, year: number) => {
    try {
      setLoading(true);
      const [totalRes, deptRes, avgRes] = await Promise.all([
        api.get(`/statistics/absenteeism/total-rate?month=${month}&year=${year}`),
        api.get(`/statistics/absenteeism/department-rate?month=${month}&year=${year}`),
        api.get(`/statistics/absenteeism/average-duration?month=${month}&year=${year}`),
      ]);
      setTotalRate(totalRes.data);
      setDeptRate(deptRes.data);
      setAvgDuration(avgRes.data);
    } catch (err) {
      console.error("Erreur lors du chargement des données filtrées:", err);
    } finally {
      setLoading(false);
    }
  };

  const getCurrentMonthData = () => {
    if (!selectedMonth) {
      return {
        dept: deptRate[deptRate.length - 1] || null,
        avg: avgDuration[avgDuration.length - 1] || null,
        total: totalRate[totalRate.length - 1] || null
      };
    }
    const [month, year] = selectedMonth.split('-').map(Number);
    return {
      dept: deptRate.find(d => d.month === month && d.year === year) || null,
      avg: avgDuration.find(d => d.month === month && d.year === year) || null,
      total: totalRate.find(d => d.month === month && d.year === year) || null,
    };
  };

  const currentData = getCurrentMonthData();

  const CustomBarTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border rounded shadow">
          <p className="font-semibold">{data.department}</p>
          <p>Taux d'arrêt maladie: <span className="font-bold">{payload[0].value.toFixed(1)}%</span></p>
          <p>Employes ayant un certificat: <span className="font-bold">{data.employeesWithCertificate}</span></p>
          <p>Total employes: <span className="font-bold">{data.totalEmployees}</span></p>
        </div>
      );
    }
    return null;
  };

  const CustomLineTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border rounded shadow">
          <p className="font-semibold">{data.department}</p>
          <p>Durée moyenne: <span className="font-bold">{payload[0].value.toFixed(1)} jours</span></p>
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-32 bg-gray-200 rounded-lg"></div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="h-96 bg-gray-200 rounded-lg"></div>
            <div className="h-96 bg-gray-200 rounded-lg"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 space-y-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header + filtre */}
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={4}>
          <Box display="flex" alignItems="center" gap={2}>
            <Users size={28} className="text-blue-500" />
            <Typography variant="h5" fontWeight={700} className="text-gray-800">
              Tableau de Bord - Arrêt maladie
            </Typography>
          </Box>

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

        {/* Cadran global */}
        <div className="bg-white p-6 rounded-xl shadow-lg flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Percent className="text-purple-500" size={36} />
            <div>
              <h3 className="text-lg font-bold text-gray-800">Taux global d'arrêt maladie</h3>
              <p className="text-gray-500">
                {selectedMonth ? "Mois sélectionné" : selectedMonth}
              </p>
            </div>
          </div>
          <div className="text-4xl font-extrabold text-purple-600">
            {currentData.total ? `${currentData.total.absenteeismRate.toFixed(1)}%` : "--"}
          </div>
        </div>

        {/* Deux graphiques côte à côte */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         {/* Taux par département (horizontal ranking) */}
            <div className="bg-white p-6 rounded-xl shadow-lg">
            <div className="flex items-center gap-3 mb-4">
                <TrendingUp className="text-blue-500" size={24} />
                <h3 className="text-lg font-bold text-gray-800">Taux par département</h3>
            </div>
            {currentData.dept ? (
                <ResponsiveContainer width="100%" height={350}>
                <BarChart 
                    data={currentData.dept.departments} 
                    layout="vertical"   // <-- clé pour barres horizontales
                    margin={{ top: 20, right: 30, left: 40, bottom: 20 }}
                >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis type="category" dataKey="department" width={100} />
                    <Tooltip content={<CustomBarTooltip />} />
                    <Bar 
                    dataKey="absenteeismRate" 
                    fill="#3B82F6" 
                    radius={[0, 6, 6, 0]} // arrondi à gauche
                    barSize={20} // optionnel : finesse des barres
                    />
                </BarChart>
                </ResponsiveContainer>
            ) : (
                <p className="text-gray-500 text-center">Aucune donnée disponible</p>
            )}
            </div>


          {/* Durée moyenne */}
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <div className="flex items-center gap-3 mb-4">
              <Calendar className="text-green-500" size={24} />
              <h3 className="text-lg font-bold text-gray-800">Durée moyenne par département (jours)</h3>
            </div>
            {currentData.avg ? (
              <ResponsiveContainer width="100%" height={350}>
                <LineChart data={currentData.avg.departments}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="department" />
                  <YAxis />
                  <Tooltip content={<CustomLineTooltip />} />
                  <Legend />
                  <Line type="monotone" dataKey="averageDuration" stroke="#10B981" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-500 text-center">Aucune donnée disponible</p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default AbsenteeismDashboard;
