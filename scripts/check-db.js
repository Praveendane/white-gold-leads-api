const supabase = require("../src/config/supabase");

async function checkDatabaseConnection() {
    try {
        const { data, error } = await supabase
            .from("leads")
            .select("id")
            .limit(1);

        if (error) {
            throw error;
        }

        console.log("Supabase connection successful!");
        console.log("Leads table is accessible.");
        console.log("Records found:", data.length);

    } catch (error) {
        console.error("Database connection failed:", error.message);
        process.exitCode = 1;
    }
}

checkDatabaseConnection();