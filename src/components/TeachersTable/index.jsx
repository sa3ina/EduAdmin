import React from "react";

import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  useMediaQuery,
  Typography,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";

const TeachersTable = ({
  t,
  setOpenMore,
  handleMenuClick,
  searchTerm = { searchTerm },
}) => {
  const isMobile = useMediaQuery("(max-width:900px)");
  const [rows, setRows] = React.useState([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [teachers, setTeachers] = React.useState([]);
  const [lessons, setLessons] = React.useState([]);
  const filteredRows = teachers.filter(
    (row) =>
      row.teacherName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      row.className.toLowerCase().includes(searchTerm.toLowerCase()) ||
      row.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      row.mobileNumber.toString().includes(searchTerm) ||
      row.salary.toString().toLowerCase().includes(searchTerm.toLowerCase())
  );

  React.useEffect(() => {
    const webUrl = import.meta.env.VITE_WEB_URL;

    const fetchTeachers = async () => {
      const res = await fetch(webUrl, {
        method: "POST",
        body: JSON.stringify({ method: "getAll", entity: "teacher" }),
        headers: { "Content-Type": "text/plain;charset=utf-8" },
      });
      const json = await res.json();
      console.log("teacher", json);
      if (json.result === "success" && json.data) {
        const headers = json.data[0];
        const teacherCol = headers.indexOf("Teacher name");
        const classCol = headers.indexOf("Class");
        const emailCol = headers.indexOf("Email");
        const mobileCol = headers.indexOf("Mobile number");
        const salaryCol = headers.indexOf("Salary");

        return json.data.slice(1).map((row) => ({
          id: row[headers.indexOf("Id")],
          teacherName: row[teacherCol] || "",
          className: row[classCol] || "",
          email: row[emailCol] || "",
          mobileNumber: row[mobileCol] || "",
          salary: row[salaryCol] || "",
        }));
      }
      throw new Error("Failed to load teachers");
    };

    const fetchLessons = async () => {
      const res = await fetch(webUrl, {
        method: "POST",
        body: JSON.stringify({ method: "getAll", entity: "lesson" }),
        headers: { "Content-Type": "text/plain;charset=utf-8" },
      });
      const json = await res.json();
      console.log("lesson", json);
      if (json.result === "success" && json.data) {
        const headers = json.data[0];
        return json.data.slice(1).map((row) => ({
          teacherId: row[headers.indexOf("TeacherID")],
          date: row[headers.indexOf("Date")],
          time: row[headers.indexOf("Time Slot")],
          className: row[headers.indexOf("Class")],
          status: row[headers.indexOf("Status")],
          student: row[headers.indexOf("Student Name")],
        }));
      }
      throw new Error("Failed to load lessons");
    };

    const fetchAllData = async () => {
      setIsLoading(true);
      try {
        const [teachersData, lessonsData] = await Promise.all([
          fetchTeachers(),
          fetchLessons(),
        ]);

        setTeachers(teachersData);
        setLessons(lessonsData);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAllData();
  }, []);
  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (isMobile) {
    return (
      <Box display="flex" flexDirection="column">
        {rows.map((row) => (
          <Box
            key={row.teacherName}
            p={2}
            border="1px solid rgba(0, 0, 0, 0.1)"
            bgcolor="white"
          >
            {[
              { label: t("Teacher name"), value: row.teacherName },
              { label: t("Class"), value: row.className },
              { label: t("Email"), value: row.email },
              { label: t("Mobile number"), value: row.mobileNumber },
              { label: t("Salary"), value: row.salary },
            ].map(({ label, value }) => (
              <Box key={label}>
                <Typography variant="body2" color="gray">
                  {label}
                </Typography>
                <Typography variant="body1">{value}</Typography>
              </Box>
            ))}

            <Box
              mt={1}
              display="flex"
              justifyContent="space-between"
              alignItems="center"
            >
              <Typography
                sx={{
                  textDecoration: "underline",
                  cursor: "pointer",
                }}
                onClick={() => setOpenMore(true)}
              >
                More
              </Typography>
              <IconButton onClick={(e) => handleMenuClick(e, row.teacherName)}>
                <MoreVertIcon />
              </IconButton>
            </Box>
          </Box>
        ))}
      </Box>
    );
  }

  return (
    <TableContainer component={Paper} elevation={0}>
      <Table sx={{ "& td, & th": { padding: "10px 20px" } }}>
        <TableHead>
          <TableRow>
            <TableCell sx={{ color: "grey" }}>{t("Teacher name")}</TableCell>
            <TableCell
              sx={{ color: "grey", borderLeft: "1px solid rgba(0, 0, 0, 0.1)" }}
            >
              {t("Class")}
            </TableCell>
            <TableCell
              sx={{ color: "grey", borderLeft: "1px solid rgba(0, 0, 0, 0.1)" }}
            >
              {t("Email")}
            </TableCell>
            <TableCell
              sx={{ color: "grey", borderLeft: "1px solid rgba(0, 0, 0, 0.1)" }}
            >
              {t("Mobile number")}
            </TableCell>
            <TableCell
              sx={{ color: "grey", borderLeft: "1px solid rgba(0, 0, 0, 0.1)" }}
            >
              {t("Salary")}
            </TableCell>
            <TableCell
              sx={{ color: "grey", borderLeft: "1px solid rgba(0, 0, 0, 0.1)" }}
            ></TableCell>
            <TableCell
              sx={{ color: "grey", borderLeft: "1px solid rgba(0, 0, 0, 0.1)" }}
            ></TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {filteredRows.map((row) => (
            <TableRow key={row.teacherName}>
              <TableCell sx={{ borderLeft: "1px solid rgba(0, 0, 0, 0.1)" }}>
                {row.teacherName}
              </TableCell>
              <TableCell sx={{ borderLeft: "1px solid rgba(0, 0, 0, 0.1)" }}>
                {row.className}
              </TableCell>
              <TableCell sx={{ borderLeft: "1px solid rgba(0, 0, 0, 0.1)" }}>
                {row.email}
              </TableCell>
              <TableCell sx={{ borderLeft: "1px solid rgba(0, 0, 0, 0.1)" }}>
                {row.mobileNumber}
              </TableCell>
              <TableCell sx={{ borderLeft: "1px solid rgba(0, 0, 0, 0.1)" }}>
                {row.salary}
              </TableCell>
              <TableCell
                sx={{
                  borderLeft: "1px solid rgba(0, 0, 0, 0.1)",
                  padding: "5px !important",
                  textDecoration: "underline",
                  cursor: "pointer",
                }}
                align="center"
                onClick={() => setOpenMore(true)}
              >
                More
              </TableCell>
              <TableCell
                sx={{
                  borderLeft: "1px solid rgba(0, 0, 0, 0.1)",
                  padding: "1px !important",
                }}
                align="center"
              >
                <IconButton
                  onClick={(e) => handleMenuClick(e, row.teacherName)}
                >
                  <MoreVertIcon />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default TeachersTable;
