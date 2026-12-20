const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const AppError = require('../utils/AppError');

const UPLOAD_DIR = process.env.UPLOAD_DIR
  ? path.resolve(process.env.UPLOAD_DIR)
  : path.join(__dirname, '..', 'uploads');

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const ALLOWED_EXT = ['.pdf', '.png', '.jpg', '.jpeg', '.txt', '.docx', '.pptx', '.zip'];

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  // random name -> nobody can guess it and no path tricks from the original name
  filename: (req, file, cb) =>
    cb(null, crypto.randomBytes(16).toString('hex') + path.extname(file.originalname).toLowerCase()),
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXT.includes(ext)) {
      return cb(new AppError(`File type not allowed. Use: ${ALLOWED_EXT.join(', ')}`, 400));
    }
    cb(null, true);
  },
});

// delete a file from disk, ignore errors (already gone etc.)
const removeFile = (file) => {
  const p = typeof file === 'string' ? path.join(UPLOAD_DIR, file) : file && file.path;
  if (p) fs.unlink(p, () => {});
};

module.exports = { upload, UPLOAD_DIR, removeFile };
