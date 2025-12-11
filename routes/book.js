const mysql=require("mysql2")
const express=require("express")
const router = express.Router();

const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  database: 'Libarary',
  password :process.env.SQL_PASSWORD
});

// SHOW BOOKS
router.get("/",(req,res)=>{
    let q="SELECT * FROM Books";
    connection.query(q,(err,books)=>{
        if(err) {
            console.log(err);
            return res.send("error to connect database");
        }
        res.render("books/index.ejs",{books});
    });
});

// DELETE BOOK
router.delete("/:id",(req,res)=>{
    let { id } = req.params;

    let q = "DELETE FROM Books WHERE BookID = ?";
    connection.query(q, [id], (err, result) => {
        if(err){
            console.log(err);
            return res.send("Error deleting");
        }
        res.redirect("/books");
    });
});

//ADD BOOK
router.get("/new",(req,res)=>{
    res.render("books/new.ejs");
})

router.post("/add", (req, res) => {
    const { Title, Author, ISBN, Quantity } = req.body;

    const Available = Quantity;

    const q = `
        INSERT INTO Books (Title, Author, ISBN, Quantity, Available)
        VALUES (?, ?, ?, ?, ?)
    `;

    connection.query(q, [Title, Author, ISBN, Quantity, Available], (err, result) => {
        if (err) {
            console.error("Error inserting book:", err);
            return res.status(500).json({ message: "Database error" });
        }

        
            bookID: result.insertId
            res.redirect("/books");
        
    });
});

//Edit Quentity
// Show form to edit quantity
router.get("/:id/edit-quantity", (req, res) => {
    const { id } = req.params;

    const q = "SELECT * FROM Books WHERE BookID = ?";
    connection.query(q, [id], (err, result) => {
        if (err) return res.send("Database error");
        if (result.length === 0) return res.send("Book not found");

        res.render("books/edit-quantity", { book: result[0] });
    });
});

// Update quantity route
router.post("/:id/update-quantity", (req, res) => {
    const { id } = req.params;
    const { Quantity } = req.body;

    // Also update Available quantity
    const q = "UPDATE Books SET Quantity = ?, Available = ? WHERE BookID = ?";
    connection.query(q, [Quantity, Quantity, id], (err, result) => {
        if (err) return res.send("Database error");

        res.redirect("/books"); // Redirect to books list
    });
});


module.exports = router;