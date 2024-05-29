import React, { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { Bar, getElementAtEvent } from "react-chartjs-2";
import { backendURL } from "../../../configKeys";
import axios from "axios";
import { IconButton } from "@mui/material";
import ExitToAppIcon from "@mui/icons-material/ExitToApp";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import Grid from "@mui/material/Grid";
import { departments } from "../../../constants/constants";
const feedbackMainParameters = {
  0: "quality_content",
  1: "utility_content",
  2: "affectiveness",
  3: "goals",
  4: "evaluation",
};

const feedbackSubParameters = [
  ["Accessibility", "Accuracy and timeliness", "Objectivity", "Scope and Sequence of topics covered", "Comprehensive"],
  ["Support Cognitive Development", "Problem-Solving", "Promotes development of executive functioning", "Differentiated instruction for diverse populations", "Clearly specifies learning goals"],
  ["Instructional supports", "Self Efficacy", "Engagement", "Encourages Innovation and Research", "Flexibility"],
  ["Meet requirements", "Ease of monitoring student progress", "Syntactic correctness", "Relevance", "Progressive and Balanced"],
  ["Credit distribution", "Marking Scheme", "Practical Knowledge", "Assessment Methods", "Time Distribution for each topic"],
];



function FeedbackChart() {
  const chartRef = useRef();
  const [feedbackData, setFeedbackData] = useState([]);
  const [avgFeedbackData, setAvgFeedbackData] = useState({});
  const [drillDown, setDrillDown] = useState(false);
  const [ind, setInd] = useState(0);
  const [department, setDepartment] = useState("");
  const [filteredData, setFilteredData] = useState([]);

  const calculateAverage = (data, parameter) => {
    const totalFeedbacks = data.length;
    const sum = data.reduce((acc, feedback) => {
      const values = feedback[parameter].split("#").slice(0, -1).map(parseFloat);
      return acc + values.reduce((a, b) => a + b, 0) / values.length;
    }, 0);
    return sum / totalFeedbacks;
  };

  const AvgRatingCalculator = (data) => {
    return Object.values(feedbackMainParameters).map(param => calculateAverage(data, param));
  };

  const DrillAvgRatingCalculator = (data) => {
    const totalFeedbacks = data.length;
    const sums = Array(feedbackSubParameters[ind].length).fill(0);
    data.forEach(feedback => {
      const values = feedback[feedbackMainParameters[ind]].split("#").slice(0, -1).map(parseFloat);
      values.forEach((value, i) => {
        sums[i] += value;
      });
    });
    return sums.map(sum => sum / totalFeedbacks);
  };

  const ColorCoder = (data) => {
    return data.map(value => value < 2 ? "red" : value >= 4 ? "green" : "orange");
  };

  const fetchFeedbackData = useCallback(async () => {
    try {
      const res = await axios.get(`${backendURL}/AICTEAdmin/getFeedbackDataDepartmentWise`);
      setFeedbackData(res.data.feedbacks);
    } catch (error) {
      console.error("Error fetching feedback data", error);
    }
  }, []);

  useEffect(() => {
    fetchFeedbackData();
  }, [fetchFeedbackData]);

  useEffect(() => {
    if (department) {
      setFilteredData(feedbackData.filter(item => item.department === department));
    } else {
      setFilteredData(feedbackData);
    }
  }, [department, feedbackData]);

  const barData = (data, subject) => ({
    labels: ["Quality Content", "Utility Content", "Affectiveness", "Goals", "Evaluation"],
    datasets: [{
      label: "Avg. Feedback Rating",
      data: AvgRatingCalculator(data),
      backgroundColor: ColorCoder(AvgRatingCalculator(data)),
      barThickness: 50,
      hoverBackgroundColor: "red",
    }],
    options: {
      scales: {
        x: {
          ticks: {
            maxRotation: 60,
            minRotation: 30,
          },
        },
      },
      responsive: true,
      maintainAspectRatio: false, // Maintain aspect ratio to allow resizing
      plugins: {
        legend: {
          position: "top",
        },
        title: {
          display: true,
          text: subject,
          font: {
            size: 24, // Increase the title font size
          },
        },
      },
    },
  });

  const drillBarData = (data, subject) => ({
    labels: feedbackSubParameters[ind],
    datasets: [{
      label: "Avg. Feedback Rating",
      data: DrillAvgRatingCalculator(data),
      backgroundColor: ColorCoder(DrillAvgRatingCalculator(data)),
      hoverBackgroundColor: "red",
      barThickness: 50,
    }],
    options: {
      scales: {
        x: {
          ticks: {
            maxRotation: 60,
            minRotation: 30,
          },
        },
      },
      responsive: true,
      maintainAspectRatio: false, // Maintain aspect ratio to allow resizing
      plugins: {
        legend: {
          position: "top",
        },
        title: {
          display: true,
          text: `Detailed Analysis of ${subject}`,
          font: {
            size: 24, // Increase the title font size
          },
        },
      },
    },
  });

  const handleChange = (e) => {
    setDepartment(e.target.value);
  };

  return (
    <div>
      <Grid item xs={12}>
        <TextField
          label="Department"
          select
          color="primary"
          variant="outlined"
          name="department"
          fullWidth
          size="small"
          value={department}
          onChange={handleChange}

        >
          {departments.map(option => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </TextField>
      </Grid>
      {drillDown && (
        <IconButton onClick={() => setDrillDown(false)}>
          <ExitToAppIcon />
        </IconButton>
      )}
      {drillDown ? (
        <div style={{ height: '400px', width: '100%' }}> {/* Custom styles for size */}
          <Bar options={drillBarData(filteredData, filteredData[0].subject).options} data={drillBarData(filteredData, filteredData[0].subjectName)} />
        </div>
      ) : (
        filteredData.map((subjectData, index) => (
          <div key={index} style={{ height: '400px', width: '100%' }}> {/* Custom styles for size */}
            <Bar
              ref={chartRef}
              data={barData([subjectData], `Subject: ${subjectData.subject}`)}
              options={barData([subjectData], `Subject: ${subjectData.subject}`).options}
              onClick={(e) => {
                const reference = getElementAtEvent(chartRef.current, e);
                if (reference.length > 0) {
                  setDrillDown(true);
                  setInd(reference[0].index);
                }
              }}
            />
          </div>
        ))
      )}
    </div>
  );

}

export default FeedbackChart;
