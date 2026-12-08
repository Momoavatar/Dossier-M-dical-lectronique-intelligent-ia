import { useState } from "react";
import Layout from "../components/Layout";
import {
  Box,
  Typography,
  Tabs,
  Tab,
} from "@mui/material";
import { Settings as SettingsIcon } from "lucide-react";
import QuestionSettings from "./gestion-settings/QuestionSettings";
import ConstantTypeSettings from "./gestion-settings/ConstantTypeSettings";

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
      id={`settings-tabpanel-${index}`}
      aria-labelledby={`settings-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          <Typography>{children}</Typography>
        </Box>
      )}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `settings-tab-${index}`,
    "aria-controls": `settings-tabpanel-${index}`,
  };
}

const Settings = () => {
  const [value, setValue] = useState(0);

  const handleChange = (_event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };

  return (
    <Layout>
      <Box
        sx={{
          background: "#f6f8fa",
          minHeight: "100vh",
          py: 4,
          p: 2,
          borderRadius: 3,
        }}
      >
        <Box display="flex" alignItems="center" gap={2} mb={3}>
          <SettingsIcon size={32} color="#1976d2" />
          <Typography variant="h4" fontWeight={700} color="primary.main">
            Paramètres
          </Typography>
        </Box>
        <Box sx={{ width: "100%" }}>
          <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
            <Tabs
              value={value}
              onChange={handleChange}
              aria-label="settings tabs"
            >
              <Tab label="Questions" {...a11yProps(0)} />
              <Tab label="Types de constantes" {...a11yProps(1)} />
            </Tabs>
          </Box>
          <TabPanel value={value} index={0}>
            <QuestionSettings />
          </TabPanel>
          <TabPanel value={value} index={1}>
            <ConstantTypeSettings />
          </TabPanel>
        </Box>
      </Box>
    </Layout>
  );
};

export default Settings;