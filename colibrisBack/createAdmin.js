const JWTUser = require("./models/jwtUser");
const bcrypt = require("bcryptjs");

const createAdmin = async () => {
  const email = "rais.asma99@gmail.com";
  const password = "admin123";
  const name = "admin";
  const number = "00000000";
  const location = "xxxx";
  const role = "admin";

  try {
    let user = await JWTUser.findOne({ email });
    if (user) {
      console.log("Admin already exists");
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    user = new JWTUser({
      name,
      email,
      number,
      location,
      password: hashedPassword,
      role,
    });
    await user.save();
    console.log("Admin created");
  } catch (err) {
    console.error(err.message);
  }
};

module.exports = createAdmin;
