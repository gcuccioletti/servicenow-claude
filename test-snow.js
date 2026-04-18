import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

console.log("INSTANCE:", process.env.SERVICENOW_INSTANCE);
console.log("USERNAME:", process.env.SERVICENOW_USERNAME);
console.log("PASSWORD LOADED:", !!process.env.SERVICENOW_PASSWORD);

async function test() {
  try {
    const res = await axios.get(
      `${process.env.SERVICENOW_INSTANCE}/api/now/table/sys_user`,
      {
        auth: {
          username: process.env.SERVICENOW_USERNAME,
          password: process.env.SERVICENOW_PASSWORD,
        },
        params: {
          sysparm_limit: 1,
          sysparm_fields: "sys_id,name,email"
        },
        headers: {
          Accept: "application/json"
        }
      }
    );

    console.log("SUCCESS");
    console.log(JSON.stringify(res.data, null, 2));
  } catch (err) {
    console.log("FAILED");
    console.log("status:", err.response?.status);
    console.log("data:", JSON.stringify(err.response?.data, null, 2));
    console.log("message:", err.message);
  }
}

test();