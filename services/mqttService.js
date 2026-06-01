// const client = require("../config/mqtt");
// const db = require("../config/db");

// let latestData = {};

// function startMQTT() {

//     client.on("connect", () => {
//         console.log("MQTT Connected");

//         client.subscribe(process.env.MQTT_TOPIC, () => {
//             console.log("Subscribed:", process.env.MQTT_TOPIC);
//         });
//     });


// client.on("message", async (topic, message) => {

//         try {

//             const data = JSON.parse(message.toString());

//             const deviceId = data.mac || data.device_id;

//             latestData = data;

         
//             const rawSQL = `
//                 INSERT INTO raw_iot_data
//                 (device_id, data_raw_json, created_at)
//                 VALUES (?, ?, ?)
//             `;

//             await db.promise().query(rawSQL, [

//                 deviceId,
//                 JSON.stringify(data),   
//                 new Date()

//             ]);

//             const hasSensorData =
//                 data.DemsTemp !== undefined &&
//                 data.DemsHum !== undefined;

//             if (hasSensorData) {

    
//                 if (
//                     data.DemsTemp < -40 ||
//                     data.DemsTemp > 100 ||
//                     data.DemsHum < 0 ||
//                     data.DemsHum > 100
//                 ) {
//                     console.log("Invalid sensor values ");
//                     return;
//                 }

//                 const cleanSQL = `
//                     INSERT INTO clean_iot_data
//                     (device_id, temperature, humidity, timestamp)
//                     VALUES ($1,$2,$3,$4)
//                 `;

//                 await db.promise().query(cleanSQL, [

//                     deviceId,
//                     data.DemsTemp,
//                     data.DemsHum,
//                     new Date(data.time * 1000)

//                 ]);

//                 console.log("Clean data stored ");

//             } else {

//                 console.log("Skipping non-sensor packet (RAW stored only)");

//             }

//         } catch (err) {

//             console.log("Invalid MQTT Data ");
//             console.log(err.message);

//         }

//     });

// }



// function getLatestData() {
//     return latestData;
// }

// module.exports = {
//     startMQTT,
//     getLatestData
// };




const client = require("../config/mqtt");
const db = require("../config/db");

let latestData = {};

function startMQTT() {

    client.on("connect", () => {
        console.log("MQTT Connected");

        client.subscribe(process.env.MQTT_TOPIC, () => {
            console.log("Subscribed:", process.env.MQTT_TOPIC);
        });
    });

    client.on("message", async (topic, message) => {

        try {
            const data = JSON.parse(message.toString());

            const deviceId = data.mac || data.device_id;

            latestData = data;

            const rawSQL = `
                INSERT INTO raw_iot_data
                (device_id, data_raw_json, created_at)
                VALUES ($1, $2, $3)
            `;

            await db.query(rawSQL, [
                deviceId,
                JSON.stringify(data),
                new Date()
            ]);

            const hasSensorData =
                data.DemsTemp !== undefined &&
                data.DemsHum !== undefined;

            if (hasSensorData) {

                if (
                    data.DemsTemp < -40 ||
                    data.DemsTemp > 100 ||
                    data.DemsHum < 0 ||
                    data.DemsHum > 100
                ) {
                    console.log("Invalid sensor values");
                    return;
                }

                const cleanSQL = `
                    INSERT INTO clean_iot_data
                    (device_id, temperature, humidity, timestamp)
                    VALUES ($1, $2, $3, $4)
                `;

                await db.query(cleanSQL, [
                    deviceId,
                    data.DemsTemp,
                    data.DemsHum,
                    new Date(data.time * 1000)
                ]);

                console.log("Clean data stored");

            } else {
                console.log("Skipping non-sensor packet (RAW stored only)");
            }

        } catch (err) {
            console.log("Invalid MQTT Data");
            console.log(err.message);
        }
    });
}

function getLatestData() {
    return latestData;
}

module.exports = {
    startMQTT,
    getLatestData
};