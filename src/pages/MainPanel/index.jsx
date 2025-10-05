import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Box from "@mui/material/Box";
import "./mainPanel.scss";
import "../../styles/grid.scss";
import MainPanelTeacherTable from "../../components/MainPanelTeacherTable";
import MainPanelStudentTable from "../../components/MainPanelStudentTable";
import MainPanelControls from "../../components/MainPanelControls";

function CustomTabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

CustomTabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.number.isRequired,
  value: PropTypes.number.isRequired,
};

function a11yProps(index) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

const MainPanel = () => {
  const [value, setValue] = useState(0);
  const [filters, setFilters] = useState({});
  const [teacherFilter, setTeacherFilter] = useState("Ali Aliyev");
  const [teachers, setTeachers] = useState([]);

  const webUrl = import.meta.env.VITE_WEB_URL;

  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const fetchWithRetry = async (url, options, retries = 3, delayMs = 2000) => {
    for (let i = 0; i < retries; i++) {
      try {
        const response = await fetch(url, options);
        const json = await response.json();
        if (
          json.result === "error" &&
          json.message.includes("Too many simultaneous invocations")
        ) {
          if (i === retries - 1) throw new Error(json.message);
          await delay(delayMs);
          continue;
        }
        return json;
      } catch (err) {
        if (i === retries - 1) throw err;
        await delay(delayMs);
      }
    }
  };

  useEffect(() => {
    const fetchTeachers = async () => {
      try {
        const teacherRes = await fetchWithRetry(
          webUrl,
          {
            method: "POST",
            body: JSON.stringify({ method: "getAll", entity: "teacher" }),
            headers: { "Content-Type": "text/plain;charset=utf-8" },
          },
          3,
          2000
        );
        console.log("Teachers API response:", teacherRes);
        if (teacherRes.result === "success" && teacherRes.data) {
          const teacherHeaders = teacherRes.data[0];
          const idCol = teacherHeaders.indexOf("Id");
          const nameCol = teacherHeaders.indexOf("Teacher name");
          if (idCol === -1 || nameCol === -1) {
            console.error(
              "Teacher columns not found: Id or Teacher name missing"
            );
            return;
          }
          const teacherData = teacherRes.data.slice(1).map((row) => ({
            id: String(row[idCol]),
            name: row[nameCol],
          }));
          console.log("Processed teacher data:", teacherData);
          setTeachers(teacherData);
          if (!teacherData.some((t) => t.name === teacherFilter)) {
            setTeacherFilter(teacherData[0]?.name || "Ali Aliyev");
          }
        } else {
          console.error("No teacher data or error:", teacherRes);
        }
      } catch (err) {
        console.error("Error fetching teachers:", err);
      }
    };

    fetchTeachers();
  }, []);

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  const handleApply = (newFilters) => {
    setFilters(newFilters);
    if (newFilters.name && value === 0) {
      setTeacherFilter(newFilters.name);
    }
  };

  const handleClear = () => {
    setFilters({});
    if (value === 0) {
      setTeacherFilter("Ali Aliyev");
    }
  };

  return (
    <>
      <div className="main-panel">
        <div className="tab-header">
          <div className="tab-container">
            <Tabs
              value={value}
              onChange={handleChange}
              aria-label="basic tabs example"
            >
              <Tab
                label="Teacher"
                {...a11yProps(0)}
                className={`${
                  value === 0 ? "active-tab" : "inactive-tab"
                } tab-element col-1`}
              />
              <Tab
                label="Student"
                {...a11yProps(1)}
                className={`${
                  value === 1 ? "active-tab" : "inactive-tab"
                } tab-element col-1`}
              />
            </Tabs>
          </div>
        </div>
        <div className="tab-wrapper">
          <div className="tab-container">
            <CustomTabPanel value={value} index={0} className="tab-panel">
              <MainPanelControls
                onApply={handleApply}
                onClear={handleClear}
                teacherNames={teachers.map((t) => t.name)}
              />
              <MainPanelTeacherTable
                teacherFilter={teacherFilter}
                filters={filters}
                teachers={teachers}
              />
            </CustomTabPanel>
            <CustomTabPanel value={value} index={1} className="tab-panel">
              <MainPanelControls
                onApply={(filters) => {
                  console.log("Apply filters:", filters);
                }}
                onClear={() => {
                  console.log("Clear filters");
                }}
              />
              <MainPanelStudentTable />
            </CustomTabPanel>
          </div>
        </div>
      </div>
    </>
  );
};

export default MainPanel;
