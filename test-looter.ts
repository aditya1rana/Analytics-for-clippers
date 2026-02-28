import axios from "axios";

async function testApi(shortcode) {
    try {
        const res = await axios.get("https://instagram-looter2.p.rapidapi.com/post", {
            params: { url: `https://www.instagram.com/p/${shortcode}/` },
            headers: {
                "X-RapidAPI-Key": "da51cd827fmshdb38dee760bc577p17a0a8jsn3ef42a560905",
                "X-RapidAPI-Host": "instagram-looter2.p.rapidapi.com"
            }
        });

        const data = res.data;
        console.log(`\n=== Inspection for ${shortcode} ===`);

        // Look for all numbers greater than 100 in the entire object to see if there's a ~300
        const findMetric = (obj, path = "") => {
            for (const key in obj) {
                if (typeof obj[key] === "object" && obj[key] !== null) {
                    findMetric(obj[key], path + "." + key);
                } else if (typeof obj[key] === "number" && obj[key] > 50) {
                    console.log(`FOUND NUMBER => ${path}.${key} = ${obj[key]}`);
                }
            }
        };
        findMetric(data, "root");

    } catch (err) {
        console.error("Error:", err.message);
    }
}

async function run() {
    await testApi("DVSGutfDYuz");
    await testApi("DVSL3hEgtT2");
}

run();
