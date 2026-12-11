const multer = require('multer')

const imageTypes = {
    'image/png': Buffer.from('89504e470d0a1a0a', 'hex'),
    'image/gif': Buffer.from('GIF8'),
    'image/jpeg': Buffer.from('ffd8ff', 'hex')
}

const uploadImage = (field) => {
    const allowedTypes = ['image/png', 'image/gif']
    if (field === 'image') allowedTypes.push('image/jpeg')

    const upload = multer({
        storage: multer.memoryStorage(),
        limits: { fileSize: 5 * 1024 * 1024 },
        fileFilter: (req, file, callback) => {
            if (!allowedTypes.includes(file.mimetype)) {
                const formats = field === 'image' ? 'PNG, GIF, and JPEG' : 'PNG and GIF'
                return callback(new Error('Only ' + formats + ' files are allowed'))
            }

            callback(null, true)
        }
    }).single(field)

    return (req, res, next) => {
        upload(req, res, (error) => {
            if (error) return res.status(400).json({ message: error.message })

            if (req.file) {
                const { buffer, mimetype } = req.file
                const signature = imageTypes[mimetype]
                const validSignature = mimetype === 'image/gif'
                    ? ['GIF87a', 'GIF89a'].includes(buffer.toString('ascii', 0, 6))
                    : buffer.subarray(0, signature.length).equals(signature)

                if (!validSignature) {
                    return res.status(400).json({ message: 'Invalid image file' })
                }
            }

            next()
        })
    }
}

module.exports = uploadImage
