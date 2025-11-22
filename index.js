const { faker } = require('@faker-js/faker');
const mysql = require('mysql2');
const express = require('express');
const app = express();
const path = require("path");
const methodOverride= require('method-override');

app.use(methodOverride("_method"));
app.use(express.urlencoded({extended:true}));
app.set("view engine" , "ejs");
app.set("views",path.join(__dirname,"/views"));

const connection  =   mysql.createConnection(
    {
        host:'localhost',
        user:'root',
        database:'delta_app',
        password:'apoorva@s'
    }
);

let getRandomUser = () => {
  return [
     faker.string.uuid(),
     faker.internet.username(),
    faker.internet.email(),
    faker.internet.password(),
    ];
}

//home page 
app.get("/",(req,res)=>{
  let q = "select count(*) from user";
  try{
    connection.query(q ,( err, result ) => {
      if(err) throw err;
      let a = result[0]["count(*)"];
      res.render("home.ejs",{a});
    })
  }
  catch(err){
    res.send("some error in DB");
  }
});

//Show Page
app.get('/user',(req,res)=>{
  let q = "SELECT * FROM USER";
  try{
    connection.query(q ,( err, result ) => {
      if(err) throw err;
      res.render("showusr",{ result });
    })
  }
  catch(err){
    res.send("some error in DB");
  }
});

//edit route
app.get("/user/:id/edit",(req,res)=>{
  let {id} = req.params;
  let q = `SELECT * FROM USER WHERE ID = '${ id }'`;
  try{
    connection.query(q ,( err, result ) => {
      if(err) throw err;
      let user = result[0];
      res.render("edit.ejs",{ user });
    })
  }
  catch(err){
    res.send("some error in DB");
  }
});


//updaet route
/* 1.search user baesd on id 
2. check if user enter password matches with the database user pasword
3.update username */
app.patch("/user/:id",(req,res)=>{
  let {id} = req.params;
  let q = `SELECT * FROM USER WHERE ID = '${ id }'`;
  let { password: formPass, username:newUsername } = req.body;

  try{
    connection.query(q ,( err, result ) => {
      if(err) throw err;
      let user = result[0];
      if( formPass != user.password){
        res.send("WRONG PASSWORD");
      }else{
        let q2 = `update user set username = '${newUsername}' where id='${id}'`;
          connection.query(q2,(err,result)=>{
            if(err) throw err;
            res.redirect("/user");
          });
        }
  });
  }
  catch(err){
    res.send("some error in DB");
  }
});

app.get("/adduser",(req,res)=>{
  res.render("adduser");
});

app.post("/adduser", (req, res) => {
  const { username, email, password } = req.body;
  const id = faker.string.uuid();

  const q = `INSERT INTO user (id, username, email, password) VALUES (?, ?, ?, ?)`;
  const values = [id, username, email, password];

  connection.query(q, values, (err, result) => {
    if (err) {
      console.error(err);
      return res.send("Error adding user to database");
    }
    res.redirect("/user");
  });
});


//deelte user
app.get("/user/:id/delete",(req,res)=>{
  let {id} = req.params;
  let q = `SELECT * FROM USER WHERE ID = '${ id }'`;
  try{
    connection.query(q ,( err, result ) => {
      if(err) throw err;
      let user = result[0];
      res.render("deleteuser.ejs",{ user });
    })
  }
  catch(err){
    res.send("some error in DB");
  }
});

app.delete("/user/:id", (req,res) => {
  let {id} = req.params;
  let q = `SELECT * FROM USER WHERE ID = '${ id }'`;
  let { password: formPass, email: formEmail } = req.body;
  try{
    connection.query(q ,( err, result ) => {
      if(err) throw err;
      let user = result[0];
      if( formPass != user.password && formEmail != user.email ){
        res.send("WRONG EMAIL AND PASSWORD");
      }
      else{
        let q2 = `DELETE FROM USER WHERE id = ?`;
          connection.query(q2,[id],(err,result)=>{
            if(err) throw err;
            res.redirect("/user");
          });
        }
  });
  }
  catch(err){
    res.send("some error in DB");
  }
});
app.listen('8080',(req,res)=>{
  console.log("server is working");
})