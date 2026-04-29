const http = require("http");
const { read_file, write_file } = require("./File-System/F-S");
const { v4 } = require("uuid");
const bcrypt = require("bcryptjs");
const { writeFile } = require("fs");

const options = {
  "Content-Type": "Application/json",
  "Access-Control-Origin": "*",
};
const app = http.createServer((req, res) => {
  // register
  if (req.method === "POST" && req.url === "/register") {
    req.on("data", async (chunk) => {
      const { username, email, password } = JSON.parse(chunk);

      if (!username || !email || !password) {
        res.writeHead(400, options);
        return res.end(
          JSON.stringify({
            message: "username, email, password, are required",
          }),
        );
      }

      const users = read_file("users.json");

      const foundedUsername = users.find((user) => user.username === username);

      if (foundedUsername) {
        res.writeHead(400, options);
        return res.end(
          JSON.stringify({
            message: "Username already taken",
          }),
        );
      }

      const foundedEmail = users.find((user) => user.email === email);

      if (foundedEmail) {
        res.writeHead(400, options);
        return res.end({
          message: "Email already exists",
        });
      }
      const hashPassword = await bcrypt.hash(password, 12);
      // console.log(btoa(password));
      // console.log(atob("QWxpYmVrXzQ0MjI="));

      users.push({
        id: v4(),
        username,
        email,
        password: hashPassword,
      });

      write_file("users.json", users);
      res.writeHead(201, options);
      res.end(
        JSON.stringify({
          message: "Registered",
        }),
      );
    });
  }

  // login

  if (req.method === "POST" && req.url === "/login") {
    req.on("data", async (chunk) => {
      const { email, password } = JSON.parse(chunk);

      const users = read_file("users.json");

      const foundedUser = users.find((item) => item.email == email);

      if (!foundedUser) {
        res.writeHead(401, options);
        return res.end(
          JSON.stringify({
            message: "users not found",
          }),
        );
      }

      const checkPassword = await bcrypt.compare(
        password,
        foundedUser.password,
      );

      if (checkPassword) {
        const transporter = nodemailer.createTransport;

        res.writeHead(200, options);
        return res.end(
          JSON.stringify({
            message: "Success",
          }),
        );
      } else {
        res.writeHead(401, options);
      }
    });
  }
});
app.listen(3000, () => {
  console.log("ishladi");
});
