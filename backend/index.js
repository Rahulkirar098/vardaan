const mongoose = require("mongoose");
const path = require("path");

require("dotenv").config({ path: path.join(__dirname, ".env") });

const app = require("./src/app");
const { MONGO_CONNECT_OPTIONS, syncAllIndexes } = require("./src/config/db");

if (require.main === module) {
    mongoose
        .connect(process.env.MONGODB_URI, MONGO_CONNECT_OPTIONS)
        .then(async () => {
            console.log("Connected to MongoDB");
            try {
                await syncAllIndexes();
            } catch (indexErr) {
                console.error("Error syncing indexes:", indexErr);
            }

            const port = process.env.PORT || 3000;
            app.listen(port, () => {
                console.log(`Server started on port ${port}`);
            });
        })
        .catch((error) => {
            console.error(`Connection error: ${error}`);
        });
}

module.exports = app;
module.exports.config = { maxDuration: 60 };
