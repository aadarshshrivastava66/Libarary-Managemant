const mysql = require("mysql2");
const express = require("express");
const path = require("path");
const methodOverride = require("method-override");
const expressLayouts = require("express-ejs-layouts");
const session = require("express-session");
const flash = require("connect-flash");
const dotenv=require('dotenv')
dotenv.config()

const app = express();

const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    database: 'Libarary',
    password: process.env.SQL_PASSWORD
});

app.locals.db = connection;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static("public"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(expressLayouts);
app.set("layout", "./layouts/boilerplate");

app.use(methodOverride("_method"));

app.use(session({
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: { maxAge: 30 * 60 * 1000 }  // 30 mins
}));

app.use(flash());

app.use((req, res, next) => {
    res.locals.MemberID = req.session.MemberID || null;
    res.locals.Role = req.session.Role ? String(req.session.Role).toLowerCase() : null;

    res.locals.error = req.flash("error");
    res.locals.success = req.flash("success");
    next();
});


const booksRoute = require("./routes/book");
const memberRoute = require("./routes/member");
const adminRoute = require("./routes/admin");

app.use("/books", booksRoute);
app.use("/member", memberRoute);
app.use("/admin", adminRoute);


app.get("/", (req, res) => {
    res.render("members/login");
});


app.listen(8080, () => {
    console.log("Server started on port 8080");
});
