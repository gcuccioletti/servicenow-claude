import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

async function test() {
  try {
    const res = await axios.get(
      `${process.env.SERVICENOW_INSTANCE}/api/now/table/sc_item_option_mtom`,
      {
        auth: {
          username: process.env.SERVICENOW_USERNAME,
          password: process.env.SERVICENOW_PASSWORD,
        },
        params: {
          sysparm_limit: 1,
          sysparm_display_value: true,
          sysparm_fields: "sys_id,request_item"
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