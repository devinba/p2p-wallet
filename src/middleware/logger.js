const logger = (req, res, next) => {
    const start = Date.now();

    res.on("finish", () => {
        const duration = Date.now() - start;
        const description = res.statusCode >= 500 ?
                            "[ERROR]" : res.statusCode >= 400 ? 
                            "[WARN]" : "[INFO]";
        console.log(`${description} ${req.correlationId} ${req.method} ${req.path} ${res.statusCode} ${duration}ms`);
    });

    next();
};

export default logger;