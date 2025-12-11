const express = require("express");
const mysql = require("mysql2");
const router = express.Router();

const connection = mysql.createConnection({
  host: "localhost",
  user: "root",
  database: "Libarary",
  password: process.env.SQL_PASSWORD
});

// Admin Dashboard → show all borrow records

router.get("/dashboard",(req,res)=>{
    res.render("admin/dashboard");
})

router.get("/dashboard/borrow", (req, res) => {

    const sql = `
        SELECT 
            br.BorrowID,
            m.Name AS MemberName,
            m.Email,
            b.Title AS BookTitle,
            br.BorrowDate,
            br.ReturnDate
        FROM BorrowRecords br
        JOIN Members m ON br.MemberID = m.MemberID
        JOIN Books b ON br.BookID = b.BookID
        ORDER BY br.BorrowID DESC
    `;

    connection.query(sql, (err, records) => {
        if (err) return res.send("DB Error");

        res.render("admin/borrowrecords", { records });
    });
});

router.get("/allmembers",(req,res)=>{
    const q=`SELECT * FROM Members`;
    connection.query(q,(err,members)=>{
        if(err) return res.send("Db Error");
       
        res.render("admin/memberlist",{members});
    })
})

router.get("/addmember",(req,res)=>{
    res.render("admin/newmember");
})

router.post("/newmember", (req, res) => {
    const { MemberID, Name, Email, Phone, Password, Role } = req.body;

    const sql = `
        INSERT INTO Members (MemberID, Name, Email, Phone, Password, Role)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    connection.query(sql, [MemberID, Name, Email, Phone, Password, Role], (err, result) => {
        if (err) {
            console.log("Insert Error:", err);
            return res.send("Database Insert Error: " + err);
        }

        res.redirect("/admin/allmembers");  
    });
});

router.get("/deletemember/:id", (req, res) => {
    const memberId = req.params.id;

    const sql = "DELETE FROM Members WHERE MemberID = ?";

    connection.query(sql, [memberId], (err, result) => {
        if (err) {
            console.log("Delete Error:", err);
            return res.send("Database Delete Error");
        }

        res.redirect("/admin/allmembers");
    });
});

module.exports = router;
