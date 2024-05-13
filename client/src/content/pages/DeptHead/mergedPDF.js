import { useEffect, useContext, useState, useRef } from "react";
import { backendURL } from "../../../configKeys";
import UserTokenContext from "../../../contexts/UserTokenContext";
import axios from "axios"
import { Button, Box, Grid } from "@mui/material";
import {
  PDFDownloadLink,
  Page,
  Text,
  View,
  Document,
  StyleSheet,
  Image,
  pdf
} from "@react-pdf/renderer";

import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
// import ReactHtmlParser from 'react-html-parser'; 
import parse from 'html-react-parser';
import html2canvas from "html2canvas"
import jsPDF from 'jspdf'
import Swal from "sweetalert2";
const uuid = require("uuid").v4;


export default function MergedPDF(props) {
  console.log("🚀 ~ MergedPDF ~ props:", props)

  const pdfRef = useRef()
  const [isApproved, setIsApproved] = useState(false)

  const userContext = useContext(UserTokenContext)
  const { dict, checkToken } = userContext

  const [open, setOpen] = useState(false);
  const [html, setHtml] = useState("")
  const [flag, setFlag] = useState(false);

  const handleClickOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  useEffect(() => {
    checkToken()
    // get all documents with same subject name


  }, [])

  useEffect(() => {
    if (dict) {
      let body = {
        "subjectName": props.subjectName
      }
      axios.post(backendURL + "/curriculumDeveloper/getDocsSubjectWise", body).then(async (res) => {
        let all_docs = res.data
        if (all_docs.length > 1) {
          setFlag(true);
        }

        console.log(all_docs)
        let html = ""
        for (let i = 0; i < all_docs.length; i++) {
          if (all_docs[i]["status"] === "Approved") {
            setIsApproved(true);
          }
          html += "<h3>" + all_docs[i]["title"] + "</h3><p><br></p>"
          await axios.get(backendURL + "/curriculumDeveloper/lastSaveBody/" + all_docs[i]["_id"], {
            headers: {
              "edudelta": localStorage.getItem("edudelta"),
            },
          }).then((resp) => {
            if (resp.status === 200) {
              html += resp.data.body
            }
          })
        }
        html = "<div>" + html + "</div>"
        setHtml(html)
      })

    }
  }, [dict])

  const approveRejectCurriculum = () => {
    if (!isApproved) {
      const input = pdfRef.current;
      html2canvas(input).then((canvas) => {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4', true);
        const pdfWidth = pdf.internal.pageSize.getWidth()
        const pdfHeight = pdf.internal.pageSize.getHeight();
        const imgWidth = canvas.width;
        const imgHeight = canvas.height;
        const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
        const imgX = (pdfWidth - imgWidth * ratio) / 2;
        const imgY = 30;
        pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);
        // pdf.save('complete.pdf');
        const blob = pdf.output('blob');

        // Create a new FormData instance
        const formData = new FormData();

        // Append the Blob to the FormData
        formData.append('file', blob, 'complete.pdf');
        axios.post(backendURL + "/File/upload", formData, {

        }).then((res) => {
          if (res.status === 200) {
            console.log(res)
            handleClose();
            let body = {
              id: uuid(),
              title: props.subjectName,
              department: dict.details.department,
              description: "This is the complete curriculum for the subject " + props.subjectName,
              mongo_file_id: res.data.filename,
            };
            axios
              .post(backendURL + "/deptHead/addCurriculum", body)
              .then((res) => {
                axios.post(backendURL + "/curriculumDeveloper/approveCurriculum", {
                  "subjectName": props.subjectName
                }).then((res) => {
                  if (res.data.message) {
                    Swal.fire({
                      icon: "success",
                      title: "SUCCESS",
                      text: res.data.message,
                      showConfirmButton: false,
                      timer: 3000,
                    }).then((confirm) => {
                      if (confirm) {
                        window.location.reload();
                      }
                    });
                  } else if (res.data.error) {
                    Swal.fire({
                      icon: "error",
                      title: "ERROR",
                      text: res.data.error,
                      showConfirmButton: false,
                      timer: 3000,
                    });
                  }
                })

              });


          }
        })
      })
    } else {
      handleClose();
      Swal.fire({
        icon: "warning",
        title: "WARNING",
        text: `Are you sure, do you want to retract this Curriculum from Admin?`,
        showConfirmButton: true,
        showCancelButton: true,
        cancelButtonColor: "#d33",
      }).then((result) => {
        if (result.isConfirmed) {
          let body = { subjectName: props.subjectName };
          axios
            .post(backendURL + "/deptHead/deleteCurriculum", body)
            .then((res) => {
              axios.post(backendURL + "/curriculumDeveloper/rejectCurriculum", {
                "subjectName": props.subjectName
              }).then((res) => {
                if (res.data.message) {
                  Swal.fire({
                    icon: "success",
                    title: "SUCCESS",
                    text: res.data.message,
                    showConfirmButton: false,
                    timer: 3000,
                  }).then((confirm) => {
                    if (confirm) {
                      window.location.reload();
                    }
                  });
                } else if (res.data.error) {
                  Swal.fire({
                    icon: "error",
                    title: "ERROR",
                    text: res.data.error,
                    showConfirmButton: false,
                    timer: 3000,
                  });
                }
              })
            });
        }
      });
    }
  }


  return (
    <>
    {flag && (
      <Button variant="contained" onClick={handleClickOpen} color={!isApproved ? "success" : "error"} >{!isApproved ? "Approve" : "Retract"} the Curriculum</Button>

    )}

      <Dialog open={open} onClose={handleClose} fullWidth>
        <DialogTitle>Viewing Complete Draft</DialogTitle>
        <DialogContent>
          <Box p={2}>
            <Grid item xs={12} sx={{ mt: 2 }}>
              <div ref={pdfRef}>{parse(html)}</div>

            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button variant="contained" onClick={approveRejectCurriculum} color={!isApproved ? "success" : "error"}>
            {!isApproved ? "Approve" : "Retract"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
  