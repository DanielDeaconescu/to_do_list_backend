const multer = require('multer');

const fileFilter = (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png'];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Only JPEG and PNG images are allowed'), false);
    }
};

const upload = multer({ storage: multer.memoryStorage(), fileFilter, limits: {
    fileSize: 2 * 1024 * 1024
} });

module.exports = upload;