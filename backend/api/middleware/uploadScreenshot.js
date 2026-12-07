const multer = require('multer')

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 5 * 1024 * 1024
  },

  fileFilter: (req, file, callback) => {
    const allowedTypes = ['image/png', 'image/gif']

    if (allowedTypes.includes(file.mimetype)) {
      callback(null, true)
    } else {
      callback(new Error('Only PNG and GIF files are allowed'))
    }
  }
})

const uploadScreenshot = (req, res, next) => {
  upload.single('screenshot')(req, res, (error) => {
    if (error) {
      return res.status(400).json({
        message: error.message
      })
    }

    if (req.file) {
      const buffer = req.file.buffer

      // PNG signature
      const isPNG =
        buffer.length >= 8 &&
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4E &&
        buffer[3] === 0x47 &&
        buffer[4] === 0x0D &&
        buffer[5] === 0x0A &&
        buffer[6] === 0x1A &&
        buffer[7] === 0x0A

      // GIF signature
      const isGIF =
        buffer.length >= 6 &&
        buffer.toString('ascii', 0, 6) === 'GIF87a' ||
        buffer.length >= 6 &&
        buffer.toString('ascii', 0, 6) === 'GIF89a'

      if (!isPNG && !isGIF) {
        return res.status(400).json({
          message: 'Invalid image. Only genuine PNG and GIF files are allowed'
        })
      }
    }

    next()
  })
}

module.exports = uploadScreenshot