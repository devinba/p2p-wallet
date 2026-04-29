import {v4 as uuidV4} from "uuid";

const correlationId = (req, res, next) => {
    const id = req.headers["x-correlation-id"] || uuidV4();

    req.correlationId = id;
    res.setHeader("x-correlation-id", id);
    
    next();
};

export default correlationId;