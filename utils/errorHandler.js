// utils/errorHandler.js
const path = require('path')

const globalErrorHandler = (err, req, res, next) => {
    const env = process.env.NODE_ENV || 'development'

    // Ensure defaults
    err.statusCode = err.statusCode || 500
    err.status = err.status || 'error'

    // Extract filename from stack trace
    let fileName = 'unknown'
    if (err.stack) {
        const match = err.stack.match(/\((.*):\d+:\d+\)/)
        if (match && match[1]) {
            fileName = path.relative(process.cwd(), match[1])
        }
    }

    if (env === 'development') {
        console.error('💥 ERROR DETAILS:')
        console.error(err)

        return res.status(err.statusCode).json({
            success: false,
            status: err.status,
            message: err.message,
            file: fileName,
            stack: err.stack,
            error: err,
        })
    }

    // For production
    if (err.isOperational) {
        return res.status(err.statusCode).json({
            success: false,
            status: err.status,
            message: err.message,
            file: fileName,
        })
    }

    // Programming / unknown errors: don't leak details
    console.error('💥 UNEXPECTED ERROR:', err)

    return res.status(500).json({
        success: false,
        status: 'error',
        message: 'Something went wrong on our side.',
        file: fileName,
    })
}

module.exports = globalErrorHandler