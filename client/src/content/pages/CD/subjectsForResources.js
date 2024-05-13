import { Helmet } from "react-helmet-async";
import PageTitleWrapper from "../../../components/PageTitleWrapper";
import PageHeader from "../../dashboards/Crypto/PageHeader";
import { Container, Typography } from "@mui/material";
import BooksTable from "../Components/Table/BooksTable";
import { subDays } from "date-fns";
import { Card, TextField, Box, Button, Grid } from "@mui/material";
import axios from "axios";
import React from "react";
import { useState } from "react";
import { backendURL } from "../../../configKeys";
import { useLocation } from "react-router-dom";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import Swal from "sweetalert2";
import { withStyles } from "@material-ui/core/styles";
import Rating from "@material-ui/lab/Rating";
import { Label } from "@mui/icons-material";

const uuid = require("uuid").v4;
const StyledRating = withStyles({
  iconEmpty: {
    color: 'grey',
  },
})(Rating);

function SubjectsForResources() {
  const [subject, setSubject] = useState("");
  const location = useLocation();

  // const temp_books = [
  //   {
  //     id: "1",
  //     orderDetails: "Fiat Deposit",
  //     orderDate: new Date().getTime(),
  //     status: "excellent",
  //     orderID: "VUVX709ET7BY",
  //     sourceName: "Bank Account",
  //     sourceDesc: "*** 1111",
  //     amountCrypto: 34.4565,
  //     amount: 56787,
  //     cryptoCurrency: "ETH",
  //     currency: "$",
  //   },
  //   {
  //     id: "2",
  //     orderDetails: "Fiat Deposit",
  //     orderDate: subDays(new Date(), 1).getTime(),
  //     status: "excellent",
  //     orderID: "23M3UOG65G8K",
  //     sourceName: "Bank Account",
  //     sourceDesc: "*** 1111",
  //     amountCrypto: 6.58454334,
  //     amount: 8734587,
  //     cryptoCurrency: "BTC",
  //     currency: "$",
  //   },
  //   {
  //     id: "3",
  //     orderDetails: "Fiat Deposit",
  //     orderDate: subDays(new Date(), 5).getTime(),
  //     status: "good",
  //     orderID: "F6JHK65MS818",
  //     sourceName: "Bank Account",
  //     sourceDesc: "*** 1111",
  //     amountCrypto: 6.58454334,
  //     amount: 8734587,
  //     cryptoCurrency: "BTC",
  //     currency: "$",
  //   },
  //   {
  //     id: "4",
  //     orderDetails: "Fiat Deposit",
  //     orderDate: subDays(new Date(), 55).getTime(),
  //     status: "excellent",
  //     orderID: "QJFAI7N84LGM",
  //     sourceName: "Bank Account",
  //     sourceDesc: "*** 1111",
  //     amountCrypto: 6.58454334,
  //     amount: 8734587,
  //     cryptoCurrency: "BTC",
  //     currency: "$",
  //   },
  //   {
  //     id: "5",
  //     orderDetails: "Fiat Deposit",
  //     orderDate: subDays(new Date(), 56).getTime(),
  //     status: "good",
  //     orderID: "BO5KFSYGC0YW",
  //     sourceName: "Bank Account",
  //     sourceDesc: "*** 1111",
  //     amountCrypto: 6.58454334,
  //     amount: 8734587,
  //     cryptoCurrency: "BTC",
  //     currency: "$",
  //   },
  //   {
  //     id: "6",
  //     orderDetails: "Fiat Deposit",
  //     orderDate: subDays(new Date(), 33).getTime(),
  //     status: "excellent",
  //     orderID: "6RS606CBMKVQ",
  //     sourceName: "Bank Account",
  //     sourceDesc: "*** 1111",
  //     amountCrypto: 6.58454334,
  //     amount: 8734587,
  //     cryptoCurrency: "BTC",
  //     currency: "$",
  //   },
  //   {
  //     id: "7",
  //     orderDetails: "Wallet Transfer",
  //     orderDate: subDays(new Date(), 123).getTime(),
  //     status: "great",
  //     orderID: "17KRZHY8T05M",
  //     sourceName: "Wallet Transfer",
  //     sourceDesc: "John's Cardano Wallet",
  //     amountCrypto: 765.5695,
  //     amount: 7567,
  //     cryptoCurrency: "ADA",
  //     currency: "$",
  //   },
  // ];

  const [books, setBooks] = useState([]);
  const [openBookDialog, setOpenBookDialog] = useState(false);
  const [data, setData] = useState({
    book_name: "",
    author: "",
    rating: 3,
    url: ""
  });
  const handleOpenDialog = () => {
    setOpenBookDialog(true);
  }
  const handleCloseDialog = () => {
    setOpenBookDialog(false);
    setData({
      book_name: "",
      author: "",
      rating: "",
      url: ""
    });
  }
  const handleCreate = () => {
    const urlRegex = /^(ftp|http|https):\/\/[^ "]+$/;
    if (!urlRegex.test(data.url)) {
      // The URL is invalid
      handleCloseDialog();
      Swal.fire({
        icon: "error",
        title: "ERROR",
        text: "Invalid URL",
        showConfirmButton: false,
        timer: 3000,
      });
      return;

    }
    let body = {
      id: uuid(),
      subject_id: location.state.subject_id,
      book_name: data.book_name,
      author: data.author,
      rating: data.rating,
      url: data.url
    };
    axios
      .post(backendURL + "/CurriculumDeveloper/uploadResource",
        body,
        {
          headers: {
            "edudelta": localStorage.getItem("edudelta"),
          },
        })
      .then((res) => {
        // console.log("BOOKS==============================>",res.data);
        handleCloseDialog();
        Swal.fire({
          icon: "success",
          title: "SUCCESS",
          text: res.data.message,
          showConfirmButton: false,
          timer: 3000,
        });
      })
  }
  const handleOnChangeData = ({ target }) => {

    let temp_data = { ...data };
    temp_data[target.name] = target.value;
    setData(temp_data);
  }
  React.useEffect(() => {
    let body =
    {
      subject_id: location.state.subject_id,
    };
    axios
      .post(backendURL + "/CurriculumDeveloper/getBooksBySubjects",
        body,
        {
          headers: {
            "edudelta": localStorage.getItem("edudelta"),
          },
        })
      .then((res) => {
        // console.log("BOOKS==============================>",res.data);
        let array = res.data.books;
        // console.log("array===",array.length);
        let temp_resources = [];
        for (let i = 0; i < array.length; i++) {
          let n = {
            id: array[i].id,
            // subject_id: array[i].subject_id,
            code: array[i].code,
            name: array[i].name,
            author: array[i].author,
            rating: array[i].rating,
            creation_date: array[i].creation_date,
            book_url:array[i].book_url,
          };
          temp_resources.push(n);
        }
        setBooks(temp_resources);
        // console.log("setted books========>", books);
      })
      .catch((error) => {
        // console.log("Error Code: ", error);
      });
  },[]);

  return (
    <>
      <Helmet>
        <title>Subjects</title>
      </Helmet>
      <PageTitleWrapper>
        <PageHeader />
      </PageTitleWrapper>
      <Container maxWidth="lg">
        <div style={{display:'flex', flexDirection:'row', justifyContent:'space-between'}}>
        <h1>Resources Page</h1>
        <Button variant="contained" sx={{ m: 3 }} onClick={handleOpenDialog}>
          Upload Resource
        </Button>
        </div>
        <Dialog open={openBookDialog} onClose={handleCloseDialog} fullWidth>
          <DialogTitle>Upload a New Resource</DialogTitle>
          <DialogContent>
            <Box p={2}>
              <TextField
                required
                id="outlined-required"
                label="Book Name"
                placeholder="Book Name ..."
                fullWidth
                name="book_name"
                onChange={handleOnChangeData}
              />
              <Grid item xs={12} sx={{ mt: 2 }}>
                <TextField
                  required
                  id="outlined-required"
                  label="Author"
                  placeholder="Author ..."
                  fullWidth
                  name="author"
                  onChange={handleOnChangeData}
                />
              </Grid>
              <Grid item xs={12} sx={{ mt: 2 }}>
                <Typography>Rating</Typography>

                <Box component="fieldset" mt={1} borderRadius={1} style={{
                  color: '#223354', border: '1px solid grey' // Add this line
                }} // Add this line
                >

                  <StyledRating
                    name="rating"
                    value={data.rating}
                    size="large"
                    onChange={handleOnChangeData}
                  />
                </Box>
              </Grid>
              <Grid item xs={12} sx={{ mt: 2 }}>
                <TextField
                  required
                  id="outlined-required"
                  label="URL"
                  placeholder="URL ..."
                  fullWidth
                  name="url"
                  onChange={handleOnChangeData}
                />
              </Grid>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button onClick={handleCreate}>Create</Button>
          </DialogActions>
        </Dialog>
        <Card>
          <BooksTable books={books} />
        </Card>
      </Container>
    </>
  );
}

export default SubjectsForResources;
