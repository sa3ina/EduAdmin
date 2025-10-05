import React, { useEffect, useState, useMemo } from "react";
import "./mainPanelTable.scss";

const MainPanelTeacherTable = ({ teacherFilter, filters, teachers }) => {
  const [lessons, setLessons] = useState([]);
  const [schedule, setSchedule] = useState({});
  const [scheduleDays, setScheduleDays] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedCell, setSelectedCell] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Set to May 19, 2025, to match lesson data
  const TODAY = new Date("2025-05-19T13:13:00+04:00");
  const daysOfWeek = ["Mon.", "Tue.", "Wed.", "Thu.", "Fri.", "Sat.", "Sun."];
  const timeSlots = [
    "10:00 - 11:30",
    "11:30 - 13:00",
    "13:00 - 14:30",
    "14:30 - 16:00",
    "16:00 - 17:30",
    "17:30 - 19:00",
  ];

  const webUrl = import.meta.env.VITE_WEB_URL;

  const weekRange = useMemo(() => {
    const startOfWeek = new Date(TODAY);
    startOfWeek.setDate(
      TODAY.getDate() - TODAY.getDay() + (TODAY.getDay() === 0 ? -6 : 1)
    );
    const range = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      return {
        day: daysOfWeek[i],
        date: date.toLocaleDateString("en-US", {
          day: "numeric",
          month: "short",
        }),
        dateStr: date.toISOString().split("T")[0],
      };
    });
    console.log("Week range:", range);
    return range;
  }, []);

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
    const fetchLessons = async () => {
      setIsLoading(true);
      try {
        const lessonRes = await fetchWithRetry(
          webUrl,
          {
            method: "POST",
            body: JSON.stringify({ method: "getAll", entity: "lesson" }),
            headers: { "Content-Type": "text/plain;charset=utf-8" },
          },
          3,
          2000
        );
        console.log("Lessons API response:", lessonRes);
        if (lessonRes.result === "success" && lessonRes.data) {
          const lessonHeaders = lessonRes.data[0];
          console.log("Lesson headers:", lessonHeaders);
          const teacherIdCol = lessonHeaders.indexOf("TeacherID");
          const dateCol = lessonHeaders.indexOf("Date");
          const timeCol = lessonHeaders.indexOf("Time Slot");
          const classCol = lessonHeaders.indexOf("Class");
          const statusCol = lessonHeaders.indexOf("Status");
          const studentCol = lessonHeaders.indexOf("Student Name");
          if (
            teacherIdCol === -1 ||
            dateCol === -1 ||
            timeCol === -1 ||
            classCol === -1 ||
            statusCol === -1 ||
            studentCol === -1
          ) {
            console.error("Lesson columns not found");
            return;
          }
          const lessonData = lessonRes.data.slice(1).map((row) => ({
            teacherId: String(row[teacherIdCol]),
            date: row[dateCol],
            time: row[timeCol],
            className: row[classCol],
            status: row[statusCol],
            student: row[studentCol],
          }));
          console.log("Processed lesson data:", lessonData);
          setLessons(lessonData);
          setScheduleDays(weekRange);
        } else {
          console.error("No lesson data or error:", lessonRes);
        }
      } catch (err) {
        console.error("Error fetching lessons:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLessons();
  }, [weekRange]);

  useEffect(() => {
    console.log("Schedule useEffect triggered with:", {
      teacherFilter,
      filters,
    });
    if (!teacherFilter || lessons.length === 0 || teachers.length === 0) {
      console.log("Skipping schedule build: missing data");
      setSchedule({});
      return;
    }

    const { status, fromDate, toDate } = filters || {};
    const normalizeTime = (time) =>
      time.replace(/–|-/g, " - ").trim().toLowerCase();
    const normalizedTimeSlots = timeSlots.map((t) => normalizeTime(t));
    console.log("Normalized time slots:", normalizedTimeSlots);
    const scheduleMap = {};

    const selectedTeacher = teachers.find((t) => t.name === teacherFilter);
    if (!selectedTeacher) {
      console.warn("No teacher found for filter:", teacherFilter);
      setSchedule({});
      return;
    }

    weekRange.forEach((dayObj, i) => {
      lessons.forEach((lesson, lessonIdx) => {
        let lessonDate;
        if (lesson.date instanceof Date) {
          lessonDate = lesson.date.toISOString().split("T")[0];
        } else if (
          typeof lesson.date === "string" &&
          lesson.date.includes("T")
        ) {
          lessonDate = new Date(lesson.date).toISOString().split("T")[0];
        } else {
          lessonDate = lesson.date.split(" ")[0];
        }

        const isWithinDateRange =
          (!fromDate || lessonDate >= fromDate) &&
          (!toDate || lessonDate <= toDate);
        if (!isWithinDateRange) return;

        const matchesTeacher = lesson.teacherId === selectedTeacher.id;
        if (!matchesTeacher) return;

        const matchesStatus =
          !status || lesson.status?.toLowerCase() === status.toLowerCase();
        if (!matchesStatus) return;

        if (lessonDate === dayObj.dateStr) {
          const normalized = normalizeTime(lesson.time);
          const timeIdx = normalizedTimeSlots.indexOf(normalized);
          console.log(
            `Time slot match for lesson ${lessonIdx}: normalized=${normalized}, timeIdx=${timeIdx}`
          );
          if (timeIdx !== -1) {
            const key = `${i}-${timeIdx}`;
            console.log(
              `Adding to scheduleMap at key ${key}: subject=${lesson.className}, teacher=${selectedTeacher.name}`
            );
            scheduleMap[key] = {
              subject: lesson.className,
              status: lesson.status?.toLowerCase(),
              student: lesson.student || "Unknown",
              teacherName: selectedTeacher.name,
            };
          } else {
            console.warn(
              `No matching time slot for lesson ${lessonIdx}: normalized=${normalized}`
            );
          }
        }
      });
    });

    console.log("Final schedule:", scheduleMap);
    setSchedule(scheduleMap);
  }, [teacherFilter, lessons, weekRange, teachers, filters]);

  const getStatusClass = (status = "") => {
    switch (status.toLowerCase()) {
      case "unviewed":
        return "unviewed";
      case "canceled":
        return "canceled";
      case "confirmed":
      case "present":
        return "confirmed";
      case "absent":
        return "absent";
      default:
        return "";
    }
  };

  const handleCellClick = (key) => {
    const cell = schedule[key];
    if (!cell) return;
    if (selectedCell === key) setOpen(true);
    else setSelectedCell(key);
  };

  const getCellData = (key) => {
    const [colIndex, rowIndex] = key.split("-").map(Number);
    const cell = schedule[key];
    if (!cell) return null;

    const time = timeSlots[rowIndex];
    const { day, date } = scheduleDays[colIndex];

    return {
      subject: cell.subject,
      status: cell.status,
      day,
      date,
      time,
      student: cell.student || "Unknown",
      teacherName: cell.teacherName || "Unknown",
    };
  };

  return (
    <div className="schedule-container">
      <div
        className={`table-wrapper ${
          scheduleDays.length > 7 ? "scrollable" : ""
        }`}
      >
        {isLoading ? (
          <div className="loading">Loading...</div>
        ) : (
          <table className="schedule-table">
            <thead>
              <tr>
                <th></th>
                {scheduleDays.map((item, index) => (
                  <th key={index}>
                    <span className="day">{item.day}</span>
                    <span className="date">{item.date}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {timeSlots.map((slot, rowIndex) => {
                const [startTime, endTime] = slot.split(" - ");
                const isOddRow = rowIndex % 2 === 0;
                return (
                  <tr key={rowIndex}>
                    <td
                      className={`time-slot ${
                        isOddRow ? "gray-bg" : "white-bg"
                      }`}
                    >
                      <span className="time-start">{startTime}</span>
                      <span className="time-dash">-</span>
                      <span className="time-end">{endTime}</span>
                    </td>
                    {scheduleDays.map((_, colIndex) => {
                      const key = `${colIndex}-${rowIndex}`;
                      const cell = schedule[key];
                      console.log(`Rendering cell ${key}:`, cell);
                      return (
                        <td
                          key={key}
                          className={`day-off ${
                            isOddRow ? "gray-bg" : "white-bg"
                          } ${cell ? getStatusClass(cell.status) : ""}`}
                          onClick={() => handleCellClick(key)}
                        >
                          {cell && (
                            <div className="class-info">
                              <div className="class-name">{cell.subject}</div>
                              <div className="status-text">
                                {cell.status.charAt(0).toUpperCase() +
                                  cell.status.slice(1)}
                              </div>
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
      {open && selectedCell && (
        <div className="modal">
          <div className="modal-content">
            <h2>Cell Details</h2>
            <p>
              Day: {getCellData(selectedCell)?.day}{" "}
              {getCellData(selectedCell)?.date}
              <br />
              Time: {getCellData(selectedCell)?.time}
              <br />
              Class: {getCellData(selectedCell)?.subject || "None"}
              <br />
              Status: {getCellData(selectedCell)?.status || "N/A"}
              <br />
              Student: {getCellData(selectedCell)?.student || "N/A"}
            </p>
            <button className="chat-button" onClick={() => setOpen(false)}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MainPanelTeacherTable;
