import app from "./app";
import config from "./config";
import { initDB } from "./config/db";


const main = () => {
  try {
    initDB();
    app.listen(config.port, () => {
      console.log(`Example app listening on port ${config.port}`);
    });
  } catch (error) {
    console.log(error);
  }
};
main();
