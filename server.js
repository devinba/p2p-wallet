import "dotenv/config";
import app from "./src/app.js";
import connectDB from "./src/config/database.js";

const PORT = process.env.PORT;

try {
    await connectDB();
    app.listen(process.env.PORT, () => {
        console.log("App is listening to PORT: ", PORT)
    });

} catch (error) {
    console.log("Connection failed: ", error.message);
    process.exit(1);
}