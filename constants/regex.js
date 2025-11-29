// constants/regex.js
const EMAIL = /^\S+@\S+\.\S+$/;
// At least 8 chars, 1 uppercase, 1 lowercase, 1 digit (adjust as needed)
const PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;


module.exports = { EMAIL, PASSWORD };