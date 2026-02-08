const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const restaurantsDir = path.join(uploadsDir, 'restaurants');
const menuItemsDir = path.join(uploadsDir, 'menu-items');

if (!fs.existsSync(restaurantsDir)) {
  fs.mkdirSync(restaurantsDir, { recursive: true });
}

if (!fs.existsSync(menuItemsDir)) {
  fs.mkdirSync(menuItemsDir, { recursive: true });
}

// Configure storage for restaurant images
const restaurantStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, restaurantsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'restaurant-' + uniqueSuffix + path.extname(file.originalname));
  },
});

// Configure storage for menu item images
const menuItemStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, menuItemsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'menu-' + uniqueSuffix + path.extname(file.originalname));
  },
});

// File filter for images
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb(new Error('Only image files (jpeg, jpg, png, gif, webp) are allowed!'));
  }
};

// Upload middleware for restaurant images
exports.uploadRestaurantImage = multer({
  storage: restaurantStorage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: fileFilter,
}).single('image');

// Upload middleware for menu item images
exports.uploadMenuItemImage = multer({
  storage: menuItemStorage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: fileFilter,
}).single('image');

// Helper function to get image URL
exports.getImageUrl = (filename, type = 'restaurant') => {
  if (!filename) return null;
  const folder = type === 'restaurant' ? 'restaurants' : 'menu-items';
  return `/uploads/${folder}/${filename}`;
};

