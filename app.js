const express = require('express');
const app = express();
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');

//Middleware
app.use(express.json());

//----Database connection---------
const con = mysql.createPool({
    host:"localhost",
    user:"root",
    password:"",
    database:"user-ms"
});

//---------USER ROUTES------

//CREATE USER
app.post('/signup', async (req,res) => {
    try {
     const{names,email,password} = req.body;

     const [existing_email] = await con.execute('SELECT * FROM users WHERE email=?',[email]);
     if (existing_email.length > 0) {
        return res.status(403).json({message:"Email already taken"});
     }
     const hashedPassword = await bcrypt.hash(password,10);
     await con.execute("INSERT INTO `users`(`names`, `email`, `password`) VALUES (?,?,?)",[names,email,hashedPassword]);
     res.status(201).json({message:"Account created successful ✅"});

    } catch (error) {
        return res.status(401).json({error: error.message});
    }
});

//GET ALL USERS
app.get('/viewusers', async (req,res) => {
   try {
    const [rows] = await con.execute('SELECT * FROM users');
    if (rows.length === 0) {
        return res.status(404).json({message:"No user registed"});
    }
    res.status(200).json(rows);
   } catch (error) {
    return res.status(500).json({error: error.message});
   }
});

//GET USER BY ID

app.get('/view/:id', async (req,res) => {
    try {
        const{id} = req.params;
        const [rows] = await con.execute('SELECT * FROM `users` WHERE id=?',[id]);
        if (rows.length === 0) {
            res.status(404).json({message:"User not found"});
        }
        res.status(200).json(rows[0]);
    } catch (error) {
         return res.status(500).json({error: error.message});
    }
});

// DELETE USER

app.delete('/delete/:id', async (req,res) => {
    try {
        const{id} = req.params;

        const [rows] = await con.execute("DELETE FROM users WHERE id=?",[id]);
        if (rows.affectedRows === 0) {
            return res.status(404).json({message:"User not found"});
        }
        res.status(200).json({message:"User deleted successful"});
    } catch (error) {
        return res.status(500).json({error: error.message});
    }
});



const port = 5000;
app.listen(port, ()=>{
    console.log(`Server is running on port ${port}`);    
})