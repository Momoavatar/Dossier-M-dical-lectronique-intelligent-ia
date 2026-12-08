import { Gauge } from "lucide-react";
import Layout from "../components/Layout";
import { Typography, Box, Tabs, Tab } from "@mui/material";
import api from "../api/Axios";
import { useState, useEffect } from "react";
import DashboardCard from "../components/DashboardCard";
import DepartmentRiskDashboard from "../components/dashbord-components/DepartmentRiskDashboard";
import AbsenteeismDashboard from "../components/dashbord-components/AbsenteeismDashord";
import AnnualConsultationChart from "../components/dashbord-components/annualConsultation";
import TopDiseaseChart from "../components/dashbord-components/TopDiseaseChart";
import TopDrugChart from "../components/dashbord-components/TopDrugChart";
import ExportButton from "../components/dashbord-components/ExportButton";
import { useAuth } from "../components/AuthContext";
interface Stats {
  total_patient: number | 0;
  total_consultation: number | 0;
  consultation_rate: number | 0;
  annualVisitRate: number | 0; 
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`dashboard-tabpanel-${index}`}
      aria-labelledby={`dashboard-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ pt: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `dashboard-tab-${index}`,
    'aria-controls': `dashboard-tabpanel-${index}`,
  };
}

const DashBoardPage = () => {
  const [stats, setStats] = useState<Stats>();
  const [tabValue, setTabValue] = useState(0);
  const { hasPermission } = useAuth();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/statistics');
        const annualVisit = await api.get('/statistics/annual-visit');
        setStats({
          ...response.data,
          annualVisitRate: annualVisit.data.annualVisitRate,
        });
      } catch (error) {
        console.error(error);
      }
    };
    fetchStats();
  }, []);

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  return (
    <Layout>
      <Box sx={{ background: '#f6f8fa', minHeight: '100vh', py: 4, p: 2, borderRadius: 3 }}>
        <Box display='flex' alignItems='center' gap={2} mb={3}>
          <Gauge size={32} color="#1976d2" />
          <Typography variant="h4" fontWeight={700} color="primary.main">
            Dashboard
          </Typography>
        </Box>
       {hasPermission('view_department_metrics') && 
        <Box display="flex" justifyContent="flex-end" mb={2}>
          <ExportButton />
        </Box>}

        {/* Navigation par onglets */}
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs 
            value={tabValue} 
            onChange={handleTabChange} 
            aria-label="dashboard tabs"
            sx={{
              '& .MuiTab-root': {
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '1rem',
              }
            }}
          >
            <Tab label="Vue d'ensemble" {...a11yProps(0)} />
            {hasPermission("view_department_metrics") && <Tab label="Vue Départements" {...a11yProps(1)} />}
            {hasPermission("view_department_metrics") && <Tab label="Arrêt maladie" {...a11yProps(2)} />}
          </Tabs>
        </Box>

        {/* Onglet Vue d'ensemble */}
        <TabPanel value={tabValue} index={0}>
          <section className="flex flex-wrap justify-center gap-6 max-w-6xl mx-auto">
            <DashboardCard 
              value={stats?.total_patient ? stats.total_patient : 0} 
              title="Nombre de patients"
            />
            <DashboardCard 
              value={stats?.total_consultation ? stats.total_consultation : 0} 
              title="Nombre de consultations"
            />
            <DashboardCard 
              value={stats?.consultation_rate ? stats.consultation_rate : 0} 
              title="Taux de consultation du mois" 
              type="rate"
            />
             <div className="mt-4 w-[90%] sm:w-[45%] md:w-[30%] lg:w-[22%]">
              <DashboardCard 
                value={stats?.annualVisitRate ? stats.annualVisitRate : 0}
                title="Taux de visite médicale annuelle"
                type="rate"
              />
            </div>
          </section>

          {hasPermission('view_general_metrics')
          &&
          <>
            <section className="max-w-7xl mx-auto">
              <AnnualConsultationChart />
            </section>
            <section className="max-w-7xl mx-auto mt-8 flex flex-wrap justify-around">
              <div className="w-full md:w-1/2 p-2">
                <TopDiseaseChart />
              </div>
              <div className="w-full md:w-1/2 p-2">
                <TopDrugChart />
              </div>
            </section>
          </>}
          
        </TabPanel>

        {/* Onglet Vue departement */}
        {hasPermission("view_department_metrics") &&
          <TabPanel value={tabValue} index={1}>
          <DepartmentRiskDashboard />
        </TabPanel>}

        {/* Section sur l'absentéisme */}
        {hasPermission("view_department_metrics") &&
          <TabPanel value={tabValue} index={2}>
          <AbsenteeismDashboard />
        </TabPanel>}
      </Box>
    </Layout>
  );
};

export default DashBoardPage;