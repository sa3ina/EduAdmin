import React, { useState, useEffect } from "react";
import { v4 as uuidv4 } from "uuid";
import TextField from "@mui/material/TextField";
import Box from "@mui/material/Box";
import Modal from "@mui/material/Modal";
import { Typography } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormControl from "@mui/material/FormControl";
import FormGroup from "@mui/material/FormGroup";
import Checkbox from "@mui/material/Checkbox";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import RemoveIcon from "@mui/icons-material/Remove";
import InputAdornment from "@mui/material/InputAdornment";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import EditIcon from "@mui/icons-material/Edit";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import { useTranslation } from "react-i18next";
import TeachersTable from "../../components/TeachersTable/index.jsx";
import "./../../i18n.js";
import "./teachers.scss";

const styleadd = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 500,
  maxHeight: "90vh",
  bgcolor: "background.paper",
  boxShadow: 24,
  borderRadius: 2,
  p: 2,
  display: "flex",
  flexDirection: "column",
  gap: 2,
  overflowY: "auto",
};

const styledelete = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 350,
  bgcolor: "background.paper",
  boxShadow: 24,
  borderRadius: 2,
  p: 5,
  display: "flex",
  flexDirection: "column",
  gap: 2,
};

const webUrl = import.meta.env.VITE_WEB_URL;

function Teachers() {
  const { t } = useTranslation();

  const [rows, setRows] = useState([]);
  const [open, setOpen] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [openMore, setOpenMore] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedValue, setSelectedValue] = useState("");
  const [items, setItems] = useState([]);
  const [showPassword, setShowPassword] = useState(false);
  const [value, setValue] = useState("female");
  const [formData, setFormData] = useState({
    name: "",
    className: "",
    email: "",
    mobile: "",
    salary: "",
  });
  const [editFormData, setEditFormData] = useState({
    id: "",
    name: "",
    className: "",
    email: "",
    mobile: "",
    salary: "",
  });
  const [error, setError] = useState(null);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [tableKey, setTableKey] = useState(0);

  const handleOpen = () => setOpen(true);
  const handleClose = () => {
    setOpen(false);
    setFormData({ name: "", className: "", email: "", mobile: "", salary: "" });
    setItems([]);
  };
  const handleCloseEdit = () => {
    setOpenEdit(false);
    setItems([]);
  };
  const handleCloseDelete = () => setOpenDelete(false);
  const handleCloseMore = () => setOpenMore(false);
  const handleSnackbarClose = () => setSnackbarOpen(false);

  const handleMenuClick = (event, teacher) => {
    console.log("Selected teacher for menu:", teacher);
    setAnchorEl(event.currentTarget);
    setSelectedTeacher(teacher);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  const handleOpenEdit = () => {
    if (selectedTeacher) {
      console.log("Opening edit modal with teacher:", selectedTeacher);
      setEditFormData({
        id: selectedTeacher.id || "",
        name: selectedTeacher.teacherName || "",
        className: selectedTeacher.className || "",
        email: selectedTeacher.email || "",
        mobile: selectedTeacher.mobileNumber || "",
        salary: selectedTeacher.salary || "",
      });
      setItems(
        selectedTeacher.className ? selectedTeacher.className.split(", ") : []
      );
    }
    setOpenEdit(true);
    handleCloseMenu();
  };

  const handleOpenDelete = () => {
    console.log("Opening delete modal for teacher:", selectedTeacher);
    setOpenDelete(true);
    handleCloseMenu();
  };

  const handleChange = (event) => {
    setValue(event.target.value);
  };

  const handleChangeAdd = (event) => {
    setSelectedValue(event.target.value);
  };

  const handleAdd = () => {
    if (selectedValue && !items.includes(selectedValue)) {
      setItems([...items, selectedValue]);
      setSelectedValue("");
    }
  };

  const handleDelete = (itemToDelete) => {
    setItems(items.filter((item) => item !== itemToDelete));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditInputChange = (e) => {
    const { name, value } = e.target;
    setEditFormData((prev) => ({ ...prev, [name]: value }));
  };

  const fetchTeachers = async () => {
    try {
      const response = await fetch(webUrl, {
        method: "POST",
        body: JSON.stringify({ method: "getAll", entity: "teacher" }),
        headers: {
          "Content-Type": "text/plain;charset=utf-8",
          "Cache-Control": "no-cache",
        },
      });
      const result = await response.json();
      console.log("Fetch teachers response:", result);
      if (result.result === "success" && result.data) {
        const headers = result.data[0];
        const idCol = headers.findIndex(
          (h) => h.toString().toLowerCase() === "id"
        );
        const nameCol = headers.indexOf("Teacher name");
        const classCol = headers.indexOf("Class");
        const emailCol = headers.indexOf("Email");
        const mobileCol = headers.indexOf("Mobile number");
        const salaryCol = headers.indexOf("Salary");

        if (
          idCol === -1 ||
          nameCol === -1 ||
          classCol === -1 ||
          emailCol === -1 ||
          mobileCol === -1 ||
          salaryCol === -1
        ) {
          console.error(
            "Required columns not found in sheet headers:",
            headers
          );
          setError("Required columns missing in sheet.");
          return;
        }

        const teacherData = result.data.slice(1).map((row, index) => ({
          id: row[idCol] || `temp-${index + 1}`,
          teacherName: row[nameCol] || "",
          className: row[classCol] || "",
          email: row[emailCol] || "",
          mobileNumber: row[mobileCol] ? row[mobileCol].toString() : "",
          salary: row[salaryCol] || "",
        }));
        console.log("Processed teacher data:", teacherData);
        setRows(teacherData);
        setTableKey((prev) => prev + 1); // Force re-render of TeachersTable
        setError(null);
      } else {
        console.error("Fetch teachers failed:", result.message);
      }
    } catch (error) {
      console.error("Error fetching teachers:", error);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const handleAddTeacher = async () => {
    try {
      const newId = uuidv4();
      const newTeacher = {
        id: newId,
        teacherName: formData.name,
        className: items.join(", "),
        email: formData.email,
        mobileNumber: formData.mobile,
        salary: formData.salary,
      };

      setRows((prevRows) => [...prevRows, newTeacher]);
      setTableKey((prev) => prev + 1);

      const payload = {
        method: "update",
        entity: "teacher",
        id: newId,
        name: formData.name,
        className: items.join(", "),
        email: formData.email,
        mobile: formData.mobile,
        salary: formData.salary,
      };
      console.log("Add teacher payload:", payload);
      const response = await fetch(webUrl, {
        method: "POST",
        body: JSON.stringify(payload),
        headers: { "Content-Type": "text/plain;charset=utf-8" },
      });
      const result = await response.json();
      console.log("Add teacher response:", result);
      if (result.result === "success") {
        setSnackbarMessage(t("Teacher added successfully!"));
        setSnackbarOpen(true);
        await delay(1000);
        await fetchTeachers();
        handleClose();
      } else {
        setRows((prevRows) => prevRows.filter((row) => row.id !== newId));
        setTableKey((prev) => prev + 1);
      }
    } catch (error) {
      console.error("Error adding teacher:", error);
    }
  };

  const handleUpdateTeacher = async () => {
    try {
      const payload = {
        method: "update",
        entity: "teacher",
        id: editFormData.id,
        name: editFormData.name,
        className: items.join(", "),
        email: editFormData.email,
        mobile: editFormData.mobile,
        salary: editFormData.salary,
      };
      console.log("Update teacher payload:", payload);
      const response = await fetch(webUrl, {
        method: "POST",
        body: JSON.stringify(payload),
        headers: { "Content-Type": "text/plain;charset=utf-8" },
      });
      const result = await response.json();
      console.log("Update teacher response:", result);
      if (result.result === "success") {
        setSnackbarMessage(t("Teacher updated successfully!"));
        setSnackbarOpen(true);
        await delay(1000);
        await fetchTeachers();
        handleCloseEdit();
      } else {
        setError(result.message || "Failed to update teacher.");
      }
    } catch (error) {
      console.error("Error updating teacher:", error);
      setError("Error updating teacher: " + error.message);
    }
  };

  const handleDeleteTeacher = async () => {
    try {
      if (selectedTeacher && selectedTeacher.id) {
        const payload = {
          method: "delete",
          entity: "teacher",
          id: selectedTeacher.id,
        };
        console.log("Delete teacher payload:", payload);
        const response = await fetch(webUrl, {
          method: "POST",
          body: JSON.stringify(payload),
          headers: { "Content-Type": "text/plain;charset=utf-8" },
        });
        const result = await response.json();
        console.log("Delete teacher response:", result);
        if (result.result === "success") {
          setSnackbarMessage(t("Teacher deleted successfully!"));
          setSnackbarOpen(true);
          await delay(1000);
          await fetchTeachers();
          handleCloseDelete();
        } else {
          setError(result.message || "Failed to delete teacher.");
        }
      } else {
        setError("No teacher selected or missing ID.");
      }
    } catch (error) {
      console.error("Error deleting teacher:", error);
      setError("Error deleting teacher: " + error.message);
    }
  };

  const filteredRows = rows.filter(
    (row) =>
      row.teacherName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      row.className.toLowerCase().includes(searchTerm.toLowerCase()) ||
      row.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      row.mobileNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      row.salary.toString().toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="teachers-container">
      {error && (
        <Typography color="error" sx={{ textAlign: "center", mb: "2" }}>
          {error}
        </Typography>
      )}
      <div className="search-section">
        <div className="left-container">
          <div className="search-container">
            <SearchIcon className="search-icon" />
            <input
              type="text"
              placeholder={t("Search")}
              className="search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="select-container">
            <select className="select-input">
              <option value="someOption">{t("Active")}</option>
              <option value="otherOption">{t("Inactive")}</option>
            </select>
          </div>
        </div>
        <div>
          <button className="add-button" onClick={handleOpen}>
            + {t("Add")}
          </button>
          <Modal
            open={open}
            onClose={handleClose}
            aria-labelledby="modal-modal-title"
            aria-describedby="modal-modal-description"
          >
            <Box sx={styleadd}>
              <IconButton
                onClick={handleClose}
                sx={{ position: "absolute", top: 8, right: 8 }}
              >
                <CloseIcon />
              </IconButton>
              <Typography variant="h6" sx={{ textAlign: "center" }}>
                {t("Add teacher")}
              </Typography>
              <div className="input-rows row row-input">
                <TextField
                  id="outlined-basic"
                  label={t("Full name")}
                  variant="outlined"
                  fullWidth
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="input-rows row row-input">
                <TextField
                  id="outlined-basic"
                  label="Mobile number"
                  variant="outlined"
                  fullWidth
                  name="mobile"
                  value={formData.mobile}
                  onChange={handleInputChange}
                  placeholder="e.g., 507897878"
                  required
                />
              </div>
              <div className="add-list">
                <div className="first-section">
                  <FormControl sx={{ m: 0, minWidth: "85%" }}>
                    <InputLabel id="demo-simple-select-helper-label">
                      Class
                    </InputLabel>
                    <Select
                      labelId="demo-simple-select-helper-label"
                      id="demo-simple-select-helper"
                      value={selectedValue}
                      onChange={handleChangeAdd}
                    >
                      <MenuItem value="Programming">Programming</MenuItem>
                      <MenuItem value="Math">Math</MenuItem>
                      <MenuItem value="Art">Art</MenuItem>
                      <MenuItem value="Biology">Biology</MenuItem>
                      <MenuItem value="Music">Music</MenuItem>
                      <MenuItem value="Geography">Geography</MenuItem>
                    </Select>
                  </FormControl>
                  <button className="add-button" onClick={handleAdd}>
                    Add
                  </button>
                </div>
                <ol
                  style={{
                    listStyle: "none",
                    counterReset: "list-counter",
                  }}
                >
                  {items.map((item, index) => (
                    <li
                      key={index}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        width: "85%",
                        counterIncrement: "list-counter",
                        marginBottom: "10px",
                      }}
                    >
                      <span style={{ marginRight: "4px" }}>{index + 1}.</span>
                      <span style={{ flexGrow: 1 }}>{item}</span>
                      <RemoveIcon
                        className="del-button"
                        onClick={() => handleDelete(item)}
                      />
                    </li>
                  ))}
                </ol>
              </div>
              <div className="salary row">
                <TextField
                  id="outlined-suffix-shrink"
                  className="salary-input col-9"
                  label="Salary"
                  variant="outlined"
                  name="salary"
                  value={formData.salary}
                  onChange={handleInputChange}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">m</InputAdornment>
                      ),
                    },
                  }}
                  required
                />
                <TextField
                  select
                  className="select-time col-3"
                  defaultValue="Monthly"
                  variant="standard"
                  InputProps={{ disableUnderline: true }}
                  sx={{
                    minWidth: 80,
                    border: "1px solid #ccc",
                    borderRadius: "4px",
                    height: "56px",
                    display: "flex",
                    alignItems: "center",
                    "& .MuiInputBase-root": {
                      display: "flex",
                      alignItems: "center",
                      height: "100%",
                    },
                    "& .MuiSelect-select": {
                      display: "flex",
                      alignItems: "center",
                      padding: "10px 14px",
                    },
                    "& .MuiInputBase-input": { padding: "1" },
                  }}
                >
                  <MenuItem value="Monthly">Monthly</MenuItem>
                  <MenuItem value="Hourly">Hourly</MenuItem>
                </TextField>
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <TextField
                  label="Email"
                  variant="outlined"
                  fullWidth
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="button-container">
                <button className="create-button" onClick={handleAddTeacher}>
                  {t("Create")}
                </button>
              </div>
            </Box>
          </Modal>
        </div>
      </div>
      <div className="teachers-section">
        <TeachersTable
          key={tableKey}
          rows={filteredRows}
          t={t}
          setOpenMore={setOpenMore}
          handleMenuClick={handleMenuClick}
          searchTerm={searchTerm}
        />
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleCloseMenu}
          sx={{ "& .MuiPaper-root": { width: "150px" } }}
        >
          <MenuItem onClick={handleOpenEdit}>{t("Edit")}</MenuItem>
          <MenuItem onClick={handleOpenDelete} sx={{ color: "red" }}>
            {t("Delete")}
          </MenuItem>
        </Menu>
        <Modal open={openEdit} onClose={handleCloseEdit}>
          <Box sx={styleadd}>
            <IconButton
              onClick={handleCloseEdit}
              sx={{ position: "absolute", top: 8, right: 8 }}
            >
              <CloseIcon />
            </IconButton>
            <Typography variant="h6" sx={{ textAlign: "center" }}>
              {t("Edit teacher")}
            </Typography>
            <div className="input-rows row row-input">
              <div className="col-6 outlined-basic">
                <TextField
                  id="outlined-basic"
                  label="Full name"
                  variant="outlined"
                  fullWidth
                  name="name"
                  value={editFormData.name}
                  onChange={handleEditInputChange}
                  required
                />
              </div>
              <div className="col-6 outlined-basic">
                <TextField
                  id="outlined-basic"
                  label="Birthday"
                  variant="outlined"
                  fullWidth
                  name="birthday"
                  value={editFormData.birthday || ""}
                  onChange={handleEditInputChange}
                />
              </div>
            </div>
            <div className="input-rows row row-input">
              <div className="col-6 outlined-basic">
                <TextField
                  id="outlined-basic"
                  label="FIN"
                  variant="outlined"
                  className="outlined-basic"
                  fullWidth
                  name="fin"
                  value={editFormData.fin || ""}
                  onChange={handleEditInputChange}
                />
              </div>
              <div className="col-6 outlined-basic">
                <TextField
                  id="outlined-basic"
                  label="Seriya"
                  variant="outlined"
                  className="outlined-basic"
                  fullWidth
                  name="seria"
                  value={editFormData.seria || ""}
                  onChange={handleEditInputChange}
                />
              </div>
            </div>
            <div className="input-rows row row-input">
              <div className="col-6 outlined-basic">
                <TextField
                  id="outlined-basic"
                  label="Mobile number"
                  variant="outlined"
                  className="outlined-basic"
                  fullWidth
                  name="mobile"
                  value={editFormData.mobile}
                  onChange={handleEditInputChange}
                  placeholder="e.g., 507897878"
                  required
                />
              </div>
              <div className="col-6 outlined-basic">
                <TextField
                  id="outlined-basic"
                  label="Work experience"
                  variant="outlined"
                  className="outlined-basic"
                  fullWidth
                  name="workExperience"
                  value={editFormData.workExperience || ""}
                  onChange={handleEditInputChange}
                />
              </div>
            </div>
            <TextField
              id="outlined-basic"
              label="Health status"
              variant="outlined"
              className="outlined-basic"
              fullWidth
              name="healthStatus"
              value={editFormData.healthStatus || ""}
              onChange={handleEditInputChange}
            />
            <FormControl>
              <p>Marital status</p>
              <RadioGroup
                aria-labelledby="demo-controlled-radio-buttons-group"
                name="controlled-radio-buttons-group"
                value={value}
                onChange={handleChange}
                className="row row-input"
                sx={{ display: "flex", flexDirection: "row" }}
              >
                <FormControlLabel
                  value="married"
                  control={<Radio />}
                  label="Married"
                  className="radio-input col-6"
                  sx={{ margin: 0 }}
                />
                <FormControlLabel
                  value="single"
                  control={<Radio />}
                  label="Single"
                  className="radio-input col-6"
                  sx={{ margin: 0 }}
                />
              </RadioGroup>
            </FormControl>
            <FormGroup>
              <p>Department</p>
              <div className="checkbox">
                <FormControlLabel
                  control={<Checkbox sx={{ color: "lightgrey" }} />}
                  label="AZ"
                />
                <FormControlLabel
                  control={<Checkbox sx={{ color: "lightgrey" }} />}
                  label="EN"
                />
                <FormControlLabel
                  control={<Checkbox sx={{ color: "lightgrey" }} />}
                  label="RU"
                />
              </div>
            </FormGroup>
            <div className="add-list">
              <div className="first-section">
                <FormControl sx={{ m: 0, minWidth: "85%" }}>
                  <InputLabel id="demo-simple-select-helper-label">
                    Class
                  </InputLabel>
                  <Select
                    labelId="demo-simple-select-helper-label"
                    id="demo-simple-select-helper"
                    value={selectedValue}
                    onChange={handleChangeAdd}
                  >
                    <MenuItem value="Programming">Programming</MenuItem>
                    <MenuItem value="Math">Math</MenuItem>
                    <MenuItem value="Art">Art</MenuItem>
                    <MenuItem value="Biology">Biology</MenuItem>
                    <MenuItem value="Music">Music</MenuItem>
                    <MenuItem value="Geography">Geography</MenuItem>
                  </Select>
                </FormControl>
                <button className="add-button" onClick={handleAdd}>
                  Add
                </button>
              </div>
              <ol
                style={{
                  listStyle: "none",
                  counterReset: "list-counter",
                }}
              >
                {items.map((item, index) => (
                  <li
                    key={index}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      width: "85%",
                      counterIncrement: "list-counter",
                      marginBottom: "10px",
                    }}
                  >
                    <span style={{ marginRight: "4px" }}>{index + 1}.</span>
                    <span style={{ flexGrow: 1 }}>{item}</span>
                    <RemoveIcon
                      className="del-button"
                      onClick={() => handleDelete(item)}
                    />
                  </li>
                ))}
              </ol>
            </div>
            <div className="salary row">
              <TextField
                id="outlined-suffix-shrink"
                className="salary-input col-9"
                label="Salary"
                variant="outlined"
                name="salary"
                value={editFormData.salary}
                onChange={handleEditInputChange}
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">m</InputAdornment>
                    ),
                  },
                }}
                required
              />
              <TextField
                select
                className="select-time col-3"
                defaultValue="Monthly"
                variant="standard"
                InputProps={{ disableUnderline: true }}
                sx={{
                  minWidth: 80,
                  border: "1px solid #ccc",
                  borderRadius: "4px",
                  height: "56px",
                  display: "flex",
                  alignItems: "center",
                  "& .MuiInputBase-root": {
                    display: "flex",
                    alignItems: "center",
                    height: "100%",
                  },
                  "& .MuiSelect-select": {
                    display: "flex",
                    alignItems: "center",
                    padding: "10px 14px",
                  },
                  "& .MuiInputBase-input": { padding: "1" },
                }}
              >
                <MenuItem value="Monthly">Monthly</MenuItem>
                <MenuItem value="Hourly">Hourly</MenuItem>
              </TextField>
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              <TextField
                label="Email"
                variant="outlined"
                fullWidth
                name="email"
                value={editFormData.email}
                onChange={handleEditInputChange}
                required
              />
              <TextField
                label="Password"
                type={showPassword ? "text" : "password"}
                variant="outlined"
                fullWidth
                name="password"
                value={editFormData.password || ""}
                onChange={handleEditInputChange}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </div>
            <div className="button-container">
              <button className="create-button" onClick={handleUpdateTeacher}>
                {t("Save")}
              </button>
            </div>
          </Box>
        </Modal>
        <Modal open={openDelete} onClose={handleCloseDelete}>
          <Box sx={styledelete}>
            <Typography sx={{ textAlign: "center" }}>
              {t("ConfirmDeleteTeacher", {
                name: selectedTeacher?.teacherName?.split(" ")[0] || "",
              })}
            </Typography>
            <Box
              sx={{
                display: "flex",
                mt: 2,
                justifyContent: "space-around",
                gap: 1,
              }}
            >
              <button className="cancel-button" onClick={handleCloseDelete}>
                {t("Cancel")}
              </button>
              <button className="delete-button" onClick={handleDeleteTeacher}>
                {t("Delete")}
              </button>
            </Box>
          </Box>
        </Modal>
      </div>
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={handleSnackbarClose}
          severity="success"
          sx={{ width: "100%" }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </div>
  );
}

export default Teachers;
