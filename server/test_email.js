import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "qwertpyroxy@gmail.com",
    pass: "vvkl zamg jroj joru",
  },
});

async function testEmail() {
  try {
    const info = await transporter.sendMail({
      from: "qwertpyroxy@gmail.com",
      to: "qwertpyroxy@gmail.com",
      subject: "Test Email from Node.js",
      text: "If you see this, nodemailer is working perfectly.",
    });
    console.log("Email sent successfully: ", info.messageId);
  } catch (error) {
    console.error("Error sending email: ", error);
  }
}

testEmail();
