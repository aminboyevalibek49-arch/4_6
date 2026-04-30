const http = require("http");
const { read_file } = require("./File-System/F-S");
const { write_file } = require("./File-System/F-S");
const { v4 } = require("uuid");
const { read, writeFile } = require("fs");
const bcrypt = require("bcryptjs");
const nodemailer = require("nodemailer");
const { sendMessage } = require("./utils/email-send");
const { title } = require("process");

const options = {
  "Content-Type": "Application/json",
  "Access-Control-Allow-Origin": "*",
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
            message: "username, email, password are required",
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

      const randomNumber = Array.from({ length: 6 }, () =>
        Math.floor(Math.random() * 9),
      ).join("");

      await sendMessage(email, randomNumber);

      users.push({
        id: v4(),
        username,
        email,
        password: hashPassword,
        otp: randomNumber,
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
            message: "Users not found",
          }),
        );
      }

      const checkPassword = await bcrypt.compare(
        password,
        foundedUser.password,
      );

      if (checkPassword) {
        const randomNumber = Array.from({ length: 6 }, () =>
          Math.floor(Math.random() * 9),
        ).join("");

        await sendMessage(email, randomNumber);

        users.forEach((item) => {
          if (item.email === email) {
            item.otp = randomNumber;
          }
        });

        res.writeHead(200, options);
        return res.end(
          JSON.stringify({
            message: "Success",
          }),
        );
      } else {
        res.writeHead(401, options);
        return res.end(
          JSON.stringify({
            message: "Wrong password",
          }),
        );
      }
    });
  }

  /////////////////////// Dorilar ////////////////////
  // GET
  if (req.method === "GET" && req.url === "/get_all_dorilar") {
    const dorilar = readData("dorilar.json");

    res.write_file(200, options);
    res.end(JSON.stringify(dorilar));
  }

  // GETONE
  if (req.method === "GET" && req.url === "/get_one_car/" + reqId) {
    const dorilar = readData("dorilar.json");
    const foundedDorilar = dorilar.find((item) => item.id === reqId);

    if (!foundedDorilar) {
      res.writeHead(404, options);
      return res.end(
        JSON.stringify({
          message: "Dorilar not found",
        }),
      );
    }

    res.write_file(200, options);
    res.end(JSON.stringify(foundedDorilar));
  }

  // POST
  if (req.method === "POST" && req.url === "/add_dorilar") {
    req.on("data", (chunk) => {
      const { id, name, title, price } = JSON.parse(chunk);

      const fileData = read_file("dorilar.json");

      fileData.push({
        id: v4(),
        name,
        title,
        price,
      });

      res.writeHead(201, options);
      write_file("dorilar.json", fileData);
      res.end(
        JSON.stringify({
          message: "Added new dorilar",
        }),
      );
    });
  }

  // PUT
  if (req.method === "PUT" && req.url === "/update_dorilar/" + reqId) {
    req.on("data", (chunk) => {
      const { id, name, title, price } = JSON.parse(chunk);

      const fileData = read_file("dorilar.json");

      const foundedDorilar = fileData.find((car) => car.id === reqId);

      if (!foundedDorilar) {
        res.writeHead(404, options);
        return res.end(
          JSON.stringify({
            message: "Dorilar not found",
          }),
        );
      }

      fileData.forEach((item) => {
        if (item.id === reqId) {
          ((item.name = name ? name : item.name),
            (item.title = title ? title : item.title),
            (item.price = price ? price : item.price));
        }
      });

      write_file("car.json", fileData);
      res.writeHead(200, options);
      res.end(
        JSON.stringify({
          message: "Update Dorilar",
        }),
      );
    });
  }

  // DELETE
  if (req.method === "DELETE" && req.url === "/delete_dorilar/" + reqId) {
    const dorilar = read_file("dorilar.json");

    const foundedDorilar = dorilar.find((item) => item.id === reqId);

    if (!foundedDorilar) {
      res.writeHead(404, options);
      return res.end(
        JSON.stringify({
          message: "Dorilar not found",
        }),
      );
    }

    dorilar.forEach((item, index) => {
      if (item.id === reqId) {
        dorilar.splice(index, 1);
      }
    });

    writeData("dorilar.json", dorilar);
    res.writeHead(200, options);
    res.end(
      JSON.stringify({
        message: "Deleted dorilar",
      }),
    );
  }
});

app.listen(3000, () => {
  console.log("ishladi");
});
