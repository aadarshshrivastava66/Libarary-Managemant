const mysql = require("mysql2");
const express = require("express");
const router = express.Router();

const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  database: 'Libarary',
  password :process.env.SQL_PASSWORD
});


router.post("/login", (req, res) => {
    const { Email, Password } = req.body;

    console.log("Email:", Email);
    console.log("Password:", Password);

    const sql = "SELECT * FROM Members WHERE Email = ? AND Password = ?";
    connection.query(sql, [Email, Password], (err, result) => {

        if (err) {
            console.log("DB Error:", err);
            return res.send("Database error");
        }

        console.log("Query result:", result);

        if (result.length === 0) {
            req.flash("error", "Invalid Email or Password");
            return res.redirect("/");
        }

        const user = result[0];

        // Store session values (Role normalized to lowercase)
        req.session.MemberID = String(user.MemberID);
        req.session.Name = user.Name;
        req.session.Role = user.Role ? String(user.Role).toLowerCase() : "member";

        // Redirect based on role
        if (req.session.Role === "admin") {
            return res.redirect("/admin/dashboard");
        } else {
            return res.redirect(`/member/dashboard/${req.session.MemberID}`);
        }
    });
});


router.get("/logout", (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.log(err);
            return res.send("Error logging out");
        }
        res.redirect("/");
    });
});

// Borrow a book
router.post("/:bookID/borrow", (req, res) => {
    const bookID = req.params.bookID;
    const memberID = req.session.MemberID;
    if (!memberID) return res.status(401).send("Please login");

    const checkQuery = "SELECT Available FROM Books WHERE BookID = ?";
    connection.query(checkQuery, [bookID], (err, result) => {
        if (err) return res.status(500).send(err);
        if (result.length === 0) return res.status(404).send("Book not found");
        if (result[0].Available <= 0) return res.status(400).send("Book not available");

        const borrowQuery = "INSERT INTO BorrowRecords (MemberID, BookID, BorrowDate) VALUES (?, ?, CURDATE())";
        connection.query(borrowQuery, [memberID, bookID], (err) => {
            if (err) return res.status(500).send(err);

            const updateBookQuery = "UPDATE Books SET Available = Available - 1 WHERE BookID = ?";
            connection.query(updateBookQuery, [bookID], (err) => {
                if (err) return res.status(500).send(err);
                res.redirect("/member/dashboard/" + memberID);
            });
        });
    });
});

// Return a book
router.post("/:borrowID/return", (req, res) => {
    const borrowID = req.params.borrowID;
    const memberID = req.session.MemberID;
    if (!memberID) return res.status(401).send("Please login");

    const getBookQuery = "SELECT BookID FROM BorrowRecords WHERE BorrowID = ? AND MemberID = ? AND ReturnDate IS NULL";
    connection.query(getBookQuery, [borrowID, memberID], (err, result) => {
        if (err) return res.status(500).send(err);
        if (result.length === 0) return res.status(404).send("Borrow record not found");

        const bookID = result[0].BookID;

        const updateBorrowQuery = "UPDATE BorrowRecords SET ReturnDate = CURDATE() WHERE BorrowID = ?";
        connection.query(updateBorrowQuery, [borrowID], (err) => {
            if (err) return res.status(500).send(err);

            const updateBookQuery = "UPDATE Books SET Available = Available + 1 WHERE BookID = ?";
            connection.query(updateBookQuery, [bookID], (err) => {
                if (err) return res.status(500).send(err);
                res.redirect("/member/dashboard/" + memberID);
            });
        });
    });
});

// Member Dashboard
router.get('/dashboard/:MemberID', (req, res) => {
    const memberID = req.params.MemberID;

    // Get member info
    const memberQuery = `
        SELECT MemberID, Name, Email, Phone
        FROM Members
        WHERE MemberID = ?
    `;

    // Get issued books with fine calculation (using BorrowDate, 14 days borrowing period)
    const issuedBooksQuery = `
        SELECT br.BorrowID, b.BookID, b.Title, br.BorrowDate,
               CASE 
                 WHEN DATE_ADD(br.BorrowDate, INTERVAL 14 DAY) < CURDATE()
                 THEN DATEDIFF(CURDATE(), DATE_ADD(br.BorrowDate, INTERVAL 14 DAY)) * 5
                 ELSE 0
               END AS Fine
        FROM BorrowRecords br
        JOIN Books b ON br.BookID = b.BookID
        WHERE br.MemberID = ? AND br.ReturnDate IS NULL
    `;

    connection.query(memberQuery, [memberID], (err, memberResult) => {
        if (err) throw err;

        connection.query(issuedBooksQuery, [memberID], (err2, bookResult) => {
            if (err2) throw err2;

            // pass member and books (books named 'books' in template)
            res.render("members/memberDashbord", {
                member: memberResult[0],
                books: bookResult
            });
        });
    });
});

module.exports = router;
