const express = require("express");
const cors = require("cors");
const usersRoute = require('./routes/users');
const schedulesRoute = require('./routes/schedules');
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());
app.use('/users', usersRoute);
app.use('/schedules', schedulesRoute);

app.get("/", (req, res) => {
    res.send("TimeMate API berjalan ✔️");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log("Server berjalan di port " + PORT);
});
