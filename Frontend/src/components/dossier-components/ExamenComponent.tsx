import {
  Box,
  Tab,
} from "@mui/material";
import { useState } from "react";
import { TabList, TabPanel, TabContext } from "@mui/lab";
import MedicalImagingComponent from "./imagerie-medical/MedicalImagingComponent";
import BilanBiologiqueComponent from "./bilan/BilanBiologiqueComponent";
interface ExamenProps {
  onRefetch: (message: string) => void;
  consultationId: number;
}

const ExamenComponent = ({ consultationId, onRefetch }: ExamenProps) => {
  // store the index in localstorage to avoid losing it while refetching
  const [tabIndex, setTabIndex] = useState(()=>{
    return localStorage.getItem("examTab") || '1';
  });
  const handleTabChange = (_event: React.SyntheticEvent, tabIndex: string) => {
    localStorage.setItem("examTab", tabIndex);
    setTabIndex(tabIndex);
  };

  return (
      <TabContext
        value={tabIndex}
      >
        <Box display="flex" justifyContent="center">
          <TabList
          onChange={handleTabChange}
          aria-label="Tab for section"
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            ".MuiTab-root": {
              fontWeight: 500,
              fontSize: "1rem",
              borderRadius: 1,
              mx: 1,
            },
            ".Mui-selected": { color: "primary.main" },
          }}
        >
          <Tab label="Imagerie medical" value="1" />
          <Tab label="Bilan biologique" value="2" />
        </TabList>
        </Box>
        
        <TabPanel value="1" sx={{px: 0, py: 1}}>
        {consultationId && <MedicalImagingComponent consultationId={consultationId} onRefetch={onRefetch} />}
        </TabPanel>
        <TabPanel value="2" sx={{px: 0, py: 1}}>
        {consultationId && <BilanBiologiqueComponent consultationId={consultationId} onRefetch={onRefetch} />}

        </TabPanel>
      </TabContext>

  );
};

export default ExamenComponent;
