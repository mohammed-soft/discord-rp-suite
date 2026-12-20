const fs = require('fs');
const path = require('path');

const logsDir = path.join(__dirname, '..', '..', 'logs');
if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
}

/**
 * تسجيل رسالة في ملف
 */
function logToFile(message, filename = 'bot.log') {
    const logFile = path.join(logsDir, filename);
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] ${message}\n`;
    
    fs.appendFile(logFile, logMessage, (err) => {
        if (err) console.error('[LOG ERROR]', err);
    });
}

/**
 * تسجيل خطأ
 */
function logError(error, context = '') {
    const errorMessage = `[ERROR] ${context}: ${error.message}`;
    const stackTrace = error.stack ? `\n${error.stack}` : '';
    const fullMessage = errorMessage + stackTrace;
    console.error(fullMessage);
    logToFile(fullMessage, 'errors.log');
}

/**
 * تسجيل معلومات
 */
function logInfo(message) {
    const infoMessage = `[INFO] ${message}`;
    console.log(infoMessage);
    logToFile(infoMessage, 'info.log');
}

/**
 * تسجيل تحذير
 */
function logWarning(message) {
    const warningMessage = `[WARNING] ${message}`;
    console.warn(warningMessage);
    logToFile(warningMessage, 'warnings.log');
}

/**
 * تسجيل نجاح
 */
function logSuccess(message) {
    const successMessage = `[SUCCESS] ${message}`;
    console.log(successMessage);
    logToFile(successMessage, 'success.log');
}

/**
 * تنظيف ملفات السجلات القديمة
 */
function cleanOldLogs(daysToKeep = 7) {
    const now = Date.now();
    const maxAge = daysToKeep * 24 * 60 * 60 * 1000;

    fs.readdir(logsDir, (err, files) => {
        if (err) {
            console.error('[CLEAN LOGS ERROR]', err);
            return;
        }

        files.forEach(file => {
            const filePath = path.join(logsDir, file);
            fs.stat(filePath, (err, stats) => {
                if (err) return;

                if (now - stats.mtimeMs > maxAge) {
                    fs.unlink(filePath, (err) => {
                        if (err) console.error('[DELETE LOG ERROR]', err);
                        else console.log(`[CLEAN LOGS] Deleted old log: ${file}`);
                    });
                }
            });
        });
    });
}

// تشغيل التنظيف كل 24 ساعة
setInterval(cleanOldLogs, 24 * 60 * 60 * 1000);

module.exports = {
    logToFile,
    logError,
    logInfo,
    logWarning,
    logSuccess,
    cleanOldLogs
};