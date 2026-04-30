const sendMessage = async (email, code) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: "aminboyevalibek49@gamil.com",
      pass: "toqc xrwj bwto rvog",
    },
  });

  await transporter.sendMail({
    from: "aminboyevalibek49@gamil.com",
    to: email,
    subject: "lessson_2",
    text: code,
  });
};

module.exports = {
  sendMessage,
};
