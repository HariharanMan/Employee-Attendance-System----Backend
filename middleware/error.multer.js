// middleware/error.multer.js
module.exports = (err, req, res, next) => {
if (err && err.name === 'MulterError') {
return res.status(400).json({ message: err.message });
}
next(err);
};